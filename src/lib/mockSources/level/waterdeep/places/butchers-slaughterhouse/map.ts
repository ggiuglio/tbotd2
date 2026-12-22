import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The slaughterhouse of the Guild of Butchers, in the Field Ward: the killing floor, with the cart door south onto
// the street; east of it, each behind its own wall, the smokehouse and the yard of the tannery vats

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The rooms and their floors, for the pencil background: scripts/waterdeep/places/draw-trades.mjs
export const rooms: (Rect & { floor: string })[] = [
	{ x: 100, y: 100, width: 800, height: 700, floor: 'flagstones' },
	{ x: 900, y: 200, width: 40, height: 70, floor: 'flagstones' },
	{ x: 900, y: 600, width: 40, height: 70, floor: 'dirt' },
	{ x: 940, y: 100, width: 360, height: 350, floor: 'flagstones' },
	{ x: 940, y: 490, width: 660, height: 560, floor: 'dirt' }
];

export const marks = [
	{ kind: 'gutter', x: 120, y: 600, width: 760, height: 14 },
	{ kind: 'drain', x: 300, y: 607 },
	{ kind: 'drain', x: 600, y: 607 },
	{ kind: 'blood', x: 300, y: 560, rx: 30, ry: 16 },
	{ kind: 'blood', x: 600, y: 560, rx: 26, ry: 14 },
	{ kind: 'blood', x: 470, y: 400, rx: 20, ry: 10 },
	{ kind: 'blood', x: 760, y: 700, rx: 16, ry: 9 },
	{ kind: 'straw', x: 220, y: 720, rx: 60, ry: 30, count: 40 },
	{ kind: 'stain', x: 1180, y: 770, rx: 60, ry: 30, o: 0.12 },
	{ kind: 'stain', x: 1450, y: 980, rx: 50, ry: 25, o: 0.12 },
	{ kind: 'blood', x: 1390, y: 560, rx: 14, ry: 8 }
];

export const map: GameMap = {
	width: 1700,
	height: 1150,
	walls: [
		// The killing floor
		wall(100, 100, 900, 100, 'a wall of stone tiles streaked rust-brown, rows of iron hooks along it'),
		wall(100, 100, 100, 800, 'a wall of stone tiles, a rack of saws and cleavers hung along it'),
		wall(100, 800, 400, 800, 'a stone wall, a guild notice of prices nailed to it'),
		wall(480, 800, 900, 800, 'a stone wall, black with flies'),
		wall(900, 100, 900, 200, 'a stone wall'),
		wall(900, 270, 900, 600, 'a stone wall, sluice gates at its foot'),
		wall(900, 670, 900, 800, 'a stone wall'),
		wall(900, 200, 940, 200, 'the jamb of the smokehouse door, black with soot'),
		wall(900, 270, 940, 270, 'the jamb of the smokehouse door'),
		wall(900, 600, 940, 600, 'the jamb of the yard door'),
		wall(900, 670, 940, 670, 'the jamb of the yard door'),

		// The smokehouse
		wall(940, 100, 1300, 100, 'a brick wall caked with tar and soot'),
		wall(1300, 100, 1300, 450, 'a brick wall, warm to the touch'),
		wall(940, 450, 1300, 450, 'a brick wall caked with soot'),
		wall(940, 100, 940, 200, 'a brick wall'),
		wall(940, 270, 940, 450, 'a brick wall'),

		// The tannery yard
		wall(940, 490, 1600, 490, 'a fence of tarred boards, the Trollwall looming over it'),
		wall(1600, 490, 1600, 1050, 'a fence of tarred boards, the stink pooling against it'),
		wall(940, 1050, 1600, 1050, 'a fence of tarred boards, a gate chained shut onto the river lane'),
		wall(940, 490, 940, 600, 'a fence of tarred boards'),
		wall(940, 670, 940, 1050, 'a fence of tarred boards')
	],
	doors: [
		{
			id: 'butchers-slaughterhouse-exit',
			from: { x: 400, y: 800 },
			to: { x: 480, y: 800 },
			description: 'the cart door onto the street, stained to the height of a cow',
			state: 'closed',
			leadsTo: streetOf('butchers-slaughterhouse')
		},
		{ id: 'butchers-slaughterhouse-smokehouse-door', from: { x: 900, y: 200 }, to: { x: 900, y: 270 }, description: 'an iron door, warm and open', state: 'open' },
		{ id: 'butchers-slaughterhouse-yard-door', from: { x: 900, y: 600 }, to: { x: 900, y: 670 }, description: 'a door out to the yard, open for the air', state: 'open' }
	],
	backgrounds: [{ src: '/maps/waterdeep/places/butchers-slaughterhouse.svg', area: { x: 0, y: 0, width: 1700, height: 1150 } }],
	objects: [
		// The killing floor
		{
			id: 'butchers-slaughterhouse-hook-rail-1',
			center: { x: 300, y: 230 },
			width: 300,
			height: 24,
			cover: 2,
			description: 'an iron rail of hooks, sides of beef hanging from it'
		},
		{
			id: 'butchers-slaughterhouse-hook-rail-2',
			center: { x: 680, y: 230 },
			width: 300,
			height: 24,
			cover: 2,
			description: 'an iron rail of hooks, pig carcasses swaying on it'
		},
		{
			id: 'butchers-slaughterhouse-block-1',
			center: { x: 300, y: 450 },
			width: 80,
			height: 80,
			cover: 2,
			description: 'a killing block of oak, worn into a hollow, a pole-axe leaning on it'
		},
		{
			id: 'butchers-slaughterhouse-block-2',
			center: { x: 600, y: 450 },
			width: 80,
			height: 80,
			cover: 2,
			description: 'a butchering block, a cleaver standing in it'
		},
		{
			id: 'butchers-slaughterhouse-trough',
			center: { x: 450, y: 660 },
			width: 200,
			height: 30,
			cover: 1,
			description: 'a stone trough of bloody water, where the offal is washed'
		},
		{
			id: 'butchers-slaughterhouse-knife-rack',
			center: { x: 113, y: 450 },
			width: 16,
			height: 100,
			cover: 0,
			description: 'a rack of knives, saws and cleavers',
			openable: true,
			contents: [
				{ id: 'cleaver', name: 'Cleaver', type: 'weapon', quantity: 2, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' },
				{ id: 'butchers-saw', name: "Butcher's Saw", type: 'miscellanea', quantity: 1, weight: 3 }
			]
		},
		{
			id: 'butchers-slaughterhouse-salt-barrel',
			center: { x: 860, y: 760 },
			radius: 20,
			cover: 2,
			description: 'a barrel of coarse salt',
			openable: true,
			contents: [{ id: 'salt', name: 'Sack of Salt', type: 'miscellanea', quantity: 2, weight: 5 }]
		},
		{
			id: 'butchers-slaughterhouse-desk',
			center: { x: 800, y: 470 },
			width: 70,
			height: 40,
			cover: 1,
			description: "the guild tally-master's desk, a ledger open on it",
			actions: [
				{
					id: 'read',
					label: 'Read the ledger',
					result:
						'reads columns of cattle, pigs and sheep, and in the margin, in a shaky hand: "3 carts short this tenday. Again." and "Gutters paid — 20 gp. Robbery."'
				}
			],
			secret: { dc: 14, description: 'a purse taped under the desk, the guild\'s protection money', items: [gold(20)] }
		},

		// The smokehouse
		{
			id: 'butchers-slaughterhouse-smoker',
			center: { x: 1120, y: 300 },
			width: 140,
			height: 70,
			cover: 2,
			description: 'a smouldering pit of oak chips under an iron grate, the smoke thick enough to chew'
		},
		{
			id: 'butchers-slaughterhouse-hook-rail-3',
			center: { x: 1120, y: 140 },
			width: 280,
			height: 24,
			cover: 1,
			description: 'a rail of hams and sausages, going dark in the smoke'
		},
		{
			id: 'butchers-slaughterhouse-crate',
			center: { x: 1255, y: 410 },
			width: 40,
			height: 40,
			cover: 2,
			description: 'a crate of smoked sausages, packed for the market',
			openable: true,
			contents: [{ id: 'smoked-sausage', name: 'Smoked Sausage', type: 'miscellanea', quantity: 6, weight: 0.5 }]
		},

		// The tannery yard
		{ id: 'butchers-slaughterhouse-vat-1', center: { x: 1100, y: 640 }, radius: 45, cover: 2, description: 'a tanning vat of stinking lime, hides soaking in it' },
		{ id: 'butchers-slaughterhouse-vat-2', center: { x: 1260, y: 640 }, radius: 45, cover: 2, description: 'a tanning vat of brown bark liquor' },
		{
			id: 'butchers-slaughterhouse-vat-3',
			center: { x: 1420, y: 640 },
			radius: 45,
			cover: 2,
			description: 'a tanning vat of foul, dark water, the hides in it lumpy',
			secret: {
				dc: 15,
				description: 'something at the bottom that is not a hide: a man\'s boot, and a guild badge of the cart drivers'
			}
		},
		{ id: 'butchers-slaughterhouse-vat-4', center: { x: 1100, y: 880 }, radius: 45, cover: 2, description: 'a tanning vat, half empty' },
		{ id: 'butchers-slaughterhouse-vat-5', center: { x: 1260, y: 880 }, radius: 45, cover: 2, description: 'a tanning vat of yellow scum' },
		{
			id: 'butchers-slaughterhouse-hide-rack',
			center: { x: 1540, y: 820 },
			width: 30,
			height: 260,
			cover: 2,
			description: 'a drying rack hung with scraped hides'
		},
		{
			id: 'butchers-slaughterhouse-bale',
			center: { x: 1420, y: 980 },
			width: 80,
			height: 50,
			cover: 3,
			description: 'a bale of finished leather, tied with twine'
		}
	]
};
