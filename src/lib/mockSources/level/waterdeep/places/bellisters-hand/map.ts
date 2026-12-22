import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Bellister's Hand, a caravan outfitter's shop in the Southern Ward: the shop with its counter and racks of gear,
// the front door south (back to the street), and the storeroom east behind its own wall

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 100, width: 600, height: 450, floor: 'boards' },
	{ x: 740, y: 100, width: 260, height: 450, floor: 'boards' },
	{ x: 700, y: 380, width: 40, height: 70, floor: 'boards' }
];
export const outside = 'cobbles';

export const map: GameMap = {
	width: 1100,
	height: 650,
	walls: [
		// The shop
		wall(100, 100, 700, 100, 'a wall hung with saddles, bridles and coils of rope'),
		wall(100, 100, 100, 550, 'a wall of pegs, packs and waterskins hanging from them'),
		wall(100, 550, 360, 550, 'the shop front, a wooden hand painted over the window'),
		wall(440, 550, 700, 550, 'the shop front, lanterns and boots in the window'),
		wall(700, 100, 700, 380, 'a wall hung with tent canvas'),
		wall(700, 450, 700, 550, 'a wall hung with tent canvas'),
		wall(700, 380, 740, 380, 'the jamb of a doorway'),
		wall(700, 450, 740, 450, 'the jamb of a doorway'),

		// The storeroom
		wall(740, 100, 1000, 100, 'a bare brick wall'),
		wall(1000, 100, 1000, 550, 'a bare brick wall, a loading hatch boarded shut'),
		wall(740, 550, 1000, 550, 'a bare brick wall'),
		wall(740, 100, 740, 380, 'a bare brick wall'),
		wall(740, 450, 740, 550, 'a bare brick wall')
	],
	doors: [
		{
			id: 'bellisters-hand-exit',
			from: { x: 360, y: 550 },
			to: { x: 440, y: 550 },
			description: 'the shop door, a bell on a spring above it, out to the street',
			state: 'closed',
			leadsTo: streetOf('bellisters-hand')
		},
		{
			id: 'bellisters-hand-store-door',
			from: { x: 740, y: 380 },
			to: { x: 740, y: 450 },
			description: 'the storeroom door, wedged open',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/bellisters-hand.svg', area: { x: 0, y: 0, width: 1100, height: 650 } }],
	objects: [
		// The shop
		{
			id: 'bellisters-hand-counter',
			center: { x: 400, y: 220 },
			width: 260,
			height: 40,
			cover: 3,
			description: 'a long counter, a set of scales and a ledger on it',
			secret: { dc: 13, description: 'a coin that rolled into a crack between the boards of the counter', items: [gold(1)] }
		},
		{
			id: 'bellisters-hand-rack',
			center: { x: 118, y: 330 },
			width: 36,
			height: 180,
			cover: 2,
			description: 'racks of packs, bedrolls and tent poles'
		},
		{
			id: 'bellisters-hand-saddle-stand',
			center: { x: 590, y: 340 },
			width: 100,
			height: 50,
			cover: 2,
			description: 'a trestle with three saddles on it, one of tooled Calishite leather',
			actions: [{ id: 'sit', label: 'Try a saddle', result: 'swings astride the trestle: the Calishite saddle is soft as butter' }]
		},
		{
			id: 'bellisters-hand-tents',
			center: { x: 250, y: 440 },
			radius: 22,
			cover: 2,
			description: 'a heap of rolled tents tied with cord'
		},
		{ id: 'bellisters-hand-oil-1', center: { x: 660, y: 140 }, radius: 16, cover: 2, description: 'a barrel of lamp oil' },
		{ id: 'bellisters-hand-oil-2', center: { x: 660, y: 182 }, radius: 16, cover: 2, description: 'a barrel of axle grease' },

		// The storeroom
		{
			id: 'bellisters-hand-shelves',
			center: { x: 840, y: 118 },
			width: 150,
			height: 36,
			cover: 2,
			description: 'shelves of lanterns, flints and tins of salt'
		},
		{ id: 'bellisters-hand-crate-1', center: { x: 960, y: 140 }, width: 34, height: 34, cover: 2, description: 'a crate of horseshoes' },
		{ id: 'bellisters-hand-crate-2', center: { x: 960, y: 190 }, width: 34, height: 34, cover: 2, description: 'a crate of tent pegs' },
		{ id: 'bellisters-hand-sacks', center: { x: 790, y: 520 }, radius: 16, cover: 2, description: 'sacks of oats for the horses' },
		{
			id: 'bellisters-hand-chest',
			center: { x: 900, y: 505 },
			width: 60,
			height: 36,
			cover: 2,
			description: 'a heavy chest with a good lock: the takings',
			openable: true,
			locked: true,
			contents: [gold(30), { id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5, price: 25 }]
		}
	]
};
