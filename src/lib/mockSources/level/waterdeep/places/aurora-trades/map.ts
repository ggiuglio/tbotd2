import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Aurora's Realms Shop on the High Road, in the Trades Ward: a catalogue counter. Customers choose from the
// catalogue at the front, the clerk fetches from the shelves behind the long counter and from the stockroom
// east, behind its own wall. The front door is south, onto the High Road

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 100, width: 600, height: 500, floor: 'boards' },
	{ x: 700, y: 150, width: 40, height: 70, floor: 'boards' },
	{ x: 740, y: 100, width: 180, height: 500, floor: 'boards-across' }
];

export const marks = [{ kind: 'rug', x: 330, y: 470, width: 140, height: 80 }];

export const map: GameMap = {
	width: 1020,
	height: 700,
	walls: [
		// The shop
		wall(100, 100, 700, 100, 'a wall of pigeonholes from floor to ceiling, each with a brass number'),
		wall(100, 100, 100, 600, 'a wall papered with the pages of old catalogues'),
		wall(100, 600, 360, 600, 'a shop window onto the High Road, AURORA\'S REALMS painted on it in gold'),
		wall(440, 600, 700, 600, 'a shop window onto the High Road, packages stacked for collection behind it'),
		wall(700, 100, 700, 150, 'a plain wall'),
		wall(700, 220, 700, 600, 'a plain wall, a price list of the delivery service nailed to it'),
		wall(700, 150, 740, 150, 'the jamb of the stockroom door'),
		wall(700, 220, 740, 220, 'the jamb of the stockroom door'),

		// The stockroom
		wall(740, 100, 920, 100, 'a brick wall'),
		wall(920, 100, 920, 600, 'a brick wall, a loading hatch bolted shut in it'),
		wall(740, 600, 920, 600, 'a brick wall'),
		wall(740, 100, 740, 150, 'a brick wall'),
		wall(740, 220, 740, 600, 'a brick wall')
	],
	doors: [
		{
			id: 'aurora-trades-exit',
			from: { x: 360, y: 600 },
			to: { x: 440, y: 600 },
			description: 'the shop door, a bell on a spring above it',
			state: 'closed',
			leadsTo: streetOf('aurora-trades')
		},
		{ id: 'aurora-trades-stock-door', from: { x: 700, y: 150 }, to: { x: 700, y: 220 }, description: 'the stockroom door, marked STAFF ONLY', state: 'open' }
	],
	backgrounds: [{ src: '/maps/waterdeep/places/aurora-trades.svg', area: { x: 0, y: 0, width: 1020, height: 700 } }],
	objects: [
		// The shop
		{
			id: 'aurora-trades-counter',
			center: { x: 400, y: 280 },
			width: 440,
			height: 40,
			cover: 2,
			description: 'a long counter of oak, an order book and a stack of order slips on it'
		},
		{
			id: 'aurora-trades-shelves-1',
			center: { x: 270, y: 114 },
			width: 260,
			height: 24,
			cover: 1,
			description: 'shelves of boxes, every one labelled with a number from the catalogue'
		},
		{
			id: 'aurora-trades-shelves-2',
			center: { x: 560, y: 114 },
			width: 220,
			height: 24,
			cover: 1,
			description: 'shelves of lanterns, rope, flasks and tinderboxes'
		},
		{
			id: 'aurora-trades-catalogue',
			center: { x: 230, y: 430 },
			width: 50,
			height: 34,
			cover: 1,
			description: "a thick catalogue of Aurora's Whole Realms on a reading stand",
			actions: [
				{
					id: 'read',
					label: 'Leaf through the catalogue',
					result:
						'leafs through hundreds of pages: tents, saddles, alchemist\'s kits, a folding boat "for the discerning adventurer", and a whole chapter of things to deliver to anywhere in the Realms, for a fee'
				}
			]
		},
		{
			id: 'aurora-trades-table',
			center: { x: 560, y: 440 },
			width: 100,
			height: 50,
			cover: 1,
			description: 'a display table of the season\'s novelties: self-lighting candles and a music box'
		},
		{
			id: 'aurora-trades-board',
			center: { x: 110, y: 330 },
			width: 12,
			height: 70,
			cover: 0,
			description: 'a board of orders waiting to be collected',
			actions: [
				{ id: 'read', label: 'Read the orders', result: 'reads names and numbers: "Thann, 3 trunks", "Ilsa B., 40 tankards", "Felzoun (Mrs.), brandy, discreet"' }
			]
		},

		// The stockroom
		{
			id: 'aurora-trades-crate-1',
			center: { x: 880, y: 150 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate stencilled AURORA\'S - THIS WAY UP, upside down',
			openable: true,
			contents: [
				{ id: 'lantern', name: 'Hooded Lantern', type: 'miscellanea', quantity: 2, weight: 2 },
				{ id: 'oil', name: 'Flask of Oil', type: 'miscellanea', quantity: 3, weight: 1 }
			]
		},
		{
			id: 'aurora-trades-crate-2',
			center: { x: 880, y: 300 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate of bedrolls',
			openable: true,
			contents: [{ id: 'bedroll', name: 'Bedroll', type: 'miscellanea', quantity: 2, weight: 7 }]
		},
		{
			id: 'aurora-trades-crate-3',
			center: { x: 880, y: 440 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate addressed to a mage in Neverwinter, buzzing faintly'
		},
		{
			id: 'aurora-trades-strongbox',
			center: { x: 880, y: 570 },
			width: 50,
			height: 30,
			cover: 1,
			description: "the shop's strongbox, the day's takings in it",
			openable: true,
			locked: true,
			contents: [gold(35)]
		},
		{ id: 'aurora-trades-sacks', center: { x: 780, y: 560 }, width: 40, height: 40, cover: 2, description: 'sacks of packing straw' }
	]
};
