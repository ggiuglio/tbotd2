import { SCENE_END, type SceneRef } from '$lib/campaign/types';
import type { Character, GameMap, Wall } from '$lib/engine/types';
import { logStore } from '$lib/controls/gameControls/log/store.svelte';
import type { LogEntry } from '$lib/controls/gameControls/log/types';
import { FREE_PLAY, findScene, sceneAfter, sceneUrl, sceneWith } from '$lib/campaign/campaigns';
import { relinked } from '$lib/engine/characters';
import { area, areaCharacters, areaId, playLevel, startArea } from '$lib/level/levels';
import type { PartyMember } from '$lib/level/types';
import { fireEvents } from '$lib/rules/events';
import { revealedCharacters } from '$lib/rules/sections';
import { startTurns, type TurnState } from '$lib/rules/turns';
import { ambientStore } from './ambient.svelte';
import { animationStore } from './animation.svelte';
import { charactersStore } from './characters.svelte';
import { dialogueStore } from './dialogue.svelte';
import { effectsStore } from './effects.svelte';
import { apply, game } from './game';
import { mapStore } from './map.svelte';
import { panelsStore } from './panels.svelte';
import { turnsStore } from './turns.svelte';
import { dropPending } from './walk';

// What the party left behind in a level: its map (doors, containers, revealed sections) and its NPCs,
// the dead included, as they were
type LeftLevel = { map: GameMap; npcs: Character[] };

// A map as saved: without its walls, which never change and come back from the level. A level of Waterdeep
// has over a thousand, too many to write out in every save
type SavedMap = Omit<GameMap, 'walls'> & { walls?: Wall[] };

// The whole game at one moment, as plain data that can be written as JSON: the level being played with
// everyone on it, whose turn it is, the log, and the levels left behind, and the scene of a campaign played if any.
// See snapshot() and restore()
export type GameSnapshot = {
	mapId: string;
	scene?: SceneRef;
	map: SavedMap;
	characters: Character[];
	turns: TurnState;
	log: LogEntry[];
	left: Record<string, { map: SavedMap; npcs: Character[] }>;
};

// The levels left so far, by id, to find them as they were when coming back.
// Gone when the page is reloaded, unless the game was saved
const left = new Map<string, LeftLevel>();

// The id of the level being played, undefined before the first is loaded
let currentId: string | undefined;

// The scene of a campaign being played, undefined when a level was opened by its address with no scene in it:
// the starting party plays it
let currentScene: SceneRef | undefined;

// The scene being played, if any, e.g. to restart it
export function playingScene(): SceneRef | undefined {
	return currentScene;
}

// Moves the party to the level with this id (the default one when there is none), keeping the one it leaves
// as it is; nothing happens when it is the level already being played. A level starts from scratch
// the first time, and is found as it was left after that: its map and its NPCs, joined by the playing party.
// The party arrives as it is, with its hit points, inventory and gold: the starting one the first time,
// then whoever played the level before. Coming from another level it stands where the door it came through
// leads, given by that door's id, see Area.arrivals.
// Returns the id of the map played from now on, which is not always the one asked for: see below
export function loadMap(id: string, through?: string): string {
	const from = currentId;
	// The first one of a page just loaded, e.g. reloaded: the game that was played is gone with the page. When the
	// map is in the level of a scene, that scene is played from its beginning: in its level, by its characters,
	// and on the map the level starts on, wherever the party had got to
	const scene = from === undefined ? sceneWith(id) : undefined;
	const found = scene && findScene(scene);
	if (scene && found) {
		currentScene = scene;
		playLevel(found.scene.level);
		const start = startArea();
		enter(start, found.characters);
		return start;
	}
	id = areaId(id);
	if (id === currentId) return id;
	if (from !== undefined) {
		left.set(from, { map: mapStore.current, npcs: [...charactersStore.npcs, ...ambientStore.awayCharacters()] });
	}
	enter(id, charactersStore.party, from, through);
	return id;
}

// The address of the page playing the level, coming through the door with this id when given: see loadMap()
export function mapUrl(id: string, through?: string): string {
	const url = `?map=${encodeURIComponent(id)}`;
	return through === undefined ? url : `${url}&via=${encodeURIComponent(through)}`;
}

// Where going through the door with this id takes the page, to the level with the id given (see Door.leadsTo):
// to that level, or when the door ends the scene to the page that introduces the next scene of the campaign, or
// after the last one back to the campaign's page
export function throughUrl(id: string, through: string): string {
	if (id !== SCENE_END) return mapUrl(id, through);
	const next = currentScene && sceneAfter(currentScene);
	if (next) return sceneUrl(next);
	return currentScene ? `/campaigns/${encodeURIComponent(currentScene.campaign)}` : '/campaigns';
}

// Throws away the game being played and starts a new one, every level from scratch: the scene being played
// from its beginning, or else free play. Returns the id of the level it
// starts in, for the page to show it in its URL
export function restartGame(): string {
	return startScene(currentScene ?? FREE_PLAY);
}

// Throws away the game being played and starts the scene of a campaign, its level from scratch: its characters,
// as the scene has them, on the starting spots of the map the level starts on. Returns the id of that map, for the
// page to show it in its URL
export function startScene(ref: SceneRef): string {
	const found = findScene(ref);
	if (!found) throw new Error(`There is no scene ${ref.scene} in the campaign ${ref.campaign}`);
	playLevel(found.scene.level);
	const start = startArea();
	left.clear();
	currentScene = ref;
	// Even when the scene starts in the map already being played
	currentId = undefined;
	enter(start, found.characters);
	return start;
}

// The game as it is now, to save it
export function snapshot(): GameSnapshot {
	return {
		mapId: currentId ?? startArea(),
		scene: currentScene,
		map: withoutWalls(mapStore.current),
		// Those gone inside somewhere come back out when the game is loaded
		characters: [...charactersStore.current, ...ambientStore.awayCharacters()],
		turns: turnsStore.current,
		log: logStore.entries,
		left: Object.fromEntries([...left].map(([id, { map, npcs }]) => [id, { map: withoutWalls(map), npcs }]))
	};
}

function withoutWalls(map: GameMap): SavedMap {
	const { walls: _, ...rest } = map;
	return rest;
}

// The saved map with its walls back, from the level; a game saved before they were left out has its own. One saved
// before maps had events gets those of the level, all still to happen. One saved before sections had a view and a
// door gets them from what it has: whether each was revealed, and the door of the level
function withWalls(id: string, map: SavedMap): GameMap {
	const { walls, events, sections } = area(id).map;
	return {
		...map,
		walls: map.walls ?? walls,
		events: map.events ?? events,
		sections: map.sections?.map((s) => {
			const old = s as typeof s & { revealed?: boolean };
			return {
				...s,
				view: s.view ?? (old.revealed ? 'display' : 'hide'),
				door: s.door ?? sections?.find((o) => o.id === s.id)?.door
			};
		})
	};
}

// Throws away the game being played and puts a saved one in its place, exactly as it was: the turn order
// and the log included. Returns the id of its level, for the page to show it in its URL
export function restore(saved: GameSnapshot): string {
	// The level it was saved in: its scene's, or for a game saved without one the level of the first scene played there
	const scene = saved.scene ?? sceneWith(saved.mapId) ?? FREE_PLAY;
	playLevel((findScene(scene) ?? findScene(FREE_PLAY)!).scene.level);
	left.clear();
	for (const [id, { map, npcs }] of Object.entries(saved.left)) {
		left.set(id, { map: withWalls(id, map), npcs: npcs.map(relinked) });
	}
	currentId = saved.mapId;
	currentScene = saved.scene;
	mapStore.current = withWalls(saved.mapId, saved.map);
	charactersStore.current = saved.characters.map(relinked);
	turnsStore.current = saved.turns;
	logStore.entries = saved.log;
	clearView();
	return saved.mapId;
}

// The party walks into the level, from another one when given, through the door with the id given: those alive
// in the revealed sections roll initiative, and the log starts empty
function enter(id: string, party: PartyMember[], from?: string, through?: string) {
	const known = left.get(id);
	const next = { ...area(id), ...known };
	// The first time, the characters of the campaign the scene has there as NPCs are there too; after that they are
	// where they were left, or in the party
	const others = known || !currentScene ? [] : (findScene(currentScene)?.others ?? []);
	const characters = [
		...areaCharacters(next, party, from, through),
		...others.filter((o) => o.area === id).map((o) => o.npc)
	];
	currentId = id;
	mapStore.current = next.map;
	charactersStore.current = characters;
	turnsStore.current = startTurns(revealedCharacters(next.map, characters).filter((c) => !c.dead));
	logStore.entries = [];
	clearView();
	// What the map has happen as the party first comes onto it
	if (!known) apply(fireEvents(game(), { type: 'entered' }).state);
}

// Nothing on screen belongs to the game that was there before: no walk under way, no options under the log, no panel
function clearView() {
	animationStore.stop();
	dropPending();
	dialogueStore.clear();
	ambientStore.clear();
	effectsStore.clear();
	logStore.clearFocus();
	panelsStore.closeContainer();
	panelsStore.closeBody();
	panelsStore.closeCompanion();
	panelsStore.closeTrade();
}
