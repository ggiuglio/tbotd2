import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Felhaur's Fine Fish, a fishmonger of the Dock Ward: the shop with its counter and the front door south, to the
// street, and east, through the thick wall, the gutting room with the ice chest Felhaur keeps locked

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
		width: 440,
		height: 500,
		floor: 'flagstones',
		walls: 'a whitewashed wall, nets and dried starfish hung on it',
		gaps: [
			['south', 270, 350],
			['east', 300, 370]
		]
	},
	{ x: 540, y: 300, width: 40, height: 70, floor: 'flagstones', doorway: 'east-west' },
	{ x: 580, y: 100, width: 220, height: 500, floor: 'flagstones', walls: 'a wet stone wall, glittering with fish scales', gaps: [['west', 300, 370]] }
];

export const map: GameMap = {
	width: 900,
	height: 700,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'felhaurs-fine-fish-exit',
			from: { x: 270, y: 600 },
			to: { x: 350, y: 600 },
			description: 'the front door of Felhaur\'s Fine Fish, a wooden fish swinging over it',
			state: 'closed',
			leadsTo: streetOf('felhaurs-fine-fish')
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/felhaurs-fine-fish.svg', area: { x: 0, y: 0, width: 900, height: 700 } }],
	objects: [
		// The shop
		{
			id: 'felhaurs-fine-fish-counter',
			center: { x: 320, y: 220 },
			width: 260,
			height: 50,
			cover: 2,
			description: 'a counter of slate laid with the day\'s catch on wet weed: cod, eels, crabs and a sad-eyed octopus'
		},
		{ id: 'felhaurs-fine-fish-barrel-1', center: { x: 140, y: 360 }, radius: 18, cover: 2, description: 'a barrel of herring in brine' },
		{ id: 'felhaurs-fine-fish-barrel-2', center: { x: 140, y: 420 }, radius: 18, cover: 2, description: 'a barrel of live crabs, clicking' },
		{
			id: 'felhaurs-fine-fish-barrel-3',
			center: { x: 140, y: 480 },
			radius: 18,
			cover: 2,
			description: 'a barrel of salt cod',
			secret: { dc: 15, description: 'a gold coin swallowed by a cod, glinting in the salt', items: [gold(1)] }
		},
		{
			id: 'felhaurs-fine-fish-smoking-rack',
			center: { x: 470, y: 480 },
			width: 30,
			height: 120,
			cover: 1,
			description: 'a rack of smoked mackerel and kippers, golden-brown'
		},

		// The gutting room
		{ id: 'felhaurs-fine-fish-gutting-table', center: { x: 690, y: 200 }, width: 60, height: 120, cover: 1, description: 'a gutting table, slick, a row of knives along its edge' },
		// Its key is Felhaur's: what he took out of the shark
		{
			id: 'felhaurs-fine-fish-ice-chest',
			center: { x: 690, y: 480 },
			width: 80,
			height: 50,
			cover: 2,
			description: 'a big ice chest lined with lead, cold to the touch, and padlocked twice',
			openable: true,
			locked: true,
			contents: [
				{ id: 'whispering-pearl', name: 'Whispering Black Pearl', type: 'miscellanea', quantity: 1, weight: 0.1, price: 120 },
				{ id: 'lobster', name: 'Lobster', type: 'miscellanea', quantity: 3, weight: 2, price: 2 }
			]
		},
		{ id: 'felhaurs-fine-fish-tub', center: { x: 620, y: 560 }, radius: 22, cover: 2, description: 'a tub of fish heads and guts, buzzing with flies' }
	]
};
