import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Shipwrights' House, the hall of the guild of shipwrights: the great hall, where a longboat is being built
// for the apprentices to learn on, with the front door south, to the street; north, through the thick wall,
// the drafting room, east the guildmistress's office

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
		width: 800,
		height: 700,
		floor: 'boards',
		walls: 'a wall of great oak beams like the ribs of a ship, hung with saws, adzes and coils of rope',
		gaps: [
			['south', 460, 540],
			['north', 460, 540],
			['east', 600, 670]
		]
	},
	{ x: 460, y: 260, width: 80, height: 40, floor: 'boards', doorway: 'north-south' },
	{ x: 100, y: 100, width: 800, height: 160, floor: 'boards', walls: 'a panelled wall pinned with plans of hulls and sails', gaps: [['south', 460, 540]] },
	{ x: 900, y: 600, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{
		x: 940,
		y: 300,
		width: 360,
		height: 700,
		floor: 'tiles',
		walls: 'a panelled wall with the charter of the guild framed on it',
		gaps: [['west', 600, 670]]
	}
];

export const map: GameMap = {
	width: 1400,
	height: 1100,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'shipwrights-house-exit',
			from: { x: 460, y: 1000 },
			to: { x: 540, y: 1000 },
			description: 'the great doors of the Shipwrights\' House, carved with a ship under full sail',
			state: 'closed',
			leadsTo: streetOf('shipwrights-house')
		},
		{
			id: 'shipwrights-house-office-door',
			from: { x: 900, y: 600 },
			to: { x: 900, y: 670 },
			description: 'a polished door with a brass plate: GUILDMISTRESS',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/shipwrights-house.svg', area: { x: 0, y: 0, width: 1400, height: 1100 } }],
	objects: [
		// The great hall
		{
			id: 'shipwrights-house-boat',
			center: { x: 500, y: 600 },
			width: 260,
			height: 80,
			cover: 3,
			description: 'a half-built longboat on trestles, its ribs bare, wood shavings all around',
			actions: [
				{
					id: 'help',
					label: 'Lend a hand with the planking',
					result: 'holds a plank while an apprentice nails it home: the boat is a little closer to the sea'
				}
			]
		},
		{ id: 'shipwrights-house-pillar-1', center: { x: 300, y: 450 }, radius: 20, cover: 4, description: 'a pillar made of an old mast' },
		{ id: 'shipwrights-house-pillar-2', center: { x: 700, y: 450 }, radius: 20, cover: 4, description: 'a pillar made of an old mast, notches cut in it for heights' },
		{ id: 'shipwrights-house-pillar-3', center: { x: 300, y: 850 }, radius: 20, cover: 4, description: 'a pillar made of an old mast' },
		{ id: 'shipwrights-house-pillar-4', center: { x: 700, y: 850 }, radius: 20, cover: 4, description: 'a pillar made of an old mast, a lantern hung on it' },
		{ id: 'shipwrights-house-workbench', center: { x: 180, y: 650 }, width: 50, height: 160, cover: 2, description: 'a long workbench with planes, chisels and a vice' },
		{ id: 'shipwrights-house-timber', center: { x: 830, y: 380 }, width: 80, height: 40, cover: 3, description: 'a stack of seasoned oak planks' },
		{
			id: 'shipwrights-house-tool-chest',
			center: { x: 820, y: 920 },
			width: 50,
			height: 34,
			cover: 2,
			description: 'an apprentice\'s tool chest',
			openable: true,
			contents: [
				{ id: 'warhammer', name: 'Caulking Mallet', type: 'weapon', kind: 'Mallet', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'smash' },
				{ id: 'nails', name: 'Bag of Copper Nails', type: 'miscellanea', quantity: 1, weight: 2, price: 1 },
				{ id: 'tar', name: 'Pot of Tar', type: 'miscellanea', quantity: 1, weight: 3, price: 1 }
			]
		},

		// The drafting room
		{ id: 'shipwrights-house-desk-1', center: { x: 250, y: 170 }, width: 100, height: 50, cover: 1, description: 'a drafting desk, the plan of a caravel pinned to it' },
		{
			id: 'shipwrights-house-desk-2',
			center: { x: 700, y: 170 },
			width: 100,
			height: 50,
			cover: 1,
			description: 'a drafting desk with the plan of a ship with no name, and odd hidden holds',
			secret: {
				dc: 14,
				description: 'a letter under the plan: "Payment in full on launch. No questions. — K."',
				items: [{ id: 'letter-k', name: 'Letter Signed "K."', type: 'miscellanea', quantity: 1, weight: 0 }]
			}
		},
		{
			id: 'shipwrights-house-plan-chest',
			center: { x: 860, y: 140 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a chest of rolled ship plans',
			openable: true,
			contents: [{ id: 'ship-plans', name: 'Plans of a Cog', type: 'miscellanea', quantity: 1, weight: 0.5, price: 5 }]
		},

		// The office
		{ id: 'shipwrights-house-desk', center: { x: 1120, y: 500 }, width: 120, height: 60, cover: 2, description: 'a desk of polished teak, a model ship as a paperweight' },
		{ id: 'shipwrights-house-shelves', center: { x: 1280, y: 700 }, width: 30, height: 160, cover: 2, description: 'shelves of ship models, every ship the guild has launched in a hundred years' },
		// Its key is the guildmistress's
		{
			id: 'shipwrights-house-strongbox',
			center: { x: 1260, y: 940 },
			width: 40,
			height: 30,
			cover: 2,
			description: 'the guild\'s strongbox, bound in ship\'s brass',
			openable: true,
			locked: true,
			contents: [
				gold(60),
				{ id: 'calishite-gold', name: 'Calishite Gold Bar', type: 'miscellanea', quantity: 1, weight: 1, price: 50 }
			]
		}
	]
};
