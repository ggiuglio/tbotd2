import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Sword's Rest, an inn of the Southern Ward for caravan guards and drovers: the common room (south-west), the
// front door in its south wall (back to the street) and the bar along its east side; two guest rooms north of it,
// the kitchen east, and the keeper's own room north of the kitchen, each room behind its own wall

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 500, width: 700, height: 500, floor: 'boards' },
	{ x: 100, y: 100, width: 320, height: 360, floor: 'boards' },
	{ x: 460, y: 100, width: 340, height: 360, floor: 'boards' },
	{ x: 840, y: 100, width: 560, height: 360, floor: 'boards' },
	{ x: 840, y: 500, width: 560, height: 500, floor: 'flagstones' },
	{ x: 200, y: 460, width: 70, height: 40, floor: 'boards' },
	{ x: 600, y: 460, width: 70, height: 40, floor: 'boards' },
	{ x: 1100, y: 460, width: 70, height: 40, floor: 'flagstones' },
	{ x: 800, y: 720, width: 40, height: 70, floor: 'boards' }
];
export const outside = 'cobbles';

const table = (id: string, x: number, y: number, description: string) => ({
	id: `swords-rest-table-${id}`,
	center: { x, y },
	radius: 30,
	cover: 2 as const,
	description
});

const bed = (id: string, x: number, y: number, description: string) => ({
	id: `swords-rest-bed-${id}`,
	center: { x, y },
	width: 60,
	height: 100,
	cover: 1 as const,
	description,
	actions: [{ id: 'rest', label: 'Lie down', result: 'stretches out on the straw mattress: lumpy, but it does not move like a wagon' }]
});

export const map: GameMap = {
	width: 1500,
	height: 1100,
	walls: [
		// The common room
		wall(100, 500, 200, 500, 'a timbered wall'),
		wall(270, 500, 600, 500, 'a timbered wall hung with the shields of guards who never came back for them'),
		wall(670, 500, 800, 500, 'a timbered wall'),
		wall(100, 500, 100, 1000, 'a timbered wall, a chalked map of the Trade Way on it'),
		wall(100, 1000, 410, 1000, 'the street front, its windows barred'),
		wall(490, 1000, 800, 1000, 'the street front, its windows barred'),
		wall(800, 500, 800, 720, 'a timbered wall behind the bar'),
		wall(800, 790, 800, 1000, 'a timbered wall behind the bar'),

		// The guest room west
		wall(100, 100, 420, 100, 'a plastered wall'),
		wall(100, 100, 100, 460, 'a plastered wall, a small shuttered window'),
		wall(420, 100, 420, 460, 'a plastered wall'),
		wall(100, 460, 200, 460, 'a plastered wall'),
		wall(270, 460, 420, 460, 'a plastered wall'),
		wall(200, 460, 200, 500, 'the jamb of a doorway'),
		wall(270, 460, 270, 500, 'the jamb of a doorway'),

		// The guest room east
		wall(460, 100, 800, 100, 'a plastered wall'),
		wall(460, 100, 460, 460, 'a plastered wall'),
		wall(800, 100, 800, 460, 'a plastered wall, a small shuttered window'),
		wall(460, 460, 600, 460, 'a plastered wall'),
		wall(670, 460, 800, 460, 'a plastered wall'),
		wall(600, 460, 600, 500, 'the jamb of a doorway'),
		wall(670, 460, 670, 500, 'the jamb of a doorway'),

		// The keeper's room
		wall(840, 100, 1400, 100, 'a wall hung with an old guardsman\'s cloak and helm'),
		wall(840, 100, 840, 460, 'a plastered wall'),
		wall(1400, 100, 1400, 460, 'a plastered wall'),
		wall(840, 460, 1100, 460, 'a plastered wall'),
		wall(1170, 460, 1400, 460, 'a plastered wall'),
		wall(1100, 460, 1100, 500, 'the jamb of a doorway'),
		wall(1170, 460, 1170, 500, 'the jamb of a doorway'),

		// The kitchen
		wall(840, 500, 1100, 500, 'a sooty stone wall'),
		wall(1170, 500, 1400, 500, 'a sooty stone wall'),
		wall(1400, 500, 1400, 1000, 'a sooty stone wall, a back door bricked up long ago'),
		wall(840, 1000, 1400, 1000, 'a sooty stone wall'),
		wall(840, 500, 840, 720, 'a sooty stone wall'),
		wall(840, 790, 840, 1000, 'a sooty stone wall'),
		wall(800, 720, 840, 720, 'the jamb of a doorway'),
		wall(800, 790, 840, 790, 'the jamb of a doorway')
	],
	doors: [
		{
			id: 'swords-rest-exit',
			from: { x: 410, y: 1000 },
			to: { x: 490, y: 1000 },
			description: 'the front door of the Sword\'s Rest, a sword painted over it, out to the street',
			state: 'closed',
			leadsTo: streetOf('swords-rest')
		},
		{
			id: 'swords-rest-room-1-door',
			from: { x: 200, y: 460 },
			to: { x: 270, y: 460 },
			description: 'a plank door with a 1 burned into it',
			state: 'open'
		},
		{
			id: 'swords-rest-room-2-door',
			from: { x: 600, y: 460 },
			to: { x: 670, y: 460 },
			description: 'a plank door with a 2 burned into it',
			state: 'open'
		},
		{
			id: 'swords-rest-keeper-door',
			from: { x: 1100, y: 460 },
			to: { x: 1170, y: 460 },
			description: 'a stout door marked "Private"',
			state: 'open'
		},
		{
			id: 'swords-rest-kitchen-door',
			from: { x: 840, y: 720 },
			to: { x: 840, y: 790 },
			description: 'the kitchen door, worn smooth around the latch',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/swords-rest.svg', area: { x: 0, y: 0, width: 1500, height: 1100 } }],
	objects: [
		// The common room
		{
			id: 'swords-rest-bar',
			center: { x: 700, y: 800 },
			width: 40,
			height: 200,
			cover: 3,
			description: 'a bar of heavy oak, notched along its edge by idle knives',
			actions: [{ id: 'drink', label: 'Order an ale', result: 'drinks a mug of honest, cool ale' }]
		},
		{
			id: 'swords-rest-hearth',
			center: { x: 118, y: 750 },
			width: 36,
			height: 120,
			cover: 2,
			description: 'a big stone hearth, a fire crackling'
		},
		{
			id: 'swords-rest-sword',
			center: { x: 122, y: 860 },
			radius: 14,
			cover: 0,
			description: 'a notched longsword hung on two pegs by the hearth: the sword the inn is named for',
			secret: { dc: 14, description: 'a name scratched on the crossguard, "Garrow", and under it "Laid down, not given up"' }
		},
		table('1', 260, 640, 'a round table, a guard\'s helmet upturned on it as a bowl for nuts'),
		table('2', 480, 640, 'a round table with a candle in a bottle'),
		table('3', 260, 860, 'a round table, scored with a game of mill'),
		table('4', 560, 860, 'a round table with three empty mugs'),

		// The guest room west
		bed('1', 135, 200, 'a narrow bed with a straw mattress and a grey blanket'),
		{
			id: 'swords-rest-room-1-chest',
			center: { x: 380, y: 140 },
			width: 50,
			height: 34,
			cover: 2,
			description: 'a plain chest at the foot of the wall',
			openable: true,
			contents: [{ id: 'candle', name: 'Candle Stub', type: 'miscellanea', quantity: 2, weight: 0.1 }]
		},

		// The guest room east
		bed('2', 500, 180, 'a narrow bed, the blanket kicked off'),
		bed('3', 760, 180, 'a narrow bed, neatly made'),
		{
			id: 'swords-rest-room-2-chest',
			center: { x: 630, y: 130 },
			width: 50,
			height: 34,
			cover: 2,
			description: 'a traveller\'s chest with a padlock, initials painted on it: T.V.',
			openable: true,
			locked: true,
			contents: [
				{ id: 'silver-dagger', name: 'Silver Dagger', type: 'weapon', quantity: 1, weight: 1, attackBonus: 1, damage: { count: 1, sides: 4 }, strike: 'slash', price: 30 },
				gold(9)
			]
		},

		// The keeper's room
		bed('4', 1360, 180, 'the keeper\'s bed, a wolfskin over it'),
		{
			id: 'swords-rest-desk',
			center: { x: 1000, y: 140 },
			width: 120,
			height: 40,
			cover: 2,
			description: 'a desk with the inn\'s ledger open on it, every guest in a careful hand',
			secret: { dc: 12, description: 'a note in the ledger: "T.V., room 2, paid a month ahead in Amnian gold, never seen by day"' }
		},
		{
			id: 'swords-rest-strongbox',
			center: { x: 1350, y: 420 },
			width: 50,
			height: 36,
			cover: 2,
			description: 'an iron strongbox bolted to the floor',
			openable: true,
			locked: true,
			contents: [gold(40), { id: 'ruby', name: 'Ruby', type: 'miscellanea', quantity: 1, weight: 0, price: 100 }]
		},

		// The kitchen
		{
			id: 'swords-rest-oven',
			center: { x: 1382, y: 750 },
			width: 36,
			height: 140,
			cover: 3,
			description: 'a bread oven and a fire, a spit across it'
		},
		{
			id: 'swords-rest-worktable',
			center: { x: 1120, y: 750 },
			width: 160,
			height: 60,
			cover: 2,
			description: 'a long worktable, a joint of mutton on it'
		},
		{ id: 'swords-rest-barrel-1', center: { x: 1360, y: 540 }, radius: 16, cover: 2, description: 'a water barrel' },
		{ id: 'swords-rest-barrel-2', center: { x: 1318, y: 540 }, radius: 16, cover: 2, description: 'a barrel of flour' },
		{ id: 'swords-rest-crate', center: { x: 1360, y: 960 }, width: 34, height: 34, cover: 2, description: 'a crate of onions' }
	]
};
