import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The House of Wonder, in the Sea Ward: the temple of Mystra, goddess of magic. The nave, pillared, with the
// Font of the Weave before the altar and pews for the faithful, and the library of the aspirants east of it,
// behind its own wall 40 px away. The great door, south, leads back to the street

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

const ID = 'house-of-wonder';

export const floors: Floor[] = [
	{ x: 200, y: 100, width: 800, height: 660, kind: 'marble' },
	{ x: 470, y: 110, width: 260, height: 110, kind: 'dais' },
	{ x: 560, y: 380, width: 80, height: 370, kind: 'carpet' },
	{ x: 1000, y: 140, width: 40, height: 60, kind: 'marble' },
	{ x: 1040, y: 100, width: 280, height: 380, kind: 'boards' }
];

const column = (n: number, x: number, y: number) => ({
	id: `${ID}-column-${n}`,
	center: { x, y },
	radius: 24,
	cover: 4 as const,
	description: 'a column of blue-veined marble, runes climbing it in a spiral that seems to move when not watched'
});

const pew = (n: number, x: number, y: number) => ({
	id: `${ID}-pew-${n}`,
	center: { x, y },
	width: 120,
	height: 22,
	cover: 1 as const,
	description: 'a pew of pale wood, a star of seven points carved on its end'
});

export const map: GameMap = {
	width: 1420,
	height: 860,
	walls: [
		// The nave
		wall(200, 100, 1000, 100, 'a wall of blue stone behind the altar, the seven stars of Mystra glowing faintly in it'),
		wall(200, 100, 200, 760, 'tall windows of blue glass, scenes of the goddess teaching the first wizards'),
		...run(200, 760, 1000, 760, [[560, 640]], 'a wall of white stone, offerings of candles in niches along it'),
		...run(1000, 100, 1000, 760, [[140, 200]], 'tall windows of blue glass, the Weave drawn as a net of stars'),
		wall(1000, 140, 1040, 140, 'a short passage, its walls covered in tiny script'),
		wall(1000, 200, 1040, 200, 'a short passage, its walls covered in tiny script'),
		// The library
		wall(1040, 100, 1320, 100, 'shelves of spellbooks behind a lattice of silver wire'),
		wall(1320, 100, 1320, 480, 'shelves of scrolls in brass cases, each sealed with blue wax'),
		wall(1040, 480, 1320, 480, 'shelves of treatises on the Art, a ladder leaning on them'),
		...run(1040, 100, 1040, 480, [[140, 200]], 'shelves of books, floor to ceiling')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 560, y: 760 },
			to: { x: 640, y: 760 },
			description: 'the great door of the House of Wonder, of pale wood bound in silver, glowing runes in its panels',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-library-door`,
			from: { x: 1040, y: 140 },
			to: { x: 1040, y: 200 },
			description: 'a door of blue glass, open, a rune of silence over it',
			state: 'open'
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 1420, height: 860 } }],
	objects: [
		{
			id: `${ID}-altar`,
			center: { x: 600, y: 160 },
			width: 160,
			height: 50,
			cover: 3,
			description: 'the altar of Mystra, a slab of blue crystal with a ring of seven stars hovering above it',
			actions: [{ id: 'pray', label: 'Pray to Mystra', result: 'bows their head; for a moment the stars above the altar seem to turn and look' }],
			secret: { dc: 16, description: 'the stars do not hover: each hangs on a thread of force fine as spider silk, the work of a mage of great skill' }
		},
		{
			id: `${ID}-font`,
			center: { x: 600, y: 320 },
			radius: 40,
			cover: 2,
			description: 'the Font of the Weave, a basin of silver filled with light instead of water',
			actions: [
				{ id: 'gaze', label: 'Gaze into the font', result: 'looks into the light and sees, just for a heartbeat, a blue alley with a dolphin tile in its floor' },
				{ id: 'touch', label: 'Touch the light', result: 'dips a hand in: it tingles to the elbow, and every hair on the arm stands up' }
			]
		},
		column(1, 360, 260),
		column(2, 360, 420),
		column(3, 360, 580),
		column(4, 840, 260),
		column(5, 840, 420),
		column(6, 840, 580),
		pew(1, 490, 480),
		pew(2, 710, 480),
		pew(3, 490, 560),
		pew(4, 710, 560),
		pew(5, 490, 640),
		pew(6, 710, 640),
		{
			id: `${ID}-offerings`,
			center: { x: 900, y: 720 },
			radius: 20,
			cover: 2,
			description: 'an offering box of silver, its slot shaped like a star',
			trap: { dc: 13, description: 'a faint rune on the lid: a ward that marks with blue light any hand that takes rather than gives' }
		},
		// The library
		{
			id: `${ID}-lectern`,
			center: { x: 1180, y: 280 },
			radius: 22,
			cover: 1,
			description: 'a lectern holding a great tome that turns its own pages, slowly',
			secret: { dc: 14, description: 'a page on wizards\' follies: Blue Alley was made by a wizard named Asmund as a test for apprentices; its last door is a painted one' }
		},
		{
			id: `${ID}-reading-table`,
			center: { x: 1180, y: 410 },
			width: 160,
			height: 50,
			cover: 1,
			description: 'a long reading table, inkwells and crystal lamps along it'
		},
		{
			id: `${ID}-scroll-chest`,
			center: { x: 1285, y: 150 },
			radius: 20,
			cover: 2,
			description: 'a chest of scrolls lent to visitors, a ledger beside it',
			openable: true,
			contents: [
				{ id: 'scroll-of-light', name: 'Scroll of Light', type: 'miscellanea', quantity: 1, weight: 0 },
				{ id: 'treatise-on-wards', name: 'Treatise on Wards', type: 'miscellanea', quantity: 1, weight: 1 }
			]
		}
	]
};
