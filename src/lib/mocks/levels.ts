import type { Character, GameMap } from '$lib/engine/types';
import { characters as cryptCharacters } from './levels/crypt/characters';
import { map as cryptMap } from './levels/crypt/map';
import { characters as experimentCharacters } from './levels/experiment/characters';
import { map as experimentMap } from './levels/experiment/map';

// What a level starts with: the map and everyone on it
export type Level = { map: GameMap; characters: Character[] };

// Temporary hardcoded levels, picked with ?level= in the page URL:
// 1 is the adventure (the inn, the crypt and the goblin lair), 2 the testing ground used so far
export const levels: Record<number, Level> = {
	1: { map: cryptMap, characters: cryptCharacters },
	2: { map: experimentMap, characters: experimentCharacters }
};

export const DEFAULT_LEVEL = 1;

// The level with this number, or the default one when there is none
export function level(number: number): Level {
	return levels[number] ?? levels[DEFAULT_LEVEL];
}
