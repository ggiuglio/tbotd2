import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Spouting Fish, a tavern of the Southern Ward by the South Gate: the common room, the bar along its west wall
// and the stone fish spouting into its basin in the middle, the front door south (back to the street), and behind
// their own wall east the kitchen (north) and a snug (south)

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 100, width: 600, height: 600, floor: 'tiles' },
	{ x: 740, y: 100, width: 260, height: 280, floor: 'flagstones' },
	{ x: 740, y: 420, width: 260, height: 280, floor: 'boards' },
	{ x: 700, y: 180, width: 40, height: 70, floor: 'tiles' },
	{ x: 700, y: 540, width: 40, height: 70, floor: 'tiles' }
];
export const outside = 'cobbles';

const table = (id: string, x: number, y: number, description: string) => ({
	id: `spouting-fish-table-${id}`,
	center: { x, y },
	radius: 28,
	cover: 2 as const,
	description
});

export const map: GameMap = {
	width: 1100,
	height: 800,
	walls: [
		// The common room
		wall(100, 100, 700, 100, 'a wall hung with nets, floats and a sawfish\'s snout'),
		wall(100, 100, 100, 700, 'a wall of blue-painted boards behind the bar'),
		wall(100, 700, 360, 700, 'the street front, round windows like portholes'),
		wall(440, 700, 700, 700, 'the street front, round windows like portholes'),
		wall(700, 100, 700, 180, 'a blue-painted wall'),
		wall(700, 250, 700, 540, 'a blue-painted wall with a painting of a ship in a storm'),
		wall(700, 610, 700, 700, 'a blue-painted wall'),

		wall(700, 180, 740, 180, 'the jamb of a doorway'),
		wall(700, 250, 740, 250, 'the jamb of a doorway'),
		wall(700, 540, 740, 540, 'the jamb of a doorway'),
		wall(700, 610, 740, 610, 'the jamb of a doorway'),

		// The kitchen
		wall(740, 100, 1000, 100, 'a sooty wall, strings of dried fish hanging from it'),
		wall(1000, 100, 1000, 380, 'a sooty wall'),
		wall(740, 380, 1000, 380, 'a sooty wall'),
		wall(740, 100, 740, 180, 'a sooty wall'),
		wall(740, 250, 740, 380, 'a sooty wall'),

		// The snug
		wall(740, 420, 1000, 420, 'a panelled wall, a ship\'s wheel nailed to it'),
		wall(1000, 420, 1000, 700, 'a panelled wall'),
		wall(740, 700, 1000, 700, 'a shuttered window'),
		wall(740, 420, 740, 540, 'a panelled wall'),
		wall(740, 610, 740, 700, 'a panelled wall')
	],
	doors: [
		{
			id: 'spouting-fish-exit',
			from: { x: 360, y: 700 },
			to: { x: 440, y: 700 },
			description: 'the front door of the Spouting Fish, a wooden fish hanging over it, out to the street',
			state: 'closed',
			leadsTo: streetOf('spouting-fish')
		},
		{
			id: 'spouting-fish-kitchen-door',
			from: { x: 740, y: 180 },
			to: { x: 740, y: 250 },
			description: 'the kitchen door, standing open for the heat',
			state: 'open'
		},
		{
			id: 'spouting-fish-snug-door',
			from: { x: 740, y: 540 },
			to: { x: 740, y: 610 },
			description: 'a low door into the snug',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/spouting-fish.svg', area: { x: 0, y: 0, width: 1100, height: 800 } }],
	objects: [
		// The common room
		{
			id: 'spouting-fish-fountain',
			center: { x: 400, y: 330 },
			radius: 40,
			cover: 3,
			description: 'a round stone basin, a carved fish rearing in the middle of it and spouting water from its mouth',
			actions: [
				{ id: 'coin', label: 'Toss a coin for luck', result: 'tosses a coin into the basin: it sinks among the others with a wink of gold' }
			],
			secret: { dc: 12, description: 'a few coins on the bottom of the basin that nobody has fished out yet', items: [gold(3)] }
		},
		{
			id: 'spouting-fish-bar',
			center: { x: 180, y: 300 },
			width: 40,
			height: 240,
			cover: 3,
			description: 'a bar of salvaged ship\'s timbers, a brass rail along it',
			actions: [{ id: 'drink', label: 'Order a pint', result: 'drinks a pint of salty brown ale, said to be brewed with seawater' }]
		},
		{ id: 'spouting-fish-keg-1', center: { x: 130, y: 130 }, radius: 16, cover: 2, description: 'a keg of brown ale' },
		{ id: 'spouting-fish-keg-2', center: { x: 130, y: 670 }, radius: 16, cover: 2, description: 'a keg of cider' },
		table('1', 550, 200, 'a round table made from a barrel lid'),
		table('2', 550, 450, 'a round table, a game of cards abandoned on it'),
		table('3', 280, 560, 'a round table with a lamp in a fish-shaped holder'),
		table('4', 580, 610, 'a round table, sticky with cider'),

		// The kitchen
		{
			id: 'spouting-fish-hearth',
			center: { x: 870, y: 118 },
			width: 120,
			height: 36,
			cover: 3,
			description: 'a hearth with a kettle of fish stew on the hook'
		},
		{
			id: 'spouting-fish-worktable',
			center: { x: 870, y: 290 },
			width: 120,
			height: 50,
			cover: 2,
			description: 'a table for gutting fish, the knives in a row'
		},
		{ id: 'spouting-fish-barrel', center: { x: 970, y: 140 }, radius: 16, cover: 2, description: 'a barrel of salted herring' },

		// The snug
		{
			id: 'spouting-fish-snug-table',
			center: { x: 870, y: 540 },
			radius: 28,
			cover: 2,
			description: 'a small table in the snug, a pipe left smoking on it'
		},
		{
			id: 'spouting-fish-sea-chest',
			center: { x: 960, y: 670 },
			width: 50,
			height: 36,
			cover: 2,
			description: 'an old sea chest, a sailor\'s name burned into the lid',
			openable: true,
			contents: [
				{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 1, weight: 10 },
				{ id: 'scrimshaw', name: 'Scrimshaw Whale Tooth', type: 'miscellanea', quantity: 1, weight: 0.5, price: 10 }
			]
		}
	]
};
