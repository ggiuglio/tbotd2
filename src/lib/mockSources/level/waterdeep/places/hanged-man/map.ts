import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Hanged Man, a gloomy tavern built round the post of an old gallows: the taproom with the front door south,
// to the street; east, each through the thick wall, the kitchen and the snug, where a fence does her business

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

type Side = 'north' | 'south' | 'west' | 'east';

// A room, walled all round but for its gaps ([side, from, to]), or a doorway through the 1.5 m between two rooms,
// walled only along its sides. The floor is what scripts/waterdeep/places/draw-dock.mjs draws in it
export type Room = Rect & {
	floor: 'boards' | 'flagstones' | 'cobbles' | 'tiles';
	walls?: string;
	gaps?: [Side, number, number][];
	doorway?: 'north-south' | 'east-west';
};

function roomWalls({ x, y, width, height, walls, gaps = [], doorway }: Room): Wall[] {
	const description = walls ?? 'the side of a doorway through the thick wall';
	const right = x + width;
	const bottom = y + height;
	const sides: [Side, number, number, (from: number, to: number) => Wall][] = [
		['north', x, right, (a, b) => wall(a, y, b, y, description)],
		['south', x, right, (a, b) => wall(a, bottom, b, bottom, description)],
		['west', y, bottom, (a, b) => wall(x, a, x, b, description)],
		['east', y, bottom, (a, b) => wall(right, a, right, b, description)]
	];
	const open: Side[] = doorway === 'north-south' ? ['north', 'south'] : doorway === 'east-west' ? ['west', 'east'] : [];
	return sides
		.filter(([side]) => !open.includes(side))
		.flatMap(([side, from, to, make]) => {
			const result: Wall[] = [];
			let at = from;
			for (const [, a, b] of gaps.filter((g) => g[0] === side).sort((g, h) => g[1] - h[1])) {
				if (a > at) result.push(make(at, a));
				at = b;
			}
			if (at < to) result.push(make(at, to));
			return result;
		});
}

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

export const rooms: Room[] = [
	{
		x: 100,
		y: 100,
		width: 620,
		height: 600,
		floor: 'boards',
		walls: 'a dark-panelled wall hung with nooses, manacles and old wanted posters',
		gaps: [
			['south', 380, 460],
			['east', 180, 250],
			['east', 520, 590]
		]
	},
	{ x: 720, y: 180, width: 40, height: 70, floor: 'flagstones', doorway: 'east-west' },
	{ x: 760, y: 100, width: 240, height: 260, floor: 'flagstones', walls: 'a whitewashed wall gone yellow with grease', gaps: [['west', 180, 250]] },
	{ x: 720, y: 520, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 760, y: 400, width: 240, height: 300, floor: 'boards', walls: 'a wall of dark panels, a single shuttered lamp on it', gaps: [['west', 520, 590]] }
];

export const map: GameMap = {
	width: 1100,
	height: 800,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'hanged-man-exit',
			from: { x: 380, y: 700 },
			to: { x: 460, y: 700 },
			description: 'the front door of the Hanged Man, a wooden figure dangling from a rope above it',
			state: 'closed',
			leadsTo: streetOf('hanged-man')
		},
		{
			id: 'hanged-man-snug-door',
			from: { x: 720, y: 520 },
			to: { x: 720, y: 590 },
			description: 'a door with a curtain behind it, a sign: SNUG. KNOCK.',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/hanged-man.svg', area: { x: 0, y: 0, width: 1100, height: 800 } }],
	objects: [
		// The taproom
		{
			id: 'hanged-man-bar',
			center: { x: 180, y: 300 },
			width: 40,
			height: 240,
			cover: 2,
			description: 'a narrow bar, a noose hanging over it for a lamp hook'
		},
		{
			id: 'hanged-man-gallows',
			center: { x: 450, y: 340 },
			radius: 14,
			cover: 2,
			description: 'the post of the old harbour gallows, black with age, the inn built round it',
			actions: [
				{
					id: 'read',
					label: 'Read the names carved on it',
					result: 'reads dozens of names cut into the wood, the last one fresh: "Jarvo the Knife, who swore he never did it"'
				}
			]
		},
		{ id: 'hanged-man-table-1', center: { x: 330, y: 200 }, radius: 30, cover: 1, description: 'a round table, a single candle burning on it' },
		{ id: 'hanged-man-table-2', center: { x: 560, y: 230 }, radius: 30, cover: 1, description: 'a round table carved with a little gallows' },
		{
			id: 'hanged-man-table-3',
			center: { x: 330, y: 500 },
			radius: 30,
			cover: 1,
			description: 'a round table with a deck of greasy cards',
			secret: { dc: 13, description: 'a marked card tucked under the table\'s rim, and a few coins with it', items: [gold(3)] }
		},
		{ id: 'hanged-man-table-4', center: { x: 560, y: 460 }, radius: 30, cover: 1, description: 'a round table, two mugs of cold tea' },

		// The kitchen
		{ id: 'hanged-man-stove', center: { x: 880, y: 125 }, width: 120, height: 40, cover: 3, description: 'a black stove, a cauldron of mutton broth on it' },
		{ id: 'hanged-man-worktable', center: { x: 850, y: 270 }, width: 80, height: 40, cover: 1, description: 'a chopping table, the knife still in it' },
		{
			id: 'hanged-man-cupboard',
			center: { x: 975, y: 280 },
			width: 30,
			height: 80,
			cover: 2,
			description: 'a pantry cupboard',
			openable: true,
			contents: [
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 3, weight: 2 },
				{ id: 'cheese', name: 'Wheel of Cheese', type: 'miscellanea', quantity: 1, weight: 3, price: 2 }
			]
		},

		// The snug
		{ id: 'hanged-man-snug-table', center: { x: 880, y: 520 }, radius: 30, cover: 1, description: 'a little table with a lamp and a pair of jeweller\'s scales' },
		{ id: 'hanged-man-settle', center: { x: 880, y: 665 }, width: 120, height: 30, cover: 1, description: 'a high-backed settle with a worn cushion' },
		// Its key is Saelra's
		{
			id: 'hanged-man-coffer',
			center: { x: 975, y: 440 },
			width: 30,
			height: 30,
			cover: 2,
			description: 'a small iron-bound coffer in the corner',
			openable: true,
			locked: true,
			contents: [
				gold(20),
				{ id: 'silver-candlestick', name: 'Silver Candlestick', type: 'miscellanea', quantity: 2, weight: 2, price: 10 },
				{ id: 'signet-ring', name: 'Noble\'s Signet Ring', type: 'ring', quantity: 1, weight: 0, price: 25 }
			]
		}
	]
};
