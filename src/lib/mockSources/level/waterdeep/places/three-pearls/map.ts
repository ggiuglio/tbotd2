import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Three Pearls, a nightclub by the harbour where the nobles come down to slum it: the club with its stage
// and bar, the front door south, to the street; east, each through the thick wall, the lounge of the owner
// and her guests, and the dressing room of the singers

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
		width: 720,
		height: 800,
		floor: 'tiles',
		walls: 'a wall hung with sea-green silk, glass lamps shaped like shells glowing on it',
		gaps: [
			['south', 420, 500],
			['east', 250, 320],
			['east', 680, 750]
		]
	},
	{ x: 820, y: 250, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 860, y: 100, width: 240, height: 400, floor: 'boards', walls: 'a wall of dark velvet, a painting of three pearls in a gilt frame', gaps: [['west', 250, 320]] },
	{ x: 820, y: 680, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 860, y: 540, width: 240, height: 360, floor: 'boards', walls: 'a plain wall pinned with playbills and feathers', gaps: [['west', 680, 750]] }
];

export const map: GameMap = {
	width: 1200,
	height: 1000,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'three-pearls-exit',
			from: { x: 420, y: 900 },
			to: { x: 500, y: 900 },
			description: 'the lacquered front door of the Three Pearls, three pearls of white glass set in it',
			state: 'closed',
			leadsTo: streetOf('three-pearls')
		},
		{
			id: 'three-pearls-lounge-door',
			from: { x: 820, y: 250 },
			to: { x: 820, y: 320 },
			description: 'a door padded with green velvet, a silk rope across it',
			state: 'open'
		},
		{
			id: 'three-pearls-dressing-door',
			from: { x: 820, y: 680 },
			to: { x: 820, y: 750 },
			description: 'a plain door with a star painted on it',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/three-pearls.svg', area: { x: 0, y: 0, width: 1200, height: 1000 } }],
	objects: [
		// The club
		{
			id: 'three-pearls-stage',
			center: { x: 460, y: 180 },
			width: 300,
			height: 100,
			cover: 1,
			description: 'a stage behind three huge pearly shells, opened like clams, each big enough for a singer',
			actions: [
				{
					id: 'sing',
					label: 'Sing on the stage',
					result: 'steps into a shell and sings: the room falls quiet, then claps, mostly out of politeness'
				}
			]
		},
		{ id: 'three-pearls-bar', center: { x: 180, y: 560 }, width: 40, height: 260, cover: 2, description: 'a bar of black marble, glasses of every colour lined along it' },
		{ id: 'three-pearls-table-1', center: { x: 380, y: 400 }, radius: 28, cover: 1, description: 'a little round table with a candle in a shell' },
		{ id: 'three-pearls-table-2', center: { x: 560, y: 400 }, radius: 28, cover: 1, description: 'a little round table, a fan of peacock feathers left on it' },
		{ id: 'three-pearls-table-3', center: { x: 720, y: 450 }, radius: 28, cover: 1, description: 'a little round table with two glasses of green wine' },
		{
			id: 'three-pearls-table-4',
			center: { x: 380, y: 620 },
			radius: 28,
			cover: 1,
			description: 'a little round table, a mask of a noble\'s masquerade dropped under it',
			secret: { dc: 13, description: 'an earring lost under the table, a real pearl in it', items: [{ id: 'pearl-earring', name: 'Pearl Earring', type: 'miscellanea', quantity: 1, weight: 0, price: 15 }] }
		},
		{ id: 'three-pearls-table-5', center: { x: 600, y: 640 }, radius: 28, cover: 1, description: 'a little round table, very close to the next one' },

		// The lounge
		{ id: 'three-pearls-divan', center: { x: 980, y: 140 }, width: 160, height: 40, cover: 1, description: 'a long divan of green velvet, piled with cushions' },
		{ id: 'three-pearls-lounge-table', center: { x: 980, y: 250 }, radius: 24, cover: 1, description: 'a low table of mother-of-pearl, a hookah on it' },
		{
			id: 'three-pearls-cabinet',
			center: { x: 1080, y: 420 },
			width: 30,
			height: 60,
			cover: 2,
			description: 'a cabinet of the best wines',
			openable: true,
			contents: [
				{ id: 'elverquisst', name: 'Bottle of Elverquisst', type: 'miscellanea', quantity: 1, weight: 1.5, price: 40 },
				{ id: 'wine', name: 'Bottle of Tethyrian Red', type: 'miscellanea', quantity: 2, weight: 1.5, price: 6 }
			]
		},

		// The dressing room
		{ id: 'three-pearls-mirror-table', center: { x: 1070, y: 640 }, width: 40, height: 100, cover: 1, description: 'a dressing table under a mirror ringed with candles, pots of paint on it' },
		{
			id: 'three-pearls-wardrobe',
			center: { x: 980, y: 870 },
			width: 100,
			height: 30,
			cover: 2,
			description: 'a wardrobe stuffed with costumes, sequins spilling out',
			openable: true,
			contents: [
				{ id: 'costume', name: 'Mermaid Costume', type: 'miscellanea', quantity: 1, weight: 3, price: 10 },
				{ id: 'feather-boa', name: 'Feather Boa', type: 'miscellanea', quantity: 2, weight: 0.5, price: 2 },
				gold(5)
			]
		}
	]
};
