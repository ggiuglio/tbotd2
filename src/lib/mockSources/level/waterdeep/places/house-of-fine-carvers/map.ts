import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The House of the Fine Carvers, the hall of the carvers' guild in the Trades Ward: the entrance hall where the
// guild shows off its masterworks, with the front door south onto the street; the meeting hall north of it and
// the workshop east, each behind its own wall

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 450, width: 500, height: 450, floor: 'tiles' },
	{ x: 310, y: 410, width: 80, height: 40, floor: 'tiles' },
	{ x: 100, y: 100, width: 500, height: 310, floor: 'boards' },
	{ x: 600, y: 650, width: 40, height: 70, floor: 'boards' },
	{ x: 640, y: 100, width: 560, height: 800, floor: 'boards-across' }
];

export const marks = [
	{ kind: 'straw', x: 820, y: 360, rx: 60, ry: 25, count: 40 },
	{ kind: 'straw', x: 1000, y: 700, rx: 70, ry: 40, count: 45 },
	{ kind: 'rug', x: 180, y: 160, width: 340, height: 190 }
];

export const map: GameMap = {
	width: 1300,
	height: 1000,
	walls: [
		// The entrance hall
		wall(100, 450, 310, 450, 'a wall of carved panels: oak leaves, stags and the guild\'s crossed chisels'),
		wall(390, 450, 600, 450, 'a wall of carved panels: ships, waves and a smiling sea-maid'),
		wall(100, 450, 100, 900, 'a wall of carved panels, each by a different master'),
		wall(100, 900, 310, 900, 'a front of carved oak pillars, windows between them'),
		wall(390, 900, 600, 900, 'a front of carved oak pillars, windows between them'),
		wall(600, 450, 600, 650, 'a wall of carved panels'),
		wall(600, 720, 600, 900, 'a wall of carved panels'),
		wall(310, 410, 310, 450, 'a door frame carved like two trees'),
		wall(390, 410, 390, 450, 'a door frame carved like two trees'),
		wall(600, 650, 640, 650, 'the plain jamb of the workshop door'),
		wall(600, 720, 640, 720, 'the plain jamb of the workshop door'),

		// The meeting hall
		wall(100, 100, 600, 100, 'a wall with the guild\'s charter in a carved frame'),
		wall(100, 100, 100, 410, 'a wall lined with portraits of past guildmasters'),
		wall(600, 100, 600, 410, 'a wall lined with portraits of past guildmasters'),
		wall(100, 410, 310, 410, 'a panelled wall'),
		wall(390, 410, 600, 410, 'a panelled wall'),

		// The workshop
		wall(640, 100, 1200, 100, 'a wall of tool racks, every chisel in its place'),
		wall(1200, 100, 1200, 900, 'a wall with wide shutters, open to the light and the noise of the street'),
		wall(640, 900, 1200, 900, 'a plank wall with a cart door, barred'),
		wall(640, 100, 640, 650, 'a plank wall pinned with drawings'),
		wall(640, 720, 640, 900, 'a plank wall')
	],
	doors: [
		{
			id: 'house-of-fine-carvers-exit',
			from: { x: 310, y: 900 },
			to: { x: 390, y: 900 },
			description: 'the great doors of the guildhall, carved with the history of the guild',
			state: 'closed',
			leadsTo: streetOf('house-of-fine-carvers')
		},
		{ id: 'house-of-fine-carvers-hall-door', from: { x: 310, y: 450 }, to: { x: 390, y: 450 }, description: 'a carved door into the meeting hall', state: 'open' },
		{ id: 'house-of-fine-carvers-workshop-door', from: { x: 600, y: 650 }, to: { x: 600, y: 720 }, description: 'a plain door into the workshop', state: 'open' }
	],
	backgrounds: [{ src: '/maps/waterdeep/places/house-of-fine-carvers.svg', area: { x: 0, y: 0, width: 1300, height: 1000 } }],
	objects: [
		// The entrance hall
		{
			id: 'house-of-fine-carvers-statue-1',
			center: { x: 200, y: 560 },
			radius: 32,
			cover: 4,
			description: 'a statue of Ahghairon in black walnut, his staff raised',
			actions: [{ id: 'read', label: 'Read the plaque', result: 'reads: "Ahghairon, first Lord of Waterdeep. Masterwork of Halbrecht Tamm, 1271 DR."' }]
		},
		{
			id: 'house-of-fine-carvers-statue-2',
			center: { x: 500, y: 560 },
			radius: 32,
			cover: 4,
			description: 'a statue of a Walking Statue of Waterdeep, small enough to stand in a room',
			actions: [{ id: 'read', label: 'Read the plaque', result: 'reads: "The Statue that Walked. Masterwork of the guild, carved in a single winter."' }]
		},
		{
			id: 'house-of-fine-carvers-table',
			center: { x: 200, y: 750 },
			width: 80,
			height: 120,
			cover: 1,
			description: 'a display table of small carvings: animals, ships and holy symbols, each with a price'
		},
		{
			id: 'house-of-fine-carvers-carving',
			center: { x: 500, y: 760 },
			radius: 28,
			cover: 3,
			description: 'a carved chest of drawers, every drawer a different wood',
			openable: true,
			contents: [{ id: 'carved-owl', name: 'Carved Owl', type: 'miscellanea', quantity: 1, weight: 1, price: 10 }],
			secret: { dc: 15, description: 'a hidden drawer under the bottom one, with the guild\'s spare dues', items: [gold(20)] }
		},

		// The meeting hall
		{
			id: 'house-of-fine-carvers-long-table',
			center: { x: 350, y: 250 },
			width: 300,
			height: 70,
			cover: 1,
			description: 'a long table carved along its edge with the names of every master of the guild'
		},
		{
			id: 'house-of-fine-carvers-chair',
			center: { x: 350, y: 140 },
			width: 50,
			height: 40,
			cover: 1,
			description: "the guildmaster's chair, its back a carved tree reaching for the ceiling"
		},
		{
			id: 'house-of-fine-carvers-cabinet',
			center: { x: 560, y: 120 },
			width: 50,
			height: 30,
			cover: 1,
			description: 'a cabinet for the guild\'s records',
			openable: true,
			contents: [{ id: 'guild-ledger', name: 'Guild Ledger', type: 'miscellanea', quantity: 1, weight: 3 }]
		},

		// The workshop
		{
			id: 'house-of-fine-carvers-workbench-1',
			center: { x: 820, y: 250 },
			width: 180,
			height: 50,
			cover: 1,
			description: 'a workbench, a half-carved door panel clamped on it'
		},
		{
			id: 'house-of-fine-carvers-workbench-2',
			center: { x: 1060, y: 250 },
			width: 180,
			height: 50,
			cover: 1,
			description: 'a workbench strewn with gouges and mallets'
		},
		{
			id: 'house-of-fine-carvers-workbench-3',
			center: { x: 820, y: 500 },
			width: 180,
			height: 50,
			cover: 1,
			description: 'a workbench with a row of little saints waiting to be painted'
		},
		{
			id: 'house-of-fine-carvers-statue-3',
			center: { x: 1000, y: 680 },
			radius: 40,
			cover: 4,
			description: 'a great block of oak, half of it already a rearing griffon',
			actions: [{ id: 'look', label: 'Look closer', result: 'sees the griffon\'s head finished to every feather, and its hind legs still rough-sawn timber' }]
		},
		{
			id: 'house-of-fine-carvers-rack',
			center: { x: 1185, y: 500 },
			width: 20,
			height: 160,
			cover: 1,
			description: 'a rack of seasoning planks: oak, walnut, cherry and a little dark wood from Chult'
		},
		{
			id: 'house-of-fine-carvers-log-pile',
			center: { x: 1100, y: 850 },
			width: 120,
			height: 50,
			cover: 3,
			description: 'a pile of logs waiting for the saw'
		},
		{
			id: 'house-of-fine-carvers-chest',
			center: { x: 720, y: 870 },
			width: 60,
			height: 30,
			cover: 1,
			description: 'a tool chest',
			openable: true,
			contents: [
				{ id: 'mallet', name: 'Mallet', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
				{ id: 'chisel', name: 'Chisel', type: 'miscellanea', quantity: 3, weight: 0.5 }
			]
		}
	]
};
