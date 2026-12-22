import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Jade Dancer, a tavern and festhall in the Southern Ward: one big hall with the bar and the dancing statue,
// the front door south (back to the street), and two rooms east of it, each behind its own wall:
// the dancers' dressing room (north) and a curtained parlour (south)

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs): the rooms and
// the short passages between them
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 100, width: 800, height: 800, floor: 'boards' },
	{ x: 940, y: 100, width: 360, height: 360, floor: 'boards' },
	{ x: 940, y: 500, width: 360, height: 400, floor: 'tiles' },
	{ x: 900, y: 260, width: 40, height: 70, floor: 'boards' },
	{ x: 900, y: 640, width: 40, height: 70, floor: 'boards' }
];
// What lies around the building
export const outside = 'cobbles';

const table = (id: string, x: number, y: number, description: string) => ({
	id: `jade-dancer-table-${id}`,
	center: { x, y },
	radius: 30,
	cover: 2 as const,
	description
});

export const map: GameMap = {
	width: 1400,
	height: 1000,
	walls: [
		// The hall
		wall(100, 100, 900, 100, 'a wall painted with green-robed dancers, the paint flaking'),
		wall(100, 100, 100, 900, 'a panelled wall hung with paper lanterns'),
		wall(100, 900, 460, 900, 'the street front, its windows of green glass'),
		wall(540, 900, 900, 900, 'the street front, its windows of green glass'),
		wall(900, 100, 900, 260, 'a panelled wall behind the bar'),
		wall(900, 330, 900, 640, 'a panelled wall hung with a painted silk of a dancing woman'),
		wall(900, 710, 900, 900, 'a panelled wall'),

		// The short passages east, through the thickness of the wall
		wall(900, 260, 940, 260, 'the jamb of a doorway'),
		wall(900, 330, 940, 330, 'the jamb of a doorway'),
		wall(900, 640, 940, 640, 'the jamb of a doorway'),
		wall(900, 710, 940, 710, 'the jamb of a doorway'),

		// The dressing room
		wall(940, 100, 1300, 100, 'a wall pinned with old playbills'),
		wall(1300, 100, 1300, 460, 'a wall hung with costumes on pegs'),
		wall(940, 460, 1300, 460, 'a plain plastered wall'),
		wall(940, 100, 940, 260, 'a plain plastered wall'),
		wall(940, 330, 940, 460, 'a plain plastered wall'),

		// The parlour
		wall(940, 500, 1300, 500, 'a wall hung with green silk'),
		wall(1300, 500, 1300, 900, 'a wall hung with green silk'),
		wall(940, 900, 1300, 900, 'a shuttered window onto a yard'),
		wall(940, 500, 940, 640, 'a wall hung with green silk'),
		wall(940, 710, 940, 900, 'a wall hung with green silk')
	],
	doors: [
		{
			id: 'jade-dancer-exit',
			from: { x: 460, y: 900 },
			to: { x: 540, y: 900 },
			description: 'the front door of the Jade Dancer, a jade-green dancer painted on it, out to the street',
			state: 'closed',
			leadsTo: streetOf('jade-dancer')
		},
		{
			id: 'jade-dancer-dressing-door',
			from: { x: 940, y: 260 },
			to: { x: 940, y: 330 },
			description: 'a narrow door marked "Dancers only" in chalk',
			state: 'open'
		},
		{
			id: 'jade-dancer-parlour-door',
			from: { x: 940, y: 640 },
			to: { x: 940, y: 710 },
			description: 'a door hung with a heavy green curtain, drawn aside',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/jade-dancer.svg', area: { x: 0, y: 0, width: 1400, height: 1000 } }],
	objects: [
		// The hall
		{
			id: 'jade-dancer-statue',
			center: { x: 500, y: 330 },
			radius: 45,
			cover: 4,
			description:
				'a life-sized statue of a dancing woman carved from green jade, on a round dais; now and then she turns slowly on her toes',
			actions: [
				{
					id: 'watch',
					label: 'Watch her dance',
					result:
						'watches the jade dancer: she rises on her toes, sweeps her arms and spins, light as silk, then is still again'
				}
			],
			secret: { dc: 14, description: 'tiny elven runes worn into the dais, an old charm to make the stone dance at music' }
		},
		{
			id: 'jade-dancer-bar',
			center: { x: 800, y: 220 },
			width: 200,
			height: 40,
			cover: 3,
			description: 'a long bar of dark wood, rings of wine on its top',
			actions: [{ id: 'drink', label: 'Order a cup of wine', result: 'sips a thin, sweet Amnian red: not good, not bad' }]
		},
		{
			id: 'jade-dancer-shelves',
			center: { x: 800, y: 112 },
			width: 180,
			height: 20,
			cover: 1,
			description: 'shelves of bottles and cups behind the bar'
		},
		{
			id: 'jade-dancer-musicians-bench',
			center: { x: 500, y: 150 },
			width: 120,
			height: 30,
			cover: 1,
			description: 'the musicians\' bench, a lute and a drum left on it'
		},
		{
			id: 'jade-dancer-hearth',
			center: { x: 118, y: 480 },
			width: 36,
			height: 100,
			cover: 2,
			description: 'a tiled hearth, a few coals glowing'
		},
		{ id: 'jade-dancer-barrel-1', center: { x: 140, y: 140 }, radius: 16, cover: 2, description: 'a barrel of cheap ale' },
		{ id: 'jade-dancer-barrel-2', center: { x: 140, y: 180 }, radius: 16, cover: 2, description: 'a barrel of watered wine' },
		table('1', 250, 250, 'a round table scattered with dice'),
		{
			...table('2', 250, 480, 'a round table, a forgotten cloak over a stool'),
			secret: { dc: 12, description: 'a few coins in the forgotten cloak', items: [gold(3)] }
		},
		table('3', 720, 480, 'a round table with a vase of paper flowers'),
		table('4', 250, 700, 'a round table, its top carved with names'),
		table('5', 720, 700, 'a round table with half-empty cups'),

		// The dressing room
		{
			id: 'jade-dancer-wardrobe',
			center: { x: 1120, y: 122 },
			width: 160,
			height: 40,
			cover: 3,
			description: 'a long wardrobe of painted wood, stuffed with costumes',
			openable: true,
			contents: [
				{ id: 'silk-veil', name: 'Green Silk Veil', type: 'miscellanea', quantity: 2, weight: 0.1, price: 3 },
				{ id: 'jade-hairpin', name: 'Jade Hairpin', type: 'miscellanea', quantity: 1, weight: 0, price: 15 }
			]
		},
		{
			id: 'jade-dancer-mirror-table',
			center: { x: 1278, y: 280 },
			width: 40,
			height: 100,
			cover: 2,
			description: 'a table with a tall mirror, pots of paint and powder on it'
		},
		{
			id: 'jade-dancer-chest',
			center: { x: 1240, y: 420 },
			width: 60,
			height: 36,
			cover: 2,
			description: 'a small chest painted with dancers, locked with a brass lock',
			openable: true,
			locked: true,
			contents: [gold(22), { id: 'silver-ring', name: 'Silver Ring', type: 'ring', quantity: 1, weight: 0, price: 20 }]
		},

		// The parlour
		{
			id: 'jade-dancer-divan-1',
			center: { x: 1120, y: 525 },
			width: 200,
			height: 40,
			cover: 2,
			description: 'a long divan heaped with green cushions'
		},
		{
			id: 'jade-dancer-divan-2',
			center: { x: 1275, y: 700 },
			width: 40,
			height: 200,
			cover: 2,
			description: 'a long divan heaped with green cushions',
			actions: [{ id: 'lounge', label: 'Lounge', result: 'sinks into the cushions and, for a moment, forgets the road' }]
		},
		{
			id: 'jade-dancer-low-table',
			center: { x: 1120, y: 700 },
			radius: 28,
			cover: 1,
			description: 'a low table with a water pipe and a bowl of dates'
		},
		{ id: 'jade-dancer-brazier', center: { x: 980, y: 860 }, radius: 14, cover: 1, description: 'a brass brazier burning sweet incense' }
	]
};
