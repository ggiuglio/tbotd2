import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Aurora's Realms Shop on the Street of the Singing Dolphin, in the Sea Ward: a counter where anything in the
// great catalogue can be ordered, a lectern with the catalogue chained to it, samples on the shelves, and the
// storeroom east behind its own wall 40 px away. The front door, south, leads back to the street

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// A straight wall with doorways in it: the gaps, as [from, to] along it, west to east or north to south
function run(x1: number, y1: number, x2: number, y2: number, gaps: [number, number][], description: string): Wall[] {
	const horizontal = y1 === y2;
	const cuts = [horizontal ? x1 : y1, ...gaps.flat(), horizontal ? x2 : y2];
	const walls: Wall[] = [];
	for (let i = 0; i < cuts.length; i += 2) {
		if (cuts[i + 1] <= cuts[i]) continue;
		walls.push(horizontal ? wall(cuts[i], y1, cuts[i + 1], y1, description) : wall(x1, cuts[i], x1, cuts[i + 1], description));
	}
	return walls;
}

// What the floor is made of, for the pencil sketch (scripts/waterdeep/places/draw-sea.mjs)
export type Floor = Rect & { kind: string };

const ID = 'aurora-sea';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 500, height: 380, kind: 'tiles' },
	{ x: 600, y: 400, width: 40, height: 60, kind: 'boards' },
	{ x: 640, y: 100, width: 220, height: 380, kind: 'boards' },
	{ x: 180, y: 380, width: 140, height: 90, kind: 'carpet' }
];

export const map: GameMap = {
	width: 960,
	height: 580,
	walls: [
		// The shop
		wall(100, 100, 600, 100, 'shelves of samples: boots, lanterns, a folded tent, a stuffed owlbear cub with a price tag'),
		wall(100, 100, 100, 480, 'a wall painted with a map of Faerûn, little flags pinned where orders have been sent'),
		...run(100, 480, 600, 480, [[200, 280]], 'a bow window on the Street of the Singing Dolphin, a dolphin of painted tin over it'),
		...run(600, 100, 600, 480, [[400, 460]], 'a wall of pigeonholes stuffed with order slips'),
		wall(600, 400, 640, 400, 'a short passage between the shop and the storeroom'),
		wall(600, 460, 640, 460, 'a short passage between the shop and the storeroom'),
		// The storeroom
		wall(640, 100, 860, 100, 'a brick wall, crates stacked to the rafters'),
		wall(860, 100, 860, 480, 'a loading door, barred, onto a back lane'),
		wall(640, 480, 860, 480, 'a brick wall, a chalked list of deliveries on it'),
		...run(640, 100, 640, 480, [[400, 460]], 'a brick wall')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 200, y: 480 },
			to: { x: 280, y: 480 },
			description: 'the shop door, a bell on a spring above it and "Aurora\'s Realms" in gold letters on the glass',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-store-door`,
			from: { x: 640, y: 400 },
			to: { x: 640, y: 460 },
			description: 'a plain door marked "Staff Only", propped open with a crate',
			state: 'open'
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 960, height: 580 } }],
	objects: [
		{
			id: `${ID}-counter`,
			center: { x: 470, y: 270 },
			width: 40,
			height: 230,
			cover: 3,
			description: 'a long counter of polished walnut, order forms and a brass bell on it',
			actions: [{ id: 'ring', label: 'Ring the bell', result: 'rings the bell; a cheerful "with you in a moment!" comes from somewhere' }]
		},
		{
			id: `${ID}-catalogue`,
			center: { x: 300, y: 250 },
			radius: 20,
			cover: 1,
			description: 'a lectern with the great catalogue of Aurora\'s Realms chained to it, a thousand pages thick',
			actions: [
				{ id: 'browse', label: 'Browse the catalogue', result: 'leafs through: folding boats, self-heating kettles, a "genuine" wand of wonder (back-ordered)' }
			],
			secret: { dc: 13, description: 'a page torn out under "Locks and Traps": the alley maze maker\'s own lockbox, sold to a buyer in the Sea Ward' }
		},
		{
			id: `${ID}-shelves`,
			center: { x: 250, y: 125 },
			width: 240,
			height: 30,
			cover: 2,
			description: 'shelves of sample goods, each with a little card and an order number'
		},
		{ id: `${ID}-mannequin`, center: { x: 150, y: 300 }, radius: 18, cover: 2, description: 'a wooden mannequin in a travelling cloak, a backpack and every pouch the catalogue sells' },
		// The storeroom
		{ id: `${ID}-crates`, center: { x: 700, y: 160 }, width: 80, height: 80, cover: 4, description: 'crates stamped with the arms of Aurora\'s Realms, waiting for delivery' },
		{ id: `${ID}-parcels`, center: { x: 810, y: 170 }, width: 60, height: 100, cover: 2, description: 'a rack of parcels wrapped in brown paper, each with a name on it' },
		{
			id: `${ID}-returns`,
			center: { x: 810, y: 330 },
			radius: 20,
			cover: 2,
			description: 'a chest marked "Returns"',
			openable: true,
			contents: [
				{ id: 'everburning-candle', name: 'Candle That Never Lights', type: 'miscellanea', quantity: 1, weight: 0.5 },
				{ id: 'compass', name: 'Compass (points south)', type: 'miscellanea', quantity: 1, weight: 0.5 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5 }
			]
		}
	]
};
