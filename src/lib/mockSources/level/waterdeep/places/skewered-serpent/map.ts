import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Skewered Serpent, a sailors' tavern of the Dock Ward named for the sea serpent's skull on its wall:
// the taproom with the front door south, to the street, and east, through the thick wall, the back room where
// the dice are thrown for more than the house would like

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
		height: 500,
		floor: 'boards',
		walls: 'a wall of salt-grey planks hung with harpoons, oars and a rusted anchor',
		gaps: [
			['south', 360, 440],
			['east', 200, 270]
		]
	},
	{ x: 800, y: 200, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 840, y: 100, width: 260, height: 300, floor: 'boards', walls: 'a windowless wall, its planks scored with tally marks', gaps: [['west', 200, 270]] }
];

export const map: GameMap = {
	width: 1200,
	height: 700,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'skewered-serpent-exit',
			from: { x: 360, y: 600 },
			to: { x: 440, y: 600 },
			description: 'the front door of the Skewered Serpent, a painted serpent run through by a spear above it',
			state: 'closed',
			leadsTo: streetOf('skewered-serpent')
		},
		{
			id: 'skewered-serpent-back-door',
			from: { x: 800, y: 200 },
			to: { x: 800, y: 270 },
			description: 'a low door to the back room, a peephole cut in it',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/skewered-serpent.svg', area: { x: 0, y: 0, width: 1200, height: 700 } }],
	objects: [
		// The taproom
		{
			id: 'skewered-serpent-trophy',
			center: { x: 400, y: 115 },
			width: 160,
			height: 30,
			cover: 3,
			description: 'the skull of a sea serpent, longer than a man, a whaling harpoon driven clean through it',
			actions: [
				{
					id: 'touch',
					label: 'Touch the harpoon for luck',
					result: 'touches the harpoon like every sailor who comes in: the iron is worn bright by a thousand hands'
				}
			]
		},
		{
			id: 'skewered-serpent-bar',
			center: { x: 720, y: 420 },
			width: 40,
			height: 220,
			cover: 2,
			description: 'a bar made of an upturned longboat, its keel polished by elbows'
		},
		{ id: 'skewered-serpent-hearth', center: { x: 115, y: 300 }, width: 30, height: 100, cover: 4, description: 'a smoky hearth, a pot of eel stew over it' },
		{ id: 'skewered-serpent-table-1', center: { x: 270, y: 200 }, radius: 30, cover: 1, description: 'a round table with a game of knucklebones left half played' },
		{ id: 'skewered-serpent-table-2', center: { x: 460, y: 220 }, radius: 30, cover: 1, description: 'a round table made from a cable drum' },
		{
			id: 'skewered-serpent-table-3',
			center: { x: 300, y: 430 },
			radius: 30,
			cover: 1,
			description: 'a round table, a knife stuck upright in it',
			secret: { dc: 12, description: 'a few coins pressed into the knife cuts', items: [gold(2)] }
		},
		{ id: 'skewered-serpent-table-4', center: { x: 500, y: 420 }, radius: 30, cover: 1, description: 'a round table under a hanging lantern' },
		{ id: 'skewered-serpent-barrel-1', center: { x: 620, y: 130 }, radius: 18, cover: 2, description: 'a barrel of salt pork' },
		{ id: 'skewered-serpent-barrel-2', center: { x: 665, y: 130 }, radius: 18, cover: 2, description: 'a barrel of ship\'s biscuit, the lid nailed down' },

		// The back room
		{
			id: 'skewered-serpent-dice-table',
			center: { x: 960, y: 240 },
			radius: 40,
			cover: 1,
			description: 'a green-baize table for dice, the cloth burned by pipes',
			actions: [
				{
					id: 'roll',
					label: 'Roll the house dice',
					result: 'rolls the dice a few times: sixes, sixes and sixes again. The house dice are loaded'
				}
			]
		},
		// Its key is Kell's
		{
			id: 'skewered-serpent-chest',
			center: { x: 1060, y: 360 },
			width: 40,
			height: 30,
			cover: 2,
			description: 'a sea chest with a heavy padlock, the bank of the dice game',
			openable: true,
			locked: true,
			contents: [
				gold(28),
				{ id: 'ivory-dice', name: 'Ivory Dice', type: 'miscellanea', quantity: 1, weight: 0.1, price: 4 },
				{ id: 'iou', name: 'IOU signed "Felhaur"', type: 'miscellanea', quantity: 1, weight: 0 }
			]
		}
	]
};
