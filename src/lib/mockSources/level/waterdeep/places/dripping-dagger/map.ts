import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Inn of the Dripping Dagger, in the Trades Ward: a common room with the front door south onto the street,
// the kitchen and a guest room east of it, each behind its own wall (see docs/level-design.md)

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 100, width: 600, height: 500, floor: 'boards' },
	{ x: 700, y: 160, width: 40, height: 70, floor: 'boards' },
	{ x: 700, y: 450, width: 40, height: 70, floor: 'boards' },
	{ x: 740, y: 100, width: 260, height: 230, floor: 'flagstones' },
	{ x: 740, y: 370, width: 260, height: 230, floor: 'boards' }
];

export const map: GameMap = {
	width: 1100,
	height: 700,
	walls: [
		// The common room
		wall(100, 100, 700, 100, 'smoke-darkened beams over a plastered wall'),
		wall(100, 100, 100, 600, 'a plastered wall hung with old, notched daggers'),
		wall(100, 600, 340, 600, 'a leaded window onto the street, the glass thick and greenish'),
		wall(420, 600, 700, 600, 'a leaded window onto the street, the noise of carts beyond it'),
		wall(700, 100, 700, 160, 'a timber wall'),
		wall(700, 230, 700, 450, 'a timber wall with a chalked slate of prices'),
		wall(700, 520, 700, 600, 'a timber wall'),
		// The short passages east, through the thickness of the walls
		wall(700, 160, 740, 160, 'the jamb of the kitchen door, greasy with handprints'),
		wall(700, 230, 740, 230, 'the jamb of the kitchen door'),
		wall(700, 450, 740, 450, 'the jamb of a narrow door'),
		wall(700, 520, 740, 520, 'the jamb of a narrow door'),

		// The kitchen
		wall(740, 100, 1000, 100, 'a wall of soot-black stone, pans hanging from hooks'),
		wall(1000, 100, 1000, 330, 'a stone wall sweating with heat'),
		wall(740, 330, 1000, 330, 'a stone wall with a row of drying herbs'),
		wall(740, 100, 740, 160, 'a stone wall'),
		wall(740, 230, 740, 330, 'a stone wall'),

		// The guest room
		wall(740, 370, 1000, 370, 'a whitewashed wall'),
		wall(1000, 370, 1000, 600, 'a whitewashed wall, a small shuttered window in it'),
		wall(740, 600, 1000, 600, 'a whitewashed wall'),
		wall(740, 370, 740, 450, 'a whitewashed wall'),
		wall(740, 520, 740, 600, 'a whitewashed wall')
	],
	doors: [
		{
			id: 'dripping-dagger-exit',
			from: { x: 340, y: 600 },
			to: { x: 420, y: 600 },
			description: 'the front door of the inn, a painted dagger dripping red over it',
			state: 'closed',
			leadsTo: streetOf('dripping-dagger')
		},
		{
			id: 'dripping-dagger-kitchen-door',
			from: { x: 700, y: 160 },
			to: { x: 700, y: 230 },
			description: 'a swinging kitchen door',
			state: 'open'
		},
		{
			id: 'dripping-dagger-room-door',
			from: { x: 700, y: 450 },
			to: { x: 700, y: 520 },
			description: 'the door of the guest room, a brass number 1 nailed on it',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/dripping-dagger.svg', area: { x: 0, y: 0, width: 1100, height: 700 } }],
	objects: [
		// The common room
		{
			id: 'dripping-dagger-bar',
			center: { x: 460, y: 190 },
			width: 260,
			height: 50,
			cover: 2,
			description: 'a long bar of dark oak, ringed by a thousand tankards'
		},
		{
			id: 'dripping-dagger-shelf',
			center: { x: 460, y: 111 },
			width: 200,
			height: 20,
			cover: 0,
			description: 'shelves of bottles behind the bar, most of them cheap and a few of them dusty and dear'
		},
		{
			id: 'dripping-dagger-sign',
			center: { x: 650, y: 116 },
			radius: 12,
			cover: 0,
			description: 'a real dagger nailed to the wall, red wax dripping from its blade',
			actions: [
				{
					id: 'look',
					label: 'Look at the dagger',
					result: 'sees that the wax is fed by a candle hidden in the hilt: a joke as old as the inn, the regulars say'
				}
			]
		},
		{
			id: 'dripping-dagger-hearth',
			center: { x: 115, y: 330 },
			width: 30,
			height: 120,
			cover: 1,
			description: 'a broad hearth, a kettle hanging over the coals'
		},
		{
			id: 'dripping-dagger-table-1',
			center: { x: 240, y: 200 },
			radius: 30,
			cover: 1,
			description: 'a round table scarred with knife marks'
		},
		{
			id: 'dripping-dagger-table-2',
			center: { x: 260, y: 450 },
			radius: 30,
			cover: 1,
			description: 'a round table with a game of dice abandoned on it',
			secret: { dc: 13, description: 'a coin slipped between two boards of the top', items: [gold(3)] }
		},
		{
			id: 'dripping-dagger-table-3',
			center: { x: 470, y: 340 },
			radius: 35,
			cover: 1,
			description: 'a big round table, the wood polished by elbows'
		},
		{
			id: 'dripping-dagger-long-table',
			center: { x: 570, y: 480 },
			width: 140,
			height: 50,
			cover: 1,
			description: 'a long trestle table for the carters, crumbs everywhere'
		},

		// The kitchen
		{
			id: 'dripping-dagger-stove',
			center: { x: 965, y: 170 },
			width: 50,
			height: 100,
			cover: 2,
			description: 'an iron stove, a pot of mutton stew bubbling on it',
			actions: [{ id: 'taste', label: 'Taste the stew', result: 'burns their tongue: mutton, barley and far too much pepper' }]
		},
		{
			id: 'dripping-dagger-worktable',
			center: { x: 840, y: 220 },
			width: 100,
			height: 50,
			cover: 1,
			description: 'a floury worktable with a cleaver stuck in it'
		},
		{
			id: 'dripping-dagger-larder-chest',
			center: { x: 800, y: 305 },
			width: 60,
			height: 30,
			cover: 1,
			description: 'a larder chest, smelling of cheese',
			openable: true,
			contents: [
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 3, weight: 2 },
				{ id: 'cheese', name: 'Wheel of Cheese', type: 'miscellanea', quantity: 1, weight: 4 }
			]
		},
		{
			id: 'dripping-dagger-barrel',
			center: { x: 970, y: 300 },
			radius: 18,
			cover: 2,
			description: 'a water barrel with a dipper hung on its rim'
		},

		// The guest room
		{
			id: 'dripping-dagger-bed',
			center: { x: 940, y: 450 },
			width: 70,
			height: 110,
			cover: 1,
			description: 'a bed with a patched quilt, neatly made'
		},
		{
			id: 'dripping-dagger-chest',
			center: { x: 870, y: 578 },
			width: 60,
			height: 30,
			cover: 1,
			description: "a traveller's chest at the foot of the wall, left unlocked",
			openable: true,
			contents: [
				{ id: 'cloak', name: 'Travelling Cloak', type: 'miscellanea', quantity: 1, weight: 4 },
				{ id: 'candle', name: 'Candle', type: 'miscellanea', quantity: 3, weight: 0.2 }
			],
			secret: { dc: 14, description: 'a false bottom, and a purse under it', items: [gold(12)] }
		},
		{
			id: 'dripping-dagger-washstand',
			center: { x: 785, y: 400 },
			radius: 15,
			cover: 0,
			description: 'a washstand with a chipped basin'
		}
	]
};
