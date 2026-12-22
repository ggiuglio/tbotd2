import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Bloody Fist, the roughest tavern by the harbour: the taproom with the front door south, to the street,
// and east, through the thick wall, the pit room where dockers box bare-knuckled for coin and the crowd bets on them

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
		height: 700,
		floor: 'boards',
		walls: 'a wall of black planks, splashed with old stains nobody scrubs off',
		gaps: [
			['south', 300, 380],
			['east', 400, 470]
		]
	},
	{ x: 800, y: 400, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{
		x: 840,
		y: 100,
		width: 360,
		height: 700,
		floor: 'flagstones',
		walls: 'a stone wall chalked with the names and tallies of fighters',
		gaps: [['west', 400, 470]]
	}
];

export const map: GameMap = {
	width: 1300,
	height: 900,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'bloody-fist-exit',
			from: { x: 300, y: 800 },
			to: { x: 380, y: 800 },
			description: 'the front door of the Bloody Fist, a red fist daubed on it',
			state: 'closed',
			leadsTo: streetOf('bloody-fist')
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/bloody-fist.svg', area: { x: 0, y: 0, width: 1300, height: 900 } }],
	objects: [
		// The taproom
		{
			id: 'bloody-fist-bar',
			center: { x: 450, y: 170 },
			width: 300,
			height: 40,
			cover: 2,
			description: 'a bar of heavy oak, dented by heads and fists'
		},
		{ id: 'bloody-fist-barrel-1', center: { x: 710, y: 140 }, radius: 18, cover: 2, description: 'a barrel of Fist Stout, black and bitter' },
		{ id: 'bloody-fist-barrel-2', center: { x: 755, y: 140 }, radius: 18, cover: 2, description: 'an empty barrel, a fighter\'s tooth on its lid' },
		{
			id: 'bloody-fist-gauntlet-rack',
			center: { x: 125, y: 600 },
			width: 30,
			height: 120,
			cover: 2,
			description: 'a rack of old fighting gloves and wraps, each with a name burned in the leather',
			secret: {
				dc: 13,
				description: 'a pair of studded gloves at the back, better made than the rest',
				items: [
					{
						id: 'studded-gloves',
						name: 'Studded Gloves',
						type: 'weapon',
						kind: 'Cestus',
						quantity: 1,
						weight: 1,
						damage: { count: 1, sides: 4 },
						damageBonus: 1,
						strike: 'smash'
					}
				]
			}
		},
		{ id: 'bloody-fist-table-1', center: { x: 220, y: 350 }, radius: 30, cover: 1, description: 'a round table, a broken tooth in a puddle of ale' },
		{ id: 'bloody-fist-table-2', center: { x: 420, y: 330 }, radius: 30, cover: 1, description: 'a round table with its legs bound in iron' },
		{ id: 'bloody-fist-table-3', center: { x: 620, y: 330 }, radius: 30, cover: 1, description: 'a round table, a betting slip pinned to it with a fork' },
		{ id: 'bloody-fist-table-4', center: { x: 250, y: 560 }, radius: 30, cover: 1, description: 'a round table, newly mended with planks of another colour' },
		{
			id: 'bloody-fist-table-5',
			center: { x: 500, y: 560 },
			radius: 30,
			cover: 1,
			description: 'a round table, sticky with spilled stout',
			secret: { dc: 12, description: 'a coin purse dropped by somebody in a hurry', items: [gold(3)] }
		},
		{ id: 'bloody-fist-table-6', center: { x: 680, y: 620 }, radius: 30, cover: 1, description: 'a round table, three chairs and no fourth' },

		// The pit room: a ring of four posts and ropes, benches north and south
		{ id: 'bloody-fist-ring-post-1', center: { x: 920, y: 330 }, radius: 8, cover: 1, description: 'a post of the ring, a rope tied to it' },
		{ id: 'bloody-fist-ring-post-2', center: { x: 1120, y: 330 }, radius: 8, cover: 1, description: 'a post of the ring, a rope tied to it' },
		{ id: 'bloody-fist-ring-post-3', center: { x: 920, y: 570 }, radius: 8, cover: 1, description: 'a post of the ring, its rope frayed' },
		{ id: 'bloody-fist-ring-post-4', center: { x: 1120, y: 570 }, radius: 8, cover: 1, description: 'a post of the ring, a bucket of sand beside it' },
		{ id: 'bloody-fist-bench-north', center: { x: 1020, y: 160 }, width: 200, height: 30, cover: 1, description: 'a long bench for the crowd, scratched with bets' },
		{ id: 'bloody-fist-bench-south', center: { x: 1020, y: 740 }, width: 200, height: 30, cover: 1, description: 'a long bench, someone asleep under it earlier' },
		{
			id: 'bloody-fist-odds-board',
			center: { x: 1185, y: 450 },
			width: 20,
			height: 120,
			cover: 1,
			description: 'a board of slate with the odds chalked up',
			actions: [
				{
					id: 'read',
					label: 'Read the odds',
					result: 'reads: "BRUSK v. ANY COMER, 3 TO 1. Bets with Nalla only."'
				}
			]
		}
	]
};
