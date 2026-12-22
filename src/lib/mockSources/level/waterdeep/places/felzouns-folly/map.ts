import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Felzoun's Folly, a tavern of the Trades Ward: the taproom, with the front door south onto the street and the
// stair Felzoun built up to a second floor he never paid for; east of it, each behind its own wall, the card room
// and the storeroom

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 100, width: 700, height: 550, floor: 'boards' },
	{ x: 800, y: 180, width: 40, height: 70, floor: 'boards' },
	{ x: 800, y: 520, width: 40, height: 70, floor: 'boards' },
	{ x: 840, y: 100, width: 310, height: 300, floor: 'boards-across' },
	{ x: 840, y: 440, width: 310, height: 210, floor: 'flagstones' }
];

export const marks = [
	{ kind: 'stain', x: 420, y: 260, rx: 20, ry: 10 },
	{ kind: 'stain', x: 640, y: 560, rx: 14, ry: 9 },
	{ kind: 'rug', x: 940, y: 170, width: 120, height: 160 }
];

export const map: GameMap = {
	width: 1250,
	height: 750,
	walls: [
		// The taproom
		wall(100, 100, 800, 100, 'a wall of good brick, the plaster painted with climbing roses'),
		wall(100, 100, 100, 650, 'a brick wall with a long crack someone has painted a vine over'),
		wall(100, 650, 200, 650, 'a bow window onto the street'),
		wall(280, 650, 800, 650, 'a row of small panes onto the street, steamed up'),
		wall(800, 100, 800, 180, 'a panelled wall'),
		wall(800, 250, 800, 520, 'a panelled wall, a portrait hung on it'),
		wall(800, 590, 800, 650, 'a panelled wall'),
		wall(800, 180, 840, 180, 'the jamb of a green baize door'),
		wall(800, 250, 840, 250, 'the jamb of a green baize door'),
		wall(800, 520, 840, 520, 'the jamb of the storeroom door'),
		wall(800, 590, 840, 590, 'the jamb of the storeroom door'),

		// The card room
		wall(840, 100, 1150, 100, 'a wall hung with green velvet, a little moth-eaten'),
		wall(1150, 100, 1150, 400, 'a wall hung with green velvet'),
		wall(840, 400, 1150, 400, 'a wall hung with green velvet'),
		wall(840, 100, 840, 180, 'a wall hung with green velvet'),
		wall(840, 250, 840, 400, 'a wall hung with green velvet'),

		// The storeroom
		wall(840, 440, 1150, 440, 'a bare brick wall'),
		wall(1150, 440, 1150, 650, 'a bare brick wall, damp at the foot'),
		wall(840, 650, 1150, 650, 'a bare brick wall'),
		wall(840, 440, 840, 520, 'a bare brick wall'),
		wall(840, 590, 840, 650, 'a bare brick wall')
	],
	doors: [
		{
			id: 'felzouns-folly-exit',
			from: { x: 200, y: 650 },
			to: { x: 280, y: 650 },
			description: 'the front door, under a sign of a tower with no top',
			state: 'closed',
			leadsTo: streetOf('felzouns-folly')
		},
		{
			id: 'felzouns-folly-card-room-door',
			from: { x: 800, y: 180 },
			to: { x: 800, y: 250 },
			description: 'a door covered in green baize',
			state: 'open'
		},
		{
			id: 'felzouns-folly-store-door',
			from: { x: 800, y: 520 },
			to: { x: 800, y: 590 },
			description: 'the storeroom door, propped open with a wedge',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/felzouns-folly.svg', area: { x: 0, y: 0, width: 1250, height: 750 } }],
	objects: [
		// The taproom
		{
			id: 'felzouns-folly-bar',
			center: { x: 450, y: 190 },
			width: 300,
			height: 50,
			cover: 2,
			description: 'a bar of pale ash, its brass rail polished to a shine'
		},
		{
			id: 'felzouns-folly-shelves',
			center: { x: 450, y: 111 },
			width: 240,
			height: 20,
			cover: 0,
			description: 'shelves of bottles from every corner of the Realms, half of them empty for show'
		},
		{
			id: 'felzouns-folly-hearth',
			center: { x: 115, y: 260 },
			width: 30,
			height: 110,
			cover: 1,
			description: 'a tiled hearth, a pair of iron cats guarding the fire'
		},
		{
			id: 'felzouns-folly-stair-column',
			center: { x: 600, y: 420 },
			radius: 45,
			cover: 4,
			description: 'a spiral stair winding round a stone column, up to a ceiling with no hole in it',
			actions: [
				{
					id: 'climb',
					label: 'Climb the stair',
					result:
						'climbs twelve steps and bumps their head on the ceiling, where someone has painted a sky full of stars: Felzoun ran out of money for the second floor'
				}
			]
		},
		{
			id: 'felzouns-folly-table-1',
			center: { x: 230, y: 330 },
			radius: 30,
			cover: 1,
			description: 'a round table with a candle stuck in a bottle'
		},
		{
			id: 'felzouns-folly-table-2',
			center: { x: 230, y: 490 },
			radius: 30,
			cover: 1,
			description: 'a round table, sticky with spilled wine'
		},
		{
			id: 'felzouns-folly-table-3',
			center: { x: 400, y: 370 },
			radius: 30,
			cover: 1,
			description: 'a round table with a bowl of salted nuts',
			secret: { dc: 12, description: 'a few coins dropped down the side of the bench', items: [gold(2)] }
		},
		{
			id: 'felzouns-folly-table-4',
			center: { x: 420, y: 540 },
			radius: 30,
			cover: 1,
			description: 'a round table where a merchant left his ledger'
		},
		{
			id: 'felzouns-folly-portrait',
			center: { x: 785, y: 390 },
			width: 10,
			height: 50,
			cover: 0,
			description: 'a portrait of a plump man in wizard robes, labelled FELZOUN, THE BUILDER',
			actions: [
				{
					id: 'read',
					label: 'Read the plaque',
					result: 'reads: "He built it as high as his purse would reach." Someone has scratched underneath: "and not one step higher"'
				}
			]
		},

		// The card room
		{
			id: 'felzouns-folly-card-table',
			center: { x: 1000, y: 250 },
			radius: 45,
			cover: 1,
			description: 'a card table covered in green cloth, a deck of painted cards fanned on it',
			actions: [{ id: 'play', label: 'Cut the deck', result: 'cuts the deck: the Tower, upside down. The dealer smiles' }]
		},
		{
			id: 'felzouns-folly-strongbox',
			center: { x: 1110, y: 135 },
			width: 40,
			height: 30,
			cover: 1,
			description: "the house's strongbox, bolted to the floor",
			openable: true,
			locked: true,
			contents: [gold(40), { id: 'ivory-dice', name: 'Ivory Dice', type: 'miscellanea', quantity: 2, weight: 0.1, price: 5 }]
		},
		{
			id: 'felzouns-folly-bench',
			center: { x: 1000, y: 380 },
			width: 160,
			height: 20,
			cover: 1,
			description: 'a padded bench along the wall for those waiting for a seat'
		},

		// The storeroom
		{ id: 'felzouns-folly-barrel-1', center: { x: 1115, y: 480 }, radius: 18, cover: 2, description: 'a barrel of ale' },
		{ id: 'felzouns-folly-barrel-2', center: { x: 1070, y: 480 }, radius: 18, cover: 2, description: 'a barrel of ale' },
		{ id: 'felzouns-folly-barrel-3', center: { x: 1025, y: 480 }, radius: 18, cover: 2, description: 'a barrel of cider, chalked "do not touch"' },
		{
			id: 'felzouns-folly-crate',
			center: { x: 920, y: 610 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate of wine bottles packed in straw',
			openable: true,
			contents: [{ id: 'wine', name: 'Bottle of Wine', type: 'miscellanea', quantity: 4, weight: 2, price: 3 }]
		}
	]
};
