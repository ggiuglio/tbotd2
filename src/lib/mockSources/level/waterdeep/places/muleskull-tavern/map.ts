import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Muleskull Tavern, home of the Dungsweepers' Guild: the taproom with the front door south, to the street;
// north, through the thick wall, the guild's meeting room, east the shed where the dung carts are kept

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
		y: 300,
		width: 700,
		height: 500,
		floor: 'boards',
		walls: 'a wall of plain boards, brooms and shovels nailed up on it as trophies',
		gaps: [
			['south', 400, 480],
			['north', 200, 270],
			['east', 550, 620]
		]
	},
	{ x: 200, y: 260, width: 70, height: 40, floor: 'boards', doorway: 'north-south' },
	{ x: 100, y: 100, width: 500, height: 160, floor: 'boards', walls: 'a wall hung with the guild\'s banner, a golden broom on brown', gaps: [['south', 200, 270]] },
	{ x: 800, y: 550, width: 40, height: 70, floor: 'cobbles', doorway: 'east-west' },
	{ x: 840, y: 300, width: 260, height: 500, floor: 'cobbles', walls: 'a wall of rough stone, a wide shutter in it for the carts', gaps: [['west', 550, 620]] }
];

export const map: GameMap = {
	width: 1200,
	height: 900,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'muleskull-tavern-exit',
			from: { x: 400, y: 800 },
			to: { x: 480, y: 800 },
			description: 'the front door of Muleskull Tavern, a bleached mule skull nailed over it',
			state: 'closed',
			leadsTo: streetOf('muleskull-tavern')
		},
		{
			id: 'muleskull-tavern-guild-door',
			from: { x: 200, y: 300 },
			to: { x: 270, y: 300 },
			description: 'a door painted brown, GUILD MEMBERS chalked on it',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/muleskull-tavern.svg', area: { x: 0, y: 0, width: 1200, height: 900 } }],
	objects: [
		// The taproom
		{
			id: 'muleskull-tavern-bar',
			center: { x: 600, y: 385 },
			width: 220,
			height: 40,
			cover: 2,
			description: 'a bar of old cart planks, scrubbed cleaner than you would think'
		},
		{
			id: 'muleskull-tavern-trophy',
			center: { x: 420, y: 315 },
			width: 60,
			height: 30,
			cover: 2,
			description: 'the skull of a mule on a shield, a wreath of dried flowers round it',
			actions: [
				{
					id: 'read',
					label: 'Read the plaque',
					result: 'reads: "Old Bess. Pulled the first cart of the Guild. Kicked a Lord. Never sorry."'
				}
			]
		},
		{ id: 'muleskull-tavern-table-1', center: { x: 250, y: 460 }, radius: 30, cover: 1, description: 'a round table, a bunch of lavender in a cup to fight the smell' },
		{ id: 'muleskull-tavern-table-2', center: { x: 430, y: 520 }, radius: 30, cover: 1, description: 'a round table with a game of draughts on it' },
		{ id: 'muleskull-tavern-table-3', center: { x: 640, y: 560 }, radius: 30, cover: 1, description: 'a round table, muddy boot prints on the chairs' },
		{ id: 'muleskull-tavern-table-4', center: { x: 220, y: 680 }, radius: 30, cover: 1, description: 'a round table carved with brooms' },
		{ id: 'muleskull-tavern-barrel', center: { x: 760, y: 760 }, radius: 18, cover: 2, description: 'a barrel of Muleskull Brown, the house beer' },

		// The guild room
		{ id: 'muleskull-tavern-guild-table', center: { x: 380, y: 180 }, width: 220, height: 50, cover: 1, description: 'the long table of the guild council, a gavel at its head' },
		{
			id: 'muleskull-tavern-ledger-stand',
			center: { x: 140, y: 140 },
			radius: 12,
			cover: 1,
			description: 'a lectern with the guild\'s ledger chained to it',
			actions: [
				{
					id: 'read',
					label: 'Read the ledger',
					result:
						'reads the streets swept this tenday, ward by ward, and a note in the margin: "Dock Ward, south lanes: barrels of something left out at night. NOT OURS. Tell the Watch?"'
				}
			]
		},
		// Its key is the guildmaster's
		{
			id: 'muleskull-tavern-dues-chest',
			center: { x: 560, y: 140 },
			width: 40,
			height: 30,
			cover: 2,
			description: 'the guild\'s dues chest, painted brown, a golden broom on the lid',
			openable: true,
			locked: true,
			contents: [gold(35), { id: 'guild-charter', name: 'Dungsweepers\' Guild Charter', type: 'miscellanea', quantity: 1, weight: 0.5 }]
		},

		// The cart shed
		{ id: 'muleskull-tavern-dung-cart', center: { x: 970, y: 450 }, width: 70, height: 130, cover: 3, description: 'a dung cart, empty and hosed down, still reeking' },
		{
			id: 'muleskull-tavern-shovel-rack',
			center: { x: 1080, y: 700 },
			width: 20,
			height: 80,
			cover: 1,
			description: 'a rack of shovels and stiff brooms',
			secret: { dc: 14, description: 'a lost ring caught in the bristles of a broom', items: [{ id: 'copper-ring', name: 'Copper Ring', type: 'ring', quantity: 1, weight: 0, price: 2 }] }
		},
		{ id: 'muleskull-tavern-water-barrel', center: { x: 880, y: 760 }, radius: 18, cover: 2, description: 'a barrel of water for washing down the carts' }
	]
};
