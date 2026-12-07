import type { Character, GameMap } from '$lib/engine/types';
import { logStore } from '$lib/log/store.svelte';
import type { LogEntry } from '$lib/log/types';
import { DEFAULT_LEVEL, level, levelCharacters, levelId } from '$lib/mocks/levels';
import { party as startingParty, type PartyMember } from '$lib/mocks/party';
import { revealedCharacters } from '$lib/rules/sections';
import { startTurns, type TurnState } from '$lib/rules/turns';
import { animationStore } from './animation.svelte';
import { charactersStore } from './characters.svelte';
import { effectsStore } from './effects.svelte';
import { mapStore } from './map.svelte';
import { panelsStore } from './panels.svelte';
import { turnsStore } from './turns.svelte';

// What the party left behind in a level: its map (doors, containers, revealed sections) and its NPCs,
// the dead included, as they were
type LeftLevel = { map: GameMap; npcs: Character[] };

// The whole game at one moment, as plain data that can be written as JSON: the level being played with
// everyone on it, whose turn it is, the log, and the levels left behind. See snapshot() and restore()
export type GameSnapshot = {
	levelId: string;
	map: GameMap;
	characters: Character[];
	turns: TurnState;
	log: LogEntry[];
	left: Record<string, LeftLevel>;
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
// then whoever played the level before. Coming from another level it stands where that level's door is,
// see Level.arrivals
export function loadLevel(id: string) {
	id = levelId(id);
	if (id === currentId) return;
	const from = currentId;
	if (from !== undefined) {
		left.set(from, { map: mapStore.current, npcs: charactersStore.npcs });
	}
	enter(id, charactersStore.party, from);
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
		map: mapStore.current,
		characters: charactersStore.current,
		turns: turnsStore.current,
		log: logStore.entries,
		left: Object.fromEntries(left)
	};
}

// Throws away the game being played and puts a saved one in its place, exactly as it was: the turn order
// and the log included. Returns the id of its level, for the page to show it in its URL
export function restore(saved: GameSnapshot): string {
	left.clear();
	for (const [id, { map, npcs }] of Object.entries(saved.left)) {
		left.set(id, { map, npcs: npcs.map(relinked) });
	}
	currentId = saved.levelId;
	mapStore.current = saved.map;
	charactersStore.current = saved.characters.map(relinked);
	turnsStore.current = saved.turns;
	logStore.entries = saved.log;
	clearView();
	return saved.levelId;
}

// The party walks into the level, from another one when given: those alive in the revealed sections
// roll initiative, and the log starts empty
function enter(id: string, party: PartyMember[], from?: string) {
	const next = { ...level(id), ...left.get(id) };
	const characters = levelCharacters(next, party, from);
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
