import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Blushing Mermaid, the most notorious festhall of the Dock Ward: a big smoky hall with a bar and a stage,
// the front door south, to the street. North the kitchen and the store, east the curtained booths and a bedchamber
// for hire. Every room has its own walls, 1.5 m from the next (see docs/level-design.md), joined by doorways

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
		width: 900,
		height: 700,
		floor: 'boards',
		walls: 'a wall of tarred planks hung with old nets, glass floats and painted mermaids',
		gaps: [
			['south', 500, 580],
			['north', 300, 370],
			['north', 760, 830],
			['east', 440, 510],
			['east', 800, 870]
		]
	},
	// The kitchen and the store, north
	{ x: 100, y: 100, width: 420, height: 160, floor: 'flagstones', walls: 'a greasy stone wall black with smoke', gaps: [['south', 300, 370]] },
	{ x: 300, y: 260, width: 70, height: 40, floor: 'flagstones', doorway: 'north-south' },
	{ x: 560, y: 100, width: 440, height: 160, floor: 'flagstones', walls: 'a damp stone wall, the plaster flaking', gaps: [['south', 760, 830]] },
	{ x: 760, y: 260, width: 70, height: 40, floor: 'boards', doorway: 'north-south' },
	// The booths and the bedchamber, east
	{ x: 1040, y: 300, width: 360, height: 340, floor: 'boards', walls: 'a wall draped in faded red velvet', gaps: [['west', 440, 510]] },
	{ x: 1000, y: 440, width: 40, height: 70, floor: 'boards', doorway: 'east-west' },
	{ x: 1040, y: 680, width: 360, height: 320, floor: 'boards', walls: 'a plastered wall painted with blushing sea-maidens', gaps: [['west', 800, 870]] },
	{ x: 1000, y: 800, width: 40, height: 70, floor: 'boards', doorway: 'east-west' }
];

export const map: GameMap = {
	width: 1500,
	height: 1100,
	walls: rooms.flatMap(roomWalls),
	doors: [
		// Back to the street, see Door.leadsTo
		{
			id: 'blushing-mermaid-exit',
			from: { x: 500, y: 1000 },
			to: { x: 580, y: 1000 },
			description: 'the front door of the Blushing Mermaid, a carved mermaid blushing red over the lintel',
			state: 'closed',
			leadsTo: streetOf('blushing-mermaid')
		},
		{
			id: 'blushing-mermaid-store-door',
			from: { x: 760, y: 300 },
			to: { x: 830, y: 300 },
			description: 'a stout door to the store, PRIVATE chalked on it',
			state: 'open'
		},
		{
			id: 'blushing-mermaid-bedchamber-door',
			from: { x: 1000, y: 800 },
			to: { x: 1000, y: 870 },
			description: 'a door painted pink, a brass mermaid for a knocker',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/blushing-mermaid.svg', area: { x: 0, y: 0, width: 1500, height: 1100 } }],
	objects: [
		// The hall
		{
			id: 'blushing-mermaid-bar',
			center: { x: 560, y: 380 },
			width: 260,
			height: 40,
			cover: 2,
			description: 'a long bar of ship timbers, its top scarred by knives and ringed by tankards'
		},
		{
			id: 'blushing-mermaid-stage',
			center: { x: 200, y: 620 },
			width: 160,
			height: 200,
			cover: 1,
			description: 'a low stage of planks behind a moth-eaten curtain',
			actions: [{ id: 'dance', label: 'Dance on the stage', result: 'dances a sailor\'s jig on the stage, to whistles and a few thrown coppers' }]
		},
		{
			id: 'blushing-mermaid-hearth',
			center: { x: 115, y: 870 },
			width: 30,
			height: 100,
			cover: 4,
			description: 'a wide hearth, a kettle of mulled wine simmering over the coals'
		},
		{ id: 'blushing-mermaid-table-1', center: { x: 440, y: 560 }, radius: 35, cover: 1, description: 'a round table littered with dice and cards' },
		{ id: 'blushing-mermaid-table-2', center: { x: 640, y: 560 }, radius: 35, cover: 1, description: 'a round table, a broken chair leg under it' },
		{
			id: 'blushing-mermaid-table-3',
			center: { x: 860, y: 520 },
			radius: 35,
			cover: 1,
			description: 'a round table carved with ship names and rude verse',
			secret: { dc: 14, description: 'a purse forgotten in the shadow of a chair, half under the table', items: [gold(4)] }
		},
		{
			id: 'blushing-mermaid-table-4',
			center: { x: 440, y: 780 },
			radius: 35,
			cover: 1,
			description: 'a round table with half a fish pie on it',
			actions: [{ id: 'eat', label: 'Finish the pie', result: 'eats the cold fish pie: more bones than fish' }]
		},
		{ id: 'blushing-mermaid-table-5', center: { x: 660, y: 800 }, radius: 35, cover: 1, description: 'a round table, sticky with spilled rum' },
		{ id: 'blushing-mermaid-table-6', center: { x: 870, y: 760 }, radius: 35, cover: 1, description: 'a round table under a lamp of green glass' },

		// The kitchen
		{ id: 'blushing-mermaid-stove', center: { x: 190, y: 130 }, width: 120, height: 40, cover: 3, description: 'an iron stove, a pot of chowder bubbling on it' },
		{ id: 'blushing-mermaid-worktable', center: { x: 420, y: 190 }, width: 120, height: 50, cover: 1, description: 'a worktable heaped with gutted fish and onions' },
		{ id: 'blushing-mermaid-water-barrel', center: { x: 130, y: 230 }, radius: 18, cover: 2, description: 'a barrel of water with a ladle hooked on its rim' },

		// The store
		{ id: 'blushing-mermaid-cask-1', center: { x: 610, y: 140 }, radius: 20, cover: 2, description: 'a cask of Amnian red, chalked 12' },
		{ id: 'blushing-mermaid-cask-2', center: { x: 660, y: 140 }, radius: 20, cover: 2, description: 'a cask of dark rum, its bung sealed with wax' },
		{ id: 'blushing-mermaid-cask-3', center: { x: 710, y: 140 }, radius: 20, cover: 2, description: 'a cask of cheap ale, leaking a little' },
		{
			id: 'blushing-mermaid-crate',
			center: { x: 950, y: 140 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate stencilled with the mark of a Baldur\'s Gate chandler',
			openable: true,
			contents: [
				{ id: 'candle', name: 'Candle', type: 'miscellanea', quantity: 6, weight: 0.1 },
				{ id: 'rum-bottle', name: 'Bottle of Rum', type: 'miscellanea', quantity: 2, weight: 1.5, price: 3 }
			]
		},
		// Its key is the hostess's
		{
			id: 'blushing-mermaid-strongbox',
			center: { x: 950, y: 220 },
			width: 40,
			height: 28,
			cover: 2,
			description: 'an iron strongbox bolted to the floor',
			openable: true,
			locked: true,
			contents: [
				gold(45),
				{ id: 'pearl-necklace', name: 'Pearl Necklace', type: 'amulet', quantity: 1, weight: 0.1, price: 60 },
				{ id: 'ledger', name: 'Ledger of Debts', type: 'miscellanea', quantity: 1, weight: 1 }
			]
		},

		// The booths
		{ id: 'blushing-mermaid-booth-1', center: { x: 1130, y: 380 }, width: 60, height: 90, cover: 2, description: 'a booth table behind a half-drawn curtain' },
		{
			id: 'blushing-mermaid-booth-2',
			center: { x: 1310, y: 380 },
			width: 60,
			height: 90,
			cover: 2,
			description: 'a booth table, two glasses and a map of the harbour rolled beside them',
			secret: {
				dc: 13,
				description: 'the map marks a jetty with a cross and the words "third night, no moon"',
				items: [{ id: 'smugglers-map', name: "Smuggler's Harbour Map", type: 'miscellanea', quantity: 1, weight: 0 }]
			}
		},

		// The bedchamber
		{ id: 'blushing-mermaid-bed', center: { x: 1340, y: 770 }, width: 80, height: 120, cover: 1, description: 'a wide bed with pink silk sheets, none too clean' },
		{
			id: 'blushing-mermaid-chest',
			center: { x: 1340, y: 940 },
			width: 56,
			height: 34,
			cover: 2,
			description: 'a painted chest at the foot of the wall',
			openable: true,
			contents: [
				{ id: 'silk-robe', name: 'Silk Robe', type: 'miscellanea', quantity: 1, weight: 1, price: 8 },
				{ id: 'perfume', name: 'Bottle of Perfume', type: 'miscellanea', quantity: 1, weight: 0.5, price: 5 }
			]
		},
		{ id: 'blushing-mermaid-washstand', center: { x: 1090, y: 730 }, radius: 15, cover: 1, description: 'a washstand with a cracked basin' }
	]
};
