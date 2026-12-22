import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Endshift Tavern, in the Field Ward: a rough taproom where off-duty guards drink cheap ale, with the front
// door south onto the street, and east of it, behind its own wall, the storeroom

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 100, width: 650, height: 500, floor: 'boards' },
	{ x: 750, y: 150, width: 40, height: 70, floor: 'dirt' },
	{ x: 790, y: 100, width: 210, height: 300, floor: 'dirt' }
];

export const marks = [
	{ kind: 'straw', x: 250, y: 380, rx: 60, ry: 25, count: 35 },
	{ kind: 'straw', x: 600, y: 520, rx: 50, ry: 25, count: 30 },
	{ kind: 'stain', x: 420, y: 470, rx: 26, ry: 12, o: 0.12 },
	{ kind: 'stain', x: 640, y: 300, rx: 18, ry: 10, o: 0.12 },
	{ kind: 'stain', x: 180, y: 230, rx: 14, ry: 9, o: 0.12 }
];

export const map: GameMap = {
	width: 1100,
	height: 700,
	walls: [
		// The taproom
		wall(100, 100, 750, 100, 'a wall of warped planks, the gaps stuffed with rags'),
		wall(100, 100, 100, 600, 'a plank wall carved with the names of guards and the shifts they hated'),
		wall(100, 600, 200, 600, 'a shuttered window, one shutter hanging by a nail'),
		wall(280, 600, 750, 600, 'a plank wall onto the street, patched with the boards of a cart'),
		wall(750, 100, 750, 150, 'a plank wall'),
		wall(750, 220, 750, 600, 'a plank wall, a City Guard helmet nailed to it as a trophy'),
		wall(750, 150, 790, 150, 'the jamb of the storeroom door'),
		wall(750, 220, 790, 220, 'the jamb of the storeroom door'),

		// The storeroom
		wall(790, 100, 1000, 100, 'a wall of rough stone, the Trollwall itself, black with damp'),
		wall(1000, 100, 1000, 400, 'a wall of rough stone'),
		wall(790, 400, 1000, 400, 'a plank wall'),
		wall(790, 100, 790, 150, 'a plank wall'),
		wall(790, 220, 790, 400, 'a plank wall')
	],
	doors: [
		{
			id: 'endshift-tavern-exit',
			from: { x: 200, y: 600 },
			to: { x: 280, y: 600 },
			description: 'the tavern door, its paint long gone, a bell hung over it to warn of strangers',
			state: 'closed',
			leadsTo: streetOf('endshift-tavern')
		},
		{ id: 'endshift-tavern-store-door', from: { x: 750, y: 150 }, to: { x: 750, y: 220 }, description: 'a sagging door into the storeroom', state: 'open' }
	],
	backgrounds: [{ src: '/maps/waterdeep/places/endshift-tavern.svg', area: { x: 0, y: 0, width: 1100, height: 700 } }],
	objects: [
		// The taproom
		{
			id: 'endshift-tavern-bar',
			center: { x: 500, y: 190 },
			width: 260,
			height: 50,
			cover: 2,
			description: 'a bar of planks on trestles, scarred and sticky, a cudgel hung behind it'
		},
		{ id: 'endshift-tavern-shelves', center: { x: 500, y: 111 }, width: 200, height: 20, cover: 0, description: 'a shelf of chipped mugs and one bottle of something nobody orders' },
		{
			id: 'endshift-tavern-long-table-1',
			center: { x: 280, y: 300 },
			width: 220,
			height: 50,
			cover: 1,
			description: 'a long trestle table, knife-carved with a tally of shifts'
		},
		{
			id: 'endshift-tavern-long-table-2',
			center: { x: 300, y: 450 },
			width: 220,
			height: 50,
			cover: 1,
			description: 'a long trestle table with a game of dice under way',
			secret: { dc: 13, description: 'a loaded die someone dropped through a crack, and a coin with it', items: [gold(1)] }
		},
		{ id: 'endshift-tavern-table', center: { x: 600, y: 400 }, radius: 30, cover: 1, description: 'a round table, one leg propped on a brick' },
		{
			id: 'endshift-tavern-brazier',
			center: { x: 480, y: 330 },
			radius: 20,
			cover: 1,
			description: 'an iron brazier of smoky coals, the only warmth in the room'
		},
		{
			id: 'endshift-tavern-board',
			center: { x: 110, y: 470 },
			width: 12,
			height: 60,
			cover: 0,
			description: 'a board of notices and a dartboard nailed over it',
			actions: [
				{
					id: 'read',
					label: 'Read the notices',
					result:
						'reads, between dart holes: "WANTED by the Guard: the Gutter Knives, any word of them, 5 gp." And underneath, in another hand: "come and get us"'
				}
			]
		},
		{ id: 'endshift-tavern-keg', center: { x: 715, y: 560 }, radius: 18, cover: 2, description: 'a keg of ale, the cheapest in the city' },

		// The storeroom
		{ id: 'endshift-tavern-barrel-1', center: { x: 960, y: 140 }, radius: 18, cover: 2, description: 'a barrel of thin ale' },
		{ id: 'endshift-tavern-barrel-2', center: { x: 960, y: 185 }, radius: 18, cover: 2, description: 'a barrel of thinner ale' },
		{ id: 'endshift-tavern-crate', center: { x: 840, y: 360 }, width: 40, height: 40, cover: 2, description: 'a crate of turnips going soft' },
		{
			id: 'endshift-tavern-chest',
			center: { x: 950, y: 370 },
			width: 60,
			height: 30,
			cover: 1,
			description: "a battered chest, a guard's old kit thrown in it",
			openable: true,
			contents: [
				{ id: 'spear', name: 'Spear', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'poke' },
				{ id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
			]
		}
	]
};
