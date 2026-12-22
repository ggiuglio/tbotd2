import { SCENE_END, type SceneRef } from '$lib/campaigns/types';
import type { Character, GameMap, Wall } from '$lib/engine/types';
import { logStore } from '$lib/log/store.svelte';
import type { LogEntry } from '$lib/log/types';
import { campaignCharacters, findScene, sceneAfter, sceneWith } from '$lib/mocks/campaigns';
import { DEFAULT_LEVEL, level, levelCharacters, levelId } from '$lib/mocks/levels';
import { party as startingParty, type PartyMember } from '$lib/mocks/party';
import { revealedCharacters } from '$lib/rules/sections';
import { startTurns, type TurnState } from '$lib/rules/turns';
import { ambientStore } from './ambient.svelte';
import { animationStore } from './animation.svelte';
import { charactersStore } from './characters.svelte';
import { effectsStore } from './effects.svelte';
import { mapStore } from './map.svelte';
import { panelsStore } from './panels.svelte';
import { turnsStore } from './turns.svelte';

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
	levelId: string;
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

// The scene of a campaign being played, undefined in free play: the starting party in Waterdeep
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
// leads, given by that door's id, see Level.arrivals
export function loadLevel(id: string, through?: string) {
	id = levelId(id);
	if (id === currentId) return;
	const from = currentId;
	if (from !== undefined) {
		left.set(from, { map: mapStore.current, npcs: [...charactersStore.npcs, ...ambientStore.awayCharacters()] });
	}
	// The first level of a page just loaded, e.g. reloaded: one of a scene is played by the scene's characters
	const scene = from === undefined ? sceneWith(id) : undefined;
	if (scene) {
		const found = findScene(scene)!;
		currentScene = scene;
		enter(id, campaignCharacters(found.campaign, found.scene.characters));
		return;
	}
	enter(id, charactersStore.party, from, through);
}

// The address of the page playing the level, coming through the door with this id when given: see loadLevel()
export function levelUrl(id: string, through?: string): string {
	const url = `?level=${encodeURIComponent(id)}`;
	return through === undefined ? url : `${url}&via=${encodeURIComponent(through)}`;
}

// Where going through the door with this id takes the page, to the level with the id given (see Door.leadsTo):
// to that level, or when the door ends the scene to the next scene of the campaign, started here, or after the last
// one back to the campaign's page
export function throughUrl(id: string, through: string): string {
	if (id !== SCENE_END) return levelUrl(id, through);
	const next = currentScene && sceneAfter(currentScene);
	if (next) return `/${levelUrl(startScene(next))}`;
	return currentScene ? `/campaigns/${encodeURIComponent(currentScene.campaign)}` : '/campaigns';
}

// Throws away the game being played and starts a new one, every level from scratch: the scene being played
// from its beginning, or else free play, the starting party in the first level. Returns the id of the level it
// starts in, for the page to show it in its URL
export function restartGame(): string {
	if (currentScene) return startScene(currentScene);
	left.clear();
	enter(DEFAULT_LEVEL, startingParty);
	return DEFAULT_LEVEL;
}

// Throws away the game being played and starts free play: the starting party in Waterdeep, see restartGame()
export function startFreePlay(): string {
	currentScene = undefined;
	return restartGame();
}

// Throws away the game being played and starts the scene of a campaign, every level from scratch: its characters,
// as the campaign has them, on the starting spots of its first level. Returns the id of that level, for the page
// to show it in its URL
export function startScene(ref: SceneRef): string {
	const found = findScene(ref);
	if (!found) throw new Error(`There is no scene ${ref.scene} in the campaign ${ref.campaign}`);
	const start = found.scene.levels[0];
	left.clear();
	currentScene = ref;
	// Even when the scene starts in the level already being played
	currentId = undefined;
	enter(start, campaignCharacters(found.campaign, found.scene.characters));
	return start;
}

// The game as it is now, to save it
export function snapshot(): GameSnapshot {
	return {
		levelId: currentId ?? DEFAULT_LEVEL,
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

// The saved map with its walls back, from the level; a game saved before they were left out has its own
function withWalls(id: string, map: SavedMap): GameMap {
	return { ...map, walls: map.walls ?? level(id).map.walls };
}

// Throws away the game being played and puts a saved one in its place, exactly as it was: the turn order
// and the log included. Returns the id of its level, for the page to show it in its URL
export function restore(saved: GameSnapshot): string {
	left.clear();
	for (const [id, { map, npcs }] of Object.entries(saved.left)) {
		left.set(id, { map: withWalls(id, map), npcs: npcs.map(relinked) });
	}
	currentId = saved.levelId;
	currentScene = saved.scene;
	mapStore.current = withWalls(saved.levelId, saved.map);
	charactersStore.current = saved.characters.map(relinked);
	turnsStore.current = saved.turns;
	logStore.entries = saved.log;
	clearView();
	return saved.levelId;
}

// The party walks into the level, from another one when given, through the door with the id given: those alive
// in the revealed sections roll initiative, and the log starts empty
function enter(id: string, party: PartyMember[], from?: string, through?: string) {
	const next = { ...level(id), ...left.get(id) };
	const characters = levelCharacters(next, party, from, through);
	currentId = id;
	mapStore.current = next.map;
	charactersStore.current = characters;
	turnsStore.current = startTurns(revealedCharacters(next.map, characters).filter((c) => !c.dead));
	logStore.entries = [];
	clearView();
}

// Nothing on screen belongs to the game that was there before: no walk under way, no options under the log, no panel
function clearView() {
	animationStore.stop();
	ambientStore.clear();
	effectsStore.clear();
	logStore.clearFocus();
	panelsStore.closeContainer();
	panelsStore.closeBody();
	panelsStore.closeTrade();
}

// A two-handed weapon is one item held in both hands, and the rules count on it being the very same one.
// Written as JSON and read back it comes out as two alike: this makes them one again
function relinked(character: Character): Character {
	const { leftHand, rightHand } = character.inventory.equipped;
	if (!leftHand || !rightHand || leftHand === rightHand) return character;
	if (rightHand.type !== 'twoHandedWeapon' || leftHand.type !== 'twoHandedWeapon' || leftHand.id !== rightHand.id) {
		return character;
	}
	return {
		...character,
		inventory: { ...character.inventory, equipped: { ...character.inventory.equipped, leftHand: rightHand } }
	};
}
