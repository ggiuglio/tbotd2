import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Shippers' Hall, the hall of the guild of shippers, who move every cargo in and out of the Great Harbor:
// the hall of the clerks with the front door south, to the street; east, each through the thick wall,
// the counting room and the bonded store, where cargoes wait for their papers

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
		width: 700,
		height: 800,
		floor: 'tiles',
		walls: 'a wall of dressed stone, painted with a map of the Sea of Swords and the trade routes in gold',
		gaps: [
			['south', 400, 480],
			['east', 250, 320],
			['east', 650, 720]
		]
	},
	{ x: 800, y: 250, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 840, y: 100, width: 360, height: 360, floor: 'boards', walls: 'a panelled wall lined with ledgers', gaps: [['west', 250, 320]] },
	{ x: 800, y: 650, width: 40, height: 70, floor: 'flagstones', doorway: 'east-west' },
	{
		x: 840,
		y: 500,
		width: 360,
		height: 400,
		floor: 'flagstones',
		walls: 'a bare stone wall stencilled BONDED. NO ENTRY WITHOUT PAPERS',
		gaps: [['west', 650, 720]]
	}
];

export const map: GameMap = {
	width: 1300,
	height: 1000,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'shippers-hall-exit',
			from: { x: 400, y: 900 },
			to: { x: 480, y: 900 },
			description: 'the bronze-bound doors of Shippers\' Hall, a ship and a pair of scales above them',
			state: 'closed',
			leadsTo: streetOf('shippers-hall')
		},
		{
			id: 'shippers-hall-counting-door',
			from: { x: 800, y: 250 },
			to: { x: 800, y: 320 },
			description: 'a door with a grille in it, COUNTING ROOM on a brass plate',
			state: 'open'
		},
		{
			id: 'shippers-hall-store-door',
			from: { x: 800, y: 650 },
			to: { x: 800, y: 720 },
			description: 'a heavy door with three bolts, all drawn back',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/shippers-hall.svg', area: { x: 0, y: 0, width: 1300, height: 1000 } }],
	objects: [
		// The hall
		{
			id: 'shippers-hall-counter',
			center: { x: 450, y: 250 },
			width: 300,
			height: 40,
			cover: 2,
			description: 'a long counter of polished walnut with a brass rail, stacks of manifests on it'
		},
		{
			id: 'shippers-hall-posting-board',
			center: { x: 125, y: 500 },
			width: 20,
			height: 160,
			cover: 1,
			description: 'a board of ships due in and out, chalked up and rubbed out every day',
			actions: [
				{
					id: 'read',
					label: 'Read the board',
					result:
						'reads: "SEA WOLF, from Luskan, wool. DANCING DOLPHIN, from Calimport, spice, IN BOND. NIGHT HERON, no port given, EMPTY." Someone has underlined EMPTY twice'
				}
			]
		},
		{ id: 'shippers-hall-bench-1', center: { x: 300, y: 650 }, width: 160, height: 30, cover: 1, description: 'a bench for captains waiting on their papers' },
		{ id: 'shippers-hall-bench-2', center: { x: 600, y: 650 }, width: 160, height: 30, cover: 1, description: 'a bench, a forgotten tricorn hat on it' },

		// The counting room
		{
			id: 'shippers-hall-desk',
			center: { x: 1020, y: 250 },
			width: 120,
			height: 60,
			cover: 2,
			description: 'a broad desk heaped with ledgers and an abacus',
			secret: {
				dc: 14,
				description: 'a second ledger in a drawer with a false back: cargoes in and out of the bonded store, none of them on the board',
				items: [{ id: 'secret-ledger', name: 'Secret Ledger', type: 'miscellanea', quantity: 1, weight: 1 }]
			}
		},
		// Its key is the factor's
		{
			id: 'shippers-hall-strongbox',
			center: { x: 1170, y: 130 },
			width: 36,
			height: 28,
			cover: 2,
			description: 'an iron strongbox with the seal of the guild',
			openable: true,
			locked: true,
			contents: [gold(55), { id: 'harbour-pass', name: 'Harbour Pass', type: 'miscellanea', quantity: 2, weight: 0 }]
		},
		{ id: 'shippers-hall-scales', center: { x: 880, y: 420 }, radius: 18, cover: 1, description: 'a pair of brass scales on a stand, for weighing coin and cargo' },

		// The bonded store
		{ id: 'shippers-hall-crate-1', center: { x: 900, y: 560 }, width: 40, height: 40, cover: 2, description: 'a crate stamped WOOL, LUSKAN' },
		{ id: 'shippers-hall-crate-2', center: { x: 960, y: 560 }, width: 40, height: 40, cover: 2, description: 'a crate stamped WOOL, LUSKAN' },
		{ id: 'shippers-hall-crate-3', center: { x: 1140, y: 560 }, width: 40, height: 40, cover: 2, description: 'a crate stamped SPICE, CALIMPORT, IN BOND' },
		{
			id: 'shippers-hall-crate-4',
			center: { x: 1140, y: 620 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate stamped SPICE, CALIMPORT, IN BOND, its lid loose',
			openable: true,
			contents: [{ id: 'saffron', name: 'Pouch of Saffron', type: 'miscellanea', quantity: 2, weight: 0.1, price: 15 }]
		},
		{ id: 'shippers-hall-bale', center: { x: 1060, y: 700 }, width: 60, height: 40, cover: 2, description: 'a bale of sailcloth' },
		{ id: 'shippers-hall-crate-5', center: { x: 900, y: 840 }, width: 40, height: 40, cover: 2, description: 'a crate of lamp oil, marked FRAGILE' },
		{ id: 'shippers-hall-crate-6', center: { x: 960, y: 840 }, width: 40, height: 40, cover: 2, description: 'a crate of lamp oil' },
		{
			id: 'shippers-hall-barrel',
			center: { x: 1110, y: 820 },
			radius: 20,
			cover: 2,
			description: 'a barrel stamped EMPTY, NIGHT HERON, that hums faintly',
			openable: true,
			contents: [{ id: 'glowing-shard', name: 'Humming Crystal Shard', type: 'miscellanea', quantity: 3, weight: 0.5, price: 20 }]
		}
	]
};
