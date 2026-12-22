import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Grey Serpent, a tavern of the Trades Ward named for the carved sea serpent that coils along its bar:
// the taproom with the front door south onto the street, and east of it, each behind its own wall, the kitchen
// and a snug

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 100, width: 650, height: 500, floor: 'boards' },
	{ x: 750, y: 180, width: 40, height: 70, floor: 'boards' },
	{ x: 750, y: 470, width: 40, height: 70, floor: 'boards' },
	{ x: 790, y: 100, width: 210, height: 250, floor: 'flagstones' },
	{ x: 790, y: 390, width: 210, height: 210, floor: 'boards-across' }
];

export const marks = [
	{ kind: 'stain', x: 520, y: 300, rx: 18, ry: 10 },
	{ kind: 'stain', x: 220, y: 560, rx: 12, ry: 8 }
];

export const map: GameMap = {
	width: 1100,
	height: 700,
	walls: [
		// The taproom
		wall(100, 100, 750, 100, 'a wall of grey-washed planks, a fishing net strung across it'),
		wall(100, 100, 100, 600, 'a grey-washed wall hung with old harpoons and a painted oar'),
		wall(100, 600, 400, 600, 'a window of bottle-glass onto the street'),
		wall(480, 600, 750, 600, 'a window of bottle-glass onto the street'),
		wall(750, 100, 750, 180, 'a grey plank wall'),
		wall(750, 250, 750, 470, 'a grey plank wall, a ship in a bottle on a bracket'),
		wall(750, 540, 750, 600, 'a grey plank wall'),
		wall(750, 180, 790, 180, 'the jamb of the kitchen hatch-door'),
		wall(750, 250, 790, 250, 'the jamb of the kitchen hatch-door'),
		wall(750, 470, 790, 470, 'the jamb of the snug door'),
		wall(750, 540, 790, 540, 'the jamb of the snug door'),

		// The kitchen
		wall(790, 100, 1000, 100, 'a stone wall black with grease'),
		wall(1000, 100, 1000, 350, 'a stone wall with strings of onions'),
		wall(790, 350, 1000, 350, 'a stone wall'),
		wall(790, 100, 790, 180, 'a stone wall'),
		wall(790, 250, 790, 350, 'a stone wall'),

		// The snug
		wall(790, 390, 1000, 390, 'a wall of dark panelling'),
		wall(1000, 390, 1000, 600, 'a wall of dark panelling, a chart of the Sea of Swords pinned to it'),
		wall(790, 600, 1000, 600, 'a wall of dark panelling'),
		wall(790, 390, 790, 470, 'a wall of dark panelling'),
		wall(790, 540, 790, 600, 'a wall of dark panelling')
	],
	doors: [
		{
			id: 'grey-serpent-exit',
			from: { x: 400, y: 600 },
			to: { x: 480, y: 600 },
			description: 'the front door, a grey serpent painted coiling round it',
			state: 'closed',
			leadsTo: streetOf('grey-serpent')
		},
		{ id: 'grey-serpent-kitchen-door', from: { x: 750, y: 180 }, to: { x: 750, y: 250 }, description: 'a kitchen door with a hatch in it', state: 'open' },
		{ id: 'grey-serpent-snug-door', from: { x: 750, y: 470 }, to: { x: 750, y: 540 }, description: 'a low door into the snug', state: 'open' }
	],
	backgrounds: [{ src: '/maps/waterdeep/places/grey-serpent.svg', area: { x: 0, y: 0, width: 1100, height: 700 } }],
	objects: [
		// The taproom
		{
			id: 'grey-serpent-bar',
			center: { x: 320, y: 190 },
			width: 320,
			height: 50,
			cover: 2,
			description: 'a long bar carved along its front with a grey sea serpent, its head rearing at the end',
			actions: [
				{
					id: 'touch',
					label: "Rub the serpent's nose",
					result: "rubs the worn wooden nose, as every sailor does for luck. The keeper nods: 'Now you'll come home dry'"
				}
			]
		},
		{ id: 'grey-serpent-shelves', center: { x: 320, y: 111 }, width: 260, height: 20, cover: 0, description: 'shelves of rum, ale jugs and pickled eggs' },
		{ id: 'grey-serpent-hearth', center: { x: 115, y: 330 }, width: 30, height: 110, cover: 1, description: 'a hearth of sea-rounded stones' },
		{
			id: 'grey-serpent-figurehead',
			center: { x: 150, y: 500 },
			radius: 26,
			cover: 3,
			description: 'a ship\'s figurehead of a grey serpent, salvaged from a wreck, propped in the corner',
			secret: { dc: 14, description: 'a hollow behind the serpent\'s jaw, with an old purse in it', items: [gold(8)] }
		},
		{ id: 'grey-serpent-table-1', center: { x: 590, y: 200 }, radius: 30, cover: 1, description: 'a round table made from a cable drum' },
		{ id: 'grey-serpent-table-2', center: { x: 290, y: 380 }, radius: 30, cover: 1, description: 'a round table, a knife stuck upright in it' },
		{ id: 'grey-serpent-table-3', center: { x: 480, y: 400 }, radius: 30, cover: 1, description: 'a round table with a game of knucklebones' },
		{ id: 'grey-serpent-table-4', center: { x: 650, y: 420 }, radius: 30, cover: 1, description: 'a round table, empty but for a ring of spilled rum' },

		// The kitchen
		{ id: 'grey-serpent-stove', center: { x: 970, y: 170 }, width: 40, height: 100, cover: 2, description: 'an iron stove, a pot of fish chowder on it' },
		{ id: 'grey-serpent-worktable', center: { x: 870, y: 135 }, width: 80, height: 40, cover: 1, description: 'a worktable with a pile of gutted herring' },
		{
			id: 'grey-serpent-barrel',
			center: { x: 970, y: 315 },
			radius: 18,
			cover: 2,
			description: 'a barrel of salt herring',
			openable: true,
			contents: [{ id: 'salt-herring', name: 'Salt Herring', type: 'miscellanea', quantity: 6, weight: 0.5 }]
		},

		// The snug
		{ id: 'grey-serpent-table-snug', center: { x: 895, y: 470 }, radius: 30, cover: 1, description: 'a small table in the snug, a candle burnt to a stub' },
		{
			id: 'grey-serpent-sea-chest',
			center: { x: 955, y: 578 },
			width: 60,
			height: 30,
			cover: 1,
			description: "a sailor's sea chest, initials burnt into the lid",
			openable: true,
			contents: [
				{ id: 'spyglass', name: 'Spyglass', type: 'miscellanea', quantity: 1, weight: 1, price: 100 },
				{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 1, weight: 10 }
			]
		}
	]
};
