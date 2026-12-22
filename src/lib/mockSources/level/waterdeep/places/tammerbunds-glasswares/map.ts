import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Tammerbund's Glasswares, in the Sea Ward: a bright shop full of glass, shelves floor to ceiling, and the
// glassblower's workshop east of it, with its furnace, behind its own wall 40 px away.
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

const ID = 'tammerbunds-glasswares';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 460, height: 340, kind: 'tiles' },
	{ x: 560, y: 120, width: 40, height: 60, kind: 'flagstones' },
	{ x: 600, y: 100, width: 260, height: 340, kind: 'flagstones' }
];

export const map: GameMap = {
	width: 960,
	height: 540,
	walls: [
		// The shop
		wall(100, 100, 560, 100, 'shelves of coloured glass to the ceiling, the light through them dappling the floor'),
		wall(100, 100, 100, 440, 'shelves of bottles, flasks and vials, sorted by size and colour'),
		...run(100, 440, 560, 440, [[200, 280]], 'a great window of clear glass, Tammerbund\'s finest, not a bubble in it'),
		...run(560, 100, 560, 440, [[120, 180]], 'a wall hung with mirrors in glass frames'),
		wall(560, 120, 600, 120, 'a short passage, hot air blowing through it'),
		wall(560, 180, 600, 180, 'a short passage, hot air blowing through it'),
		// The workshop
		wall(600, 100, 860, 100, 'a wall of brick, black with soot above the furnace'),
		wall(860, 100, 860, 440, 'a wall of brick, blowpipes hanging in a rack'),
		wall(600, 440, 860, 440, 'a wall of brick, sacks of sand and potash stacked against it'),
		...run(600, 100, 600, 440, [[120, 180]], 'a wall of brick')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 200, y: 440 },
			to: { x: 280, y: 440 },
			description: 'the shop door, its upper half a panel of stained glass showing a blue bottle',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 960, height: 540 } }],
	objects: [
		{
			id: `${ID}-counter`,
			center: { x: 430, y: 270 },
			width: 40,
			height: 180,
			cover: 3,
			description: 'a counter with a glass top, lenses and spectacles laid out under it'
		},
		{
			id: `${ID}-west-shelves`,
			center: { x: 120, y: 260 },
			width: 30,
			height: 200,
			cover: 2,
			description: 'tall shelves of bottles and flasks, chiming faintly when someone walks past'
		},
		{
			id: `${ID}-north-shelves`,
			center: { x: 270, y: 118 },
			width: 240,
			height: 28,
			cover: 2,
			description: 'shelves of goblets, decanters and a glass ship in full sail'
		},
		{
			id: `${ID}-display`,
			center: { x: 260, y: 280 },
			radius: 34,
			cover: 1,
			description: 'a round table of glass birds, fish and flowers, each a little too lifelike',
			secret: { dc: 15, description: 'one of the glass fish is not glass: a sapphire, hidden among the trinkets by someone in a hurry', items: [{ id: 'sapphire', name: 'Sapphire', type: 'miscellanea', quantity: 1, weight: 0 }] }
		},
		// The workshop
		{
			id: `${ID}-furnace`,
			center: { x: 790, y: 190 },
			radius: 42,
			cover: 4,
			description: 'a domed furnace of firebrick, its glory hole glowing white',
			actions: [{ id: 'warm', label: 'Warm your hands', result: 'holds out their hands and pulls them back fast: the heat is like a dragon\'s breath' }]
		},
		{
			id: `${ID}-bench`,
			center: { x: 700, y: 390 },
			width: 130,
			height: 40,
			cover: 2,
			description: 'a glassblower\'s bench with a marver of polished iron and a pair of jacks'
		},
		{
			id: `${ID}-cullet`,
			center: { x: 825, y: 395 },
			radius: 18,
			cover: 2,
			description: 'a barrel of broken glass to be melted again',
			openable: true,
			contents: [{ id: 'red-glass', name: 'Cut Red Glass "Ruby"', type: 'miscellanea', quantity: 3, weight: 0 }],
			trap: { dc: 10, description: 'jagged shards right to the brim: put a hand in without gloves and bleed' }
		}
	]
};
