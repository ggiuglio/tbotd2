import type { Character, Point } from '$lib/engine/types';

// The street is empty: only the party, which comes from mocks/party.ts
export const npcs: Character[] = [];

// Where the party stands when the game starts, just inside the town gate
export const partyStart: Point[] = [
	{ x: 180, y: 400 },
	{ x: 180, y: 450 },
	{ x: 180, y: 500 }
];

// Where it stands when it comes back from another level, by that level's id: in front of the door it left through
export const arrivals: Record<string, Point[]> = {
	crypt: [
		{ x: 300, y: 400 },
		{ x: 340, y: 400 },
		{ x: 380, y: 400 }
	],
	experiment: [
		{ x: 710, y: 500 },
		{ x: 750, y: 500 },
		{ x: 790, y: 500 }
	]
};
