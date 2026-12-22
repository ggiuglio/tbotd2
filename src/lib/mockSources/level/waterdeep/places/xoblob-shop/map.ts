import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Xoblob Shop, a curiosity shop where everything is purple, a stuffed beholder hanging over it all:
// the shop with the front door south, to the street, and east, through the thick wall, the back room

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
		width: 420,
		height: 450,
		floor: 'boards',
		walls: 'a wall painted a deep, dizzying purple, crowded with oddments on hooks',
		gaps: [
			['south', 270, 350],
			['east', 380, 450]
		]
	},
	{ x: 520, y: 380, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 560, y: 100, width: 140, height: 450, floor: 'boards', walls: 'a bare wall of lilac plaster, flaking', gaps: [['west', 380, 450]] }
];

export const map: GameMap = {
	width: 800,
	height: 650,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'xoblob-shop-exit',
			from: { x: 270, y: 550 },
			to: { x: 350, y: 550 },
			description: 'the purple front door of the Xoblob Shop, a little bell over it',
			state: 'closed',
			leadsTo: streetOf('xoblob-shop')
		},
		{
			id: 'xoblob-shop-back-door',
			from: { x: 520, y: 380 },
			to: { x: 520, y: 450 },
			description: 'a door hung with purple beads, STAFF ONLY painted on the frame',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/xoblob-shop.svg', area: { x: 0, y: 0, width: 800, height: 650 } }],
	objects: [
		// The shop
		{
			id: 'xoblob-shop-counter',
			center: { x: 330, y: 180 },
			width: 200,
			height: 40,
			cover: 2,
			description: 'a counter painted purple, a purple bell and a purple quill on it'
		},
		{
			id: 'xoblob-shop-shelves',
			center: { x: 125, y: 330 },
			width: 30,
			height: 200,
			cover: 2,
			description: 'shelves of oddities: purple bottles, a jar of eyes, a violet skull, a mauve teapot',
			secret: {
				dc: 14,
				description: 'among the junk, a vial of real violet potion with a healer\'s seal',
				items: [{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5, price: 25 }]
			}
		},
		{
			id: 'xoblob-shop-display-table',
			center: { x: 250, y: 330 },
			width: 60,
			height: 60,
			cover: 1,
			description: 'a table under a purple cloth, its curios each with a price tag in tiny writing'
		},
		{
			id: 'xoblob-shop-beholder-stand',
			center: { x: 420, y: 320 },
			radius: 30,
			cover: 2,
			description: 'a stuffed beholder, painted purple, hanging over a stand with its eyestalks drooping',
			actions: [
				{
					id: 'poke',
					label: 'Poke the beholder',
					result: 'pokes the stuffed beholder: it turns slowly on its chain, and every glass eye seems to follow'
				}
			]
		},

		// The back room
		{
			id: 'xoblob-shop-crate',
			center: { x: 630, y: 150 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate stuffed with purple straw',
			openable: true,
			contents: [
				{ id: 'purple-candle', name: 'Purple Candle', type: 'miscellanea', quantity: 4, weight: 0.1, price: 1 },
				{ id: 'glass-marbles', name: 'Bag of Violet Marbles', type: 'miscellanea', quantity: 1, weight: 0.5, price: 1 }
			]
		},
		// Its key is Xoblob's: what is too odd even for the shop
		{
			id: 'xoblob-shop-cabinet',
			center: { x: 680, y: 300 },
			width: 30,
			height: 80,
			cover: 2,
			description: 'a tall cabinet of purple-stained wood, carved with eyes, firmly locked',
			openable: true,
			locked: true,
			contents: [
				gold(15),
				{ id: 'amethyst-amulet', name: 'Amethyst Amulet', type: 'amulet', quantity: 1, weight: 0.1, armorClassBonus: 1, price: 150 },
				{ id: 'eye-stalk', name: 'Dried Eyestalk', type: 'miscellanea', quantity: 1, weight: 0.2, price: 5 }
			]
		},
		{ id: 'xoblob-shop-workbench', center: { x: 630, y: 490 }, width: 80, height: 40, cover: 1, description: 'a workbench with pots of purple paint and a half-painted stuffed owl' }
	]
};
