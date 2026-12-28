import type { Character, GameMap, Wall } from '$lib/engine/types';
import type { Area } from '$lib/level/types';
import { pointOnCircle, roundRoomWalls } from '$lib/helpers/roundRoom';
import { DOCUMENTS, GARDEN_ID } from './tower-garden';

// Inside the alchemist's tower, its two floors side by side: the laboratory on the ground floor west, with the door
// out to the garden on its west side and the stairs opposite, the study and
// bedroom upstairs east, and between them the stairs, with a door at the top. Only the alchemist is in, upstairs.
// scripts/draw-mage-tower.mjs draws it: when something moves here, move it there

export const GROUND = { x: 400, y: 430 };
export const UPPER = { x: 1200, y: 430 };
export const FLOOR_RADIUS = 260;
// Half the width of the stairs, and the angle where they leave the round wall of each floor
export const STAIRS_HALF = 40;
const STAIRS_ANGLE = (Math.asin(STAIRS_HALF / FLOOR_RADIUS) * 180) / Math.PI;
// The door out to the garden, west on the ground floor, as it is on the tower seen from the garden
const FRONT_GAP: [number, number] = [173, 187];

const GROUND_WALL = 'the curved wall of the laboratory, lined with shelves of jars, powders and pickled things';
const UPPER_WALL = 'the curved wall of the study, hung with star charts';
const STAIRS_WALL = 'the stone wall of the stairs, worn smooth by a hand along it';

// The two sides of the stairs, from the ground floor up to the door of the upper one
const stairs: Wall[] = [-1, 1].map((side) => ({
	from: pointOnCircle(GROUND, FLOOR_RADIUS, side * STAIRS_ANGLE),
	to: pointOnCircle(UPPER, FLOOR_RADIUS, 180 - side * STAIRS_ANGLE),
	description: STAIRS_WALL
}));

const map: GameMap = {
	width: 1600,
	height: 860,
	walls: [
		...roundRoomWalls(GROUND, FLOOR_RADIUS, [[-STAIRS_ANGLE, STAIRS_ANGLE], FRONT_GAP], GROUND_WALL),
		...roundRoomWalls(UPPER, FLOOR_RADIUS, [[180 - STAIRS_ANGLE, 180 + STAIRS_ANGLE]], UPPER_WALL),
		...stairs
	],
	doors: [
		{
			id: 'tower-way-out',
			from: pointOnCircle(GROUND, FLOOR_RADIUS, FRONT_GAP[0]),
			to: pointOnCircle(GROUND, FLOOR_RADIUS, FRONT_GAP[1]),
			description: 'the door of the tower, out to the garden',
			state: 'closed',
			leadsTo: GARDEN_ID
		},
		{
			id: 'stairs-door',
			from: pointOnCircle(UPPER, FLOOR_RADIUS, 180 - STAIRS_ANGLE),
			to: pointOnCircle(UPPER, FLOOR_RADIUS, 180 + STAIRS_ANGLE),
			description: 'the door at the top of the stairs, a line of candlelight under it',
			state: 'closed'
		}
	],
	objects: [
		// The laboratory
		{
			id: 'workbench',
			center: { x: 400, y: 300 },
			width: 170,
			height: 50,
			description: 'a long workbench crowded with alembics, retorts and flasks, one of them still bubbling',
			cover: 2
		},
		{
			id: 'cauldron',
			center: { x: 420, y: 610 },
			radius: 32,
			description: 'an iron cauldron over a dying fire, crusted with something green',
			cover: 2
		},
		{
			id: 'lab-chest',
			center: { x: 545, y: 540 },
			width: 50,
			height: 34,
			description: 'a stout chest bound in brass',
			cover: 1,
			openable: true,
			contents: [
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 2, weight: 0.5 },
				{ id: 'alchemist-fire', name: "Alchemist's Fire", type: 'miscellanea', quantity: 1, weight: 1 }
			]
		},
		{ id: 'lab-crate', center: { x: 255, y: 590 }, width: 36, height: 36, description: 'a crate of empty bottles packed in straw', cover: 2 },

		// The study and the bedroom
		{
			id: 'desk',
			center: { x: 1250, y: 300 },
			width: 120,
			height: 56,
			description: "the alchemist's writing desk, heaped with papers round a candle burning low",
			cover: 2,
			openable: true,
			contents: [
				{
					id: DOCUMENTS,
					name: 'Compromising Documents',
					type: 'miscellanea',
					quantity: 1,
					weight: 1
				}
			]
		},
		{
			id: 'globe',
			center: { x: 1090, y: 360 },
			radius: 18,
			description: 'a celestial globe on a brass stand',
			cover: 1
		},
		{
			id: 'bed',
			center: { x: 1330, y: 545 },
			width: 120,
			height: 70,
			description: 'a canopied bed, its curtains drawn back and its sheets thrown off',
			cover: 1
		},
		{
			id: 'bookcase',
			center: { x: 1075, y: 540 },
			width: 30,
			height: 110,
			description: 'a tall bookcase of treatises on poisons and their cures',
			cover: 4
		}
	],
	sections: [
		{
			id: 'ground',
			name: 'the laboratory',
			view: 'display',
			areas: [
				{ x: 140, y: 170, width: 520, height: 520 },
				{ x: 660, y: 390, width: 280, height: 80 }
			]
		},
		{ id: 'upper', name: 'the study', view: 'hide', door: 'stairs-door', areas: [{ x: 940, y: 170, width: 520, height: 520 }] }
	],
	backgrounds: [
		{ src: '/maps/darkhold/tower-ground.svg', area: { x: 130, y: 160, width: 820, height: 540 } },
		{ src: '/maps/darkhold/tower-upper.svg', area: { x: 940, y: 170, width: 520, height: 520 } }
	]
};

// Up late at his desk, and hostile: he knows who breaks into his tower at this hour, and why.
// He casts his spells first, and only then draws the dagger
const alchemist: Character = {
	id: 'alchemist',
	token: '/tokens/alchemist.svg',
	name: 'Master Quillon',
	description: 'a thin old alchemist in a stained robe, ink on his fingers and his eyes red from reading',
	type: 'PNG',
	size: 'medium',
	position: { x: 1250, y: 370 },
	level: 3,
	gender: 'male',
	abilities: { str: 8, dex: 12, con: 10, int: 17, wis: 13, cha: 11 },
	hp: { current: 9, max: 9 },
	baseMovement: 9,
	inventory: {
		equipped: {
			rightHand: { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }
		},
		carried: [{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5 }]
	},
	gold: 40,
	spells: ['magicMissile', 'burningHands'],
	mood: 'hostile',
	topics: [
		{
			id: 'papers',
			question: 'I hear you have been writing about me.',
			answer:
				'Two years of it, Rondel. The blackmail, the robberies, the murders... and poor Verrick. The Council reads it all at dawn.'
		},
		{
			id: 'competition',
			question: 'Shall we talk about fair competition?',
			answer: 'Fair? You ate Verrick! You ate him, and then you sold his recipes under your own name!'
		},
		{
			id: 'where',
			question: 'Where are the papers?',
			friendlyOnly: true,
			answer: 'On my desk, under the candle. Take them and go, and let an old man finish his night in peace.'
		}
	]
};

export const tower: Area = {
	name: "The alchemist's tower",
	map,
	npcs: [alchemist],
	// Just inside the door from the garden
	partyStart: [
		{ x: 190, y: 408 },
		{ x: 190, y: 453 },
		{ x: 236, y: 388 },
		{ x: 236, y: 473 }
	]
};
