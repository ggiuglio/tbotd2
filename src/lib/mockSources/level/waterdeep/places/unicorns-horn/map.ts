import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Unicorn's Horn, a luxury inn of the Trades Ward: the marble lobby with the front door south onto the street;
// the lounge west of it, the dining room east and the fountain court north, each behind its own wall

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 450, y: 450, width: 400, height: 400, floor: 'marble' },
	{ x: 410, y: 610, width: 40, height: 80, floor: 'marble' },
	{ x: 850, y: 610, width: 40, height: 80, floor: 'marble' },
	{ x: 470, y: 410, width: 70, height: 40, floor: 'marble' },
	{ x: 100, y: 450, width: 310, height: 400, floor: 'boards' },
	{ x: 890, y: 450, width: 410, height: 400, floor: 'boards-across' },
	{ x: 100, y: 100, width: 1200, height: 310, floor: 'flagstones' }
];

export const marks = [
	{ kind: 'rug', x: 590, y: 600, width: 120, height: 170 },
	{ kind: 'rug', x: 160, y: 560, width: 190, height: 120 },
	{ kind: 'circle', x: 700, y: 255, r: 110 }
];

export const map: GameMap = {
	width: 1400,
	height: 950,
	walls: [
		// The lobby
		wall(450, 450, 470, 450, 'a wall faced with white marble'),
		wall(540, 450, 850, 450, 'a wall faced with white marble, a gilt unicorn above the desk'),
		wall(450, 850, 610, 850, 'a tall window of clear glass onto the street, curtained in blue velvet'),
		wall(690, 850, 850, 850, 'a tall window of clear glass onto the street, curtained in blue velvet'),
		wall(450, 450, 450, 610, 'a wall faced with white marble'),
		wall(450, 690, 450, 850, 'a wall faced with white marble'),
		wall(850, 450, 850, 610, 'a wall faced with white marble'),
		wall(850, 690, 850, 850, 'a wall faced with white marble'),
		// The passages through the walls, west, east and north
		wall(410, 610, 450, 610, 'a marble door frame'),
		wall(410, 690, 450, 690, 'a marble door frame'),
		wall(850, 610, 890, 610, 'a marble door frame'),
		wall(850, 690, 890, 690, 'a marble door frame'),
		wall(470, 410, 470, 450, 'a marble door frame'),
		wall(540, 410, 540, 450, 'a marble door frame'),

		// The lounge
		wall(100, 450, 410, 450, 'a wall panelled in walnut'),
		wall(100, 450, 100, 850, 'a wall panelled in walnut, hung with hunting scenes'),
		wall(100, 850, 410, 850, 'a leaded window onto a side alley'),
		wall(410, 450, 410, 610, 'a wall panelled in walnut'),
		wall(410, 690, 410, 850, 'a wall panelled in walnut'),

		// The dining room
		wall(890, 450, 1300, 450, 'a wall papered in blue silk with silver unicorns'),
		wall(1300, 450, 1300, 850, 'a wall papered in blue silk, a mirror in a gilt frame'),
		wall(890, 850, 1300, 850, 'a tall window onto the street'),
		wall(890, 450, 890, 610, 'a wall papered in blue silk'),
		wall(890, 690, 890, 850, 'a wall papered in blue silk'),

		// The fountain court, open to the sky
		wall(100, 100, 1300, 100, 'the back of the inn, four storeys of balconies above'),
		wall(100, 100, 100, 410, 'a wall of ivy over pale stone'),
		wall(1300, 100, 1300, 410, 'a wall of ivy over pale stone'),
		wall(100, 410, 470, 410, 'a colonnade of slim white columns'),
		wall(540, 410, 1300, 410, 'a colonnade of slim white columns')
	],
	doors: [
		{
			id: 'unicorns-horn-exit',
			from: { x: 610, y: 850 },
			to: { x: 690, y: 850 },
			description: 'the double doors of the inn, glass panes etched with a unicorn',
			state: 'closed',
			leadsTo: streetOf('unicorns-horn')
		},
		{ id: 'unicorns-horn-lounge-door', from: { x: 450, y: 610 }, to: { x: 450, y: 690 }, description: 'a walnut door, open', state: 'open' },
		{ id: 'unicorns-horn-dining-door', from: { x: 850, y: 610 }, to: { x: 850, y: 690 }, description: 'a glazed door, open', state: 'open' },
		{ id: 'unicorns-horn-court-door', from: { x: 470, y: 450 }, to: { x: 540, y: 450 }, description: 'a glass door onto the court', state: 'open' }
	],
	backgrounds: [{ src: '/maps/waterdeep/places/unicorns-horn.svg', area: { x: 0, y: 0, width: 1400, height: 950 } }],
	objects: [
		// The lobby
		{
			id: 'unicorns-horn-desk',
			center: { x: 650, y: 520 },
			width: 200,
			height: 40,
			cover: 2,
			description: 'a reception desk of polished rosewood, a silver bell and a guest book on it',
			actions: [
				{
					id: 'read',
					label: 'Read the guest book',
					result: 'reads a page of grand names: a Lord of the Thann family, a Calishite spice prince, and "Mr Smith", three nights running'
				}
			]
		},
		{
			id: 'unicorns-horn-coffer',
			center: { x: 725, y: 470 },
			width: 30,
			height: 24,
			cover: 1,
			description: 'a little silver-bound coffer behind the desk, for the guests\' valuables',
			openable: true,
			locked: true,
			contents: [gold(25), { id: 'pearl-ring', name: 'Pearl Ring', type: 'ring', quantity: 1, weight: 0, price: 60 }]
		},
		{ id: 'unicorns-horn-chair-1', center: { x: 500, y: 780 }, width: 36, height: 36, cover: 1, description: 'a velvet armchair' },
		{ id: 'unicorns-horn-chair-2', center: { x: 800, y: 780 }, width: 36, height: 36, cover: 1, description: 'a velvet armchair' },

		// The lounge
		{ id: 'unicorns-horn-sofa-1', center: { x: 255, y: 525 }, width: 140, height: 40, cover: 1, description: 'a deep sofa of blue velvet' },
		{
			id: 'unicorns-horn-table-low',
			center: { x: 255, y: 620 },
			width: 80,
			height: 40,
			cover: 1,
			description: 'a low table with a decanter of brandy and a game of chess in progress',
			actions: [{ id: 'chess', label: 'Study the chess game', result: 'sees that white mates in three. Someone has noticed, and left a coin on the board to say so' }]
		},
		{ id: 'unicorns-horn-sofa-2', center: { x: 255, y: 790 }, width: 140, height: 40, cover: 1, description: 'a deep sofa of blue velvet' },
		{
			id: 'unicorns-horn-hearth',
			center: { x: 115, y: 660 },
			width: 30,
			height: 110,
			cover: 1,
			description: 'a marble fireplace, a fire of applewood burning sweetly'
		},
		{
			id: 'unicorns-horn-bookshelf',
			center: { x: 255, y: 462 },
			width: 160,
			height: 20,
			cover: 0,
			description: 'a shelf of books bound in calfskin, most of them never opened',
			secret: { dc: 14, description: 'a hollow book, and in it a lady\'s forgotten winnings', items: [gold(15)] }
		},

		// The dining room
		{ id: 'unicorns-horn-table-1', center: { x: 1010, y: 560 }, radius: 35, cover: 1, description: 'a round table laid with white linen and silver' },
		{ id: 'unicorns-horn-table-2', center: { x: 1180, y: 560 }, radius: 35, cover: 1, description: 'a round table laid with white linen and silver' },
		{ id: 'unicorns-horn-table-3', center: { x: 1010, y: 750 }, radius: 35, cover: 1, description: 'a round table, a bowl of hothouse peaches on it' },
		{ id: 'unicorns-horn-table-4', center: { x: 1180, y: 750 }, radius: 35, cover: 1, description: 'a round table, a single white rose in a vase' },
		{
			id: 'unicorns-horn-sideboard',
			center: { x: 1283, y: 655 },
			width: 20,
			height: 120,
			cover: 1,
			description: 'a sideboard of silver platters under domes'
		},

		// The fountain court
		{
			id: 'unicorns-horn-fountain',
			center: { x: 700, y: 255 },
			radius: 60,
			cover: 3,
			description: 'a fountain with a marble unicorn rearing in the middle, water running from the tip of its horn',
			actions: [{ id: 'coin', label: 'Toss in a coin', result: 'tosses a copper in; it lands among a carpet of gold and silver, which a servant rakes out every morning' }]
		},
		{ id: 'unicorns-horn-planter-1', center: { x: 300, y: 200 }, radius: 22, cover: 2, description: 'an orange tree in a glazed pot' },
		{ id: 'unicorns-horn-planter-2', center: { x: 300, y: 320 }, radius: 22, cover: 2, description: 'an orange tree in a glazed pot' },
		{ id: 'unicorns-horn-planter-3', center: { x: 1100, y: 200 }, radius: 22, cover: 2, description: 'a lemon tree in a glazed pot' },
		{ id: 'unicorns-horn-planter-4', center: { x: 1100, y: 320 }, radius: 22, cover: 2, description: 'a lemon tree in a glazed pot' },
		{ id: 'unicorns-horn-bench-1', center: { x: 520, y: 140 }, width: 110, height: 26, cover: 1, description: 'a marble bench' },
		{ id: 'unicorns-horn-bench-2', center: { x: 880, y: 140 }, width: 110, height: 26, cover: 1, description: 'a marble bench' }
	]
};
