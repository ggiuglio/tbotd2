import type { Character, GameMap, Wall } from '$lib/engine/types';
import { logStore } from '$lib/log/store.svelte';
import type { LogEntry } from '$lib/log/types';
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
// everyone on it, whose turn it is, the log, and the levels left behind. See snapshot() and restore()
export type GameSnapshot = {
	levelId: string;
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
	enter(id, charactersStore.party, from, through);
}

// The address of the page playing the level, coming through the door with this id when given: see loadLevel()
export function levelUrl(id: string, through?: string): string {
	const url = `?level=${encodeURIComponent(id)}`;
	return through === undefined ? url : `${url}&via=${encodeURIComponent(through)}`;
}

// Throws away the game being played and starts a new one: the starting party in the first level, and every
// level from scratch. Returns the id of that level, for the page to show it in its URL
export function restartGame(): string {
	left.clear();
	enter(DEFAULT_LEVEL, startingParty);
	return DEFAULT_LEVEL;
}

// The game as it is now, to save it
export function snapshot(): GameSnapshot {
	return {
		levelId: currentId ?? DEFAULT_LEVEL,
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
