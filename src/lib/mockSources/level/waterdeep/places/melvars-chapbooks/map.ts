import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Melvar's Chapbooks and Folios, in the Sea Ward: a crowded bookshop, freestanding cases in rows, a reading
// table and Melvar's counter, and the rare books room north-east, behind its own wall 40 px away.
// The front door, south, leads back to the street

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

const ID = 'melvars-chapbooks';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 540, height: 420, kind: 'boards' },
	{ x: 340, y: 240, width: 120, height: 120, kind: 'carpet' },
	{ x: 640, y: 120, width: 40, height: 60, kind: 'boards' },
	{ x: 680, y: 100, width: 180, height: 220, kind: 'boards' },
	{ x: 700, y: 220, width: 90, height: 80, kind: 'carpet' }
];

export const map: GameMap = {
	width: 960,
	height: 620,
	walls: [
		// The shop
		wall(100, 100, 640, 100, 'shelves of chapbooks to the rafters, a ladder on a rail in front of them'),
		wall(100, 100, 100, 520, 'shelves of folios bound in calf, their spines lettered in gold'),
		...run(100, 520, 640, 520, [[300, 380]], 'a bow window piled with books, the titles faded by the sun'),
		...run(640, 100, 640, 520, [[120, 180]], 'shelves of maps rolled in pigeonholes'),
		wall(640, 120, 680, 120, 'a short passage, a sign: "Rare Books, Ask First"'),
		wall(640, 180, 680, 180, 'a short passage, a sign: "Rare Books, Ask First"'),
		// The rare books room
		wall(680, 100, 860, 100, 'a wall of locked glass-fronted cases'),
		wall(860, 100, 860, 320, 'a small round window of bullseye glass'),
		wall(680, 320, 860, 320, 'a wall of locked glass-fronted cases'),
		...run(680, 100, 680, 320, [[120, 180]], 'a panelled wall')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 300, y: 520 },
			to: { x: 380, y: 520 },
			description: 'the shop door, a bell above it and a sign of an open book',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 960, height: 620 } }],
	objects: [
		{ id: `${ID}-case-1`, center: { x: 190, y: 290 }, width: 30, height: 170, cover: 4, description: 'a freestanding case of chapbooks: romances, ballads and lurid tales of Undermountain' },
		{ id: `${ID}-case-2`, center: { x: 290, y: 290 }, width: 30, height: 170, cover: 4, description: 'a freestanding case of histories and genealogies of the noble houses' },
		{ id: `${ID}-north-case`, center: { x: 380, y: 115 }, width: 200, height: 30, cover: 2, description: 'low shelves of maps and travellers\' accounts' },
		{
			id: `${ID}-reading-table`,
			center: { x: 400, y: 300 },
			radius: 34,
			cover: 1,
			description: 'a round reading table, a lamp and a heap of open books on it',
			secret: {
				dc: 12,
				description: 'a folded note used as a bookmark in "Mazes of the Wizards": "Blue Alley: the dolphin tile is safe, the door at the end is painted"'
			}
		},
		{
			id: `${ID}-counter`,
			center: { x: 540, y: 300 },
			width: 36,
			height: 160,
			cover: 3,
			description: 'a counter stacked with books waiting to be shelved, a ledger and a pot of quills'
		},
		// The rare books room
		{
			id: `${ID}-rare-case`,
			center: { x: 825, y: 210 },
			width: 40,
			height: 140,
			cover: 2,
			description: 'a glass case of rare folios, a spellbook with a broken clasp among them',
			openable: true,
			locked: true,
			contents: [
				{ id: 'spellbook-fragment', name: 'Spellbook Fragment', type: 'miscellanea', quantity: 1, weight: 1 },
				{ id: 'map-of-undermountain', name: 'Map of Undermountain (first level)', type: 'miscellanea', quantity: 1, weight: 0.2 }
			]
		},
		{
			id: `${ID}-armchair`,
			center: { x: 745, y: 265 },
			radius: 20,
			cover: 1,
			description: 'a worn armchair, a moth-eaten blanket over its arm',
			actions: [{ id: 'sit', label: 'Sit and read', result: 'settles in with a book; the street noise fades and an hour slips away' }]
		}
	]
};
