import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Bowels of the Earth, a cellar tavern of the Trades Ward where mercenaries meet and are hired: the front door
// at the top of a stair going down from the street (north), the vaulted cellar under four pillars, and east of it,
// behind its own wall, the room where the companies sign their contracts

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 500, y: 100, width: 100, height: 200, floor: 'stairs-south' },
	{ x: 100, y: 300, width: 750, height: 500, floor: 'flagstones' },
	{ x: 850, y: 420, width: 40, height: 70, floor: 'flagstones' },
	{ x: 890, y: 300, width: 210, height: 300, floor: 'boards' }
];

export const marks = [
	{ kind: 'stain', x: 420, y: 560, rx: 24, ry: 12, o: 0.1 },
	{ kind: 'stain', x: 720, y: 700, rx: 18, ry: 10, o: 0.1 },
	{ kind: 'straw', x: 240, y: 740, rx: 40, ry: 20, count: 25 }
];

export const map: GameMap = {
	width: 1200,
	height: 900,
	walls: [
		// The stair down from the street
		wall(500, 100, 500, 300, 'the rough stone side of the stair, carved with the marks of a hundred companies'),
		wall(600, 100, 600, 300, 'the rough stone side of the stair, a rope strung along it for a handrail'),

		// The cellar
		wall(100, 300, 500, 300, 'a low vault of old brick, black with lamp smoke'),
		wall(600, 300, 850, 300, 'a low vault of old brick, banners of mercenary companies nailed to it'),
		wall(100, 300, 100, 800, 'a wall of bare bedrock, sweating'),
		wall(100, 800, 850, 800, 'a wall of bedrock with a row of shields hung on pegs'),
		wall(850, 300, 850, 420, 'a brick wall'),
		wall(850, 490, 850, 800, 'a brick wall scored by thrown knives'),
		wall(850, 420, 890, 420, 'the jamb of an iron-strapped door'),
		wall(850, 490, 890, 490, 'the jamb of an iron-strapped door'),

		// The contract room
		wall(890, 300, 1100, 300, 'a brick wall hung with a map of the Sword Coast'),
		wall(1100, 300, 1100, 600, 'a brick wall'),
		wall(890, 600, 1100, 600, 'a brick wall'),
		wall(890, 300, 890, 420, 'a brick wall'),
		wall(890, 490, 890, 600, 'a brick wall')
	],
	doors: [
		{
			id: 'bowels-of-the-earth-exit',
			from: { x: 500, y: 100 },
			to: { x: 600, y: 100 },
			description: 'the heavy door at the top of the stair, up to the street',
			state: 'closed',
			leadsTo: streetOf('bowels-of-the-earth')
		},
		{
			id: 'bowels-of-the-earth-contract-door',
			from: { x: 850, y: 420 },
			to: { x: 850, y: 490 },
			description: 'an iron-strapped door, standing open',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/bowels-of-the-earth.svg', area: { x: 0, y: 0, width: 1200, height: 900 } }],
	objects: [
		// The cellar
		{
			id: 'bowels-of-the-earth-bar',
			center: { x: 175, y: 550 },
			width: 40,
			height: 200,
			cover: 2,
			description: 'a bar made of planks laid across ale barrels'
		},
		{
			id: 'bowels-of-the-earth-pillar-1',
			center: { x: 320, y: 430 },
			radius: 25,
			cover: 4,
			description: 'a squat stone pillar holding up the vault, notched with tallies'
		},
		{
			id: 'bowels-of-the-earth-pillar-2',
			center: { x: 320, y: 670 },
			radius: 25,
			cover: 4,
			description: 'a squat stone pillar, a dagger driven into the mortar'
		},
		{
			id: 'bowels-of-the-earth-pillar-3',
			center: { x: 680, y: 430 },
			radius: 25,
			cover: 4,
			description: 'a squat stone pillar holding up the vault'
		},
		{
			id: 'bowels-of-the-earth-pillar-4',
			center: { x: 680, y: 670 },
			radius: 25,
			cover: 4,
			description: 'a squat stone pillar, painted with the red fist of some company long gone'
		},
		{
			id: 'bowels-of-the-earth-table-1',
			center: { x: 500, y: 450 },
			radius: 35,
			cover: 1,
			description: 'a heavy round table, carved with the names of the dead'
		},
		{
			id: 'bowels-of-the-earth-table-2',
			center: { x: 500, y: 660 },
			radius: 35,
			cover: 1,
			description: 'a round table with an arm-wrestling peg board set into it',
			actions: [{ id: 'wrestle', label: 'Study the board', result: 'counts the pegs: someone called Brakka has won forty-one bouts in a row' }]
		},
		{
			id: 'bowels-of-the-earth-table-3',
			center: { x: 760, y: 560 },
			radius: 30,
			cover: 1,
			description: 'a small table, a forgotten whetstone on it',
			secret: { dc: 13, description: 'a pouch nailed under the top', items: [gold(5)] }
		},
		{
			id: 'bowels-of-the-earth-board',
			center: { x: 470, y: 788 },
			width: 80,
			height: 14,
			cover: 0,
			description: 'a board covered with notices of work for hire',
			actions: [
				{
					id: 'read',
					label: 'Read the notices',
					result:
						'reads: "Caravan guards wanted, Waterdeep to Baldur\'s Gate, 2 gp a day." "Swords for a matter in the Field Ward, no questions." "Lost: one company banner. Reward. Ask Ylsa."'
				}
			]
		},
		{
			id: 'bowels-of-the-earth-rack',
			center: { x: 760, y: 785 },
			width: 120,
			height: 18,
			cover: 1,
			description: 'a weapon rack, where blades are left on the way in',
			openable: true,
			contents: [
				{ id: 'spear', name: 'Spear', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'poke' },
				{ id: 'handaxe', name: 'Handaxe', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' }
			]
		},

		// The contract room
		{
			id: 'bowels-of-the-earth-table-contracts',
			center: { x: 995, y: 390 },
			width: 120,
			height: 60,
			cover: 1,
			description: 'a table spread with contracts, a pot of ink and a seal'
		},
		{
			id: 'bowels-of-the-earth-strongbox',
			center: { x: 1065, y: 570 },
			width: 50,
			height: 30,
			cover: 1,
			description: "a company's strongbox, the lock shaped like a wolf's head",
			openable: true,
			locked: true,
			contents: [gold(30), { id: 'contract', name: 'Signed Contract', type: 'miscellanea', quantity: 1, weight: 0 }]
		}
	]
};
