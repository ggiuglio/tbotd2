import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Broken Lance, in the Sea Ward by the Field of Triumph: one long taproom of jousters, gladiators and the
// people who bet on them, the bar along the north wall under the broken lance it is named for, a rack of
// lances and an arm-wrestling table. The front door, west, leads back to the street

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

const ID = 'broken-lance';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 760, height: 460, kind: 'boards' },
	{ x: 640, y: 240, width: 120, height: 120, kind: 'sawdust' }
];

export const map: GameMap = {
	width: 960,
	height: 660,
	walls: [
		wall(100, 100, 860, 100, 'a wall of dark beams, a jousting lance snapped in two mounted over the bar'),
		...run(100, 100, 100, 560, [[300, 380]], 'a wall of whitewashed stone, tourney bills pasted over each other'),
		wall(100, 560, 860, 560, 'a wall hung with dented shields, each with a name and a year painted under it'),
		wall(860, 100, 860, 560, 'a wall of dark beams, a window looking over the street to the Field of Triumph')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 100, y: 300 },
			to: { x: 100, y: 380 },
			description: 'the front door of the Broken Lance, studded with old horseshoes for luck',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 960, height: 660 } }],
	objects: [
		{
			id: `${ID}-bar`,
			center: { x: 450, y: 175 },
			width: 260,
			height: 50,
			cover: 3,
			description: 'a scarred bar of oak, notched with every win of the house champion'
		},
		{
			id: `${ID}-barrel-1`,
			center: { x: 820, y: 135 },
			radius: 18,
			cover: 2,
			description: 'a barrel of Amphail ale'
		},
		{
			id: `${ID}-barrel-2`,
			center: { x: 780, y: 130 },
			radius: 16,
			cover: 2,
			description: 'a barrel with its lid loose, a smell of vinegar',
			openable: true,
			contents: [{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 3, weight: 1 }]
		},
		{
			id: `${ID}-arm-table`,
			center: { x: 700, y: 300 },
			radius: 28,
			cover: 1,
			description: 'a squat table for arm wrestling, two pegs to grip and gouges where knuckles hit',
			actions: [{ id: 'wrestle', label: 'Challenge someone to arm wrestle', result: 'grips the peg; a gladiator twice as wide sits down opposite, and the room starts taking bets' }]
		},
		{ id: `${ID}-table-1`, center: { x: 300, y: 320 }, radius: 30, cover: 1, description: 'a round table carved with the names of knights' },
		{ id: `${ID}-table-2`, center: { x: 480, y: 330 }, radius: 30, cover: 1, description: 'a round table sticky with spilled ale' },
		{ id: `${ID}-table-3`, center: { x: 320, y: 470 }, radius: 30, cover: 1, description: 'a round table, a helmet used as a bread bowl on it' },
		{ id: `${ID}-table-4`, center: { x: 540, y: 470 }, radius: 30, cover: 1, description: 'a round table with a chalked tally of wagers' },
		{
			id: `${ID}-lance-rack`,
			center: { x: 840, y: 430 },
			width: 26,
			height: 130,
			cover: 2,
			description: 'a rack of tourney lances, blunted and painted in house colours',
			openable: true,
			contents: [{ id: 'spear', name: 'Spear', type: 'weapon', quantity: 1, weight: 3, reach: 'long', damage: { count: 1, sides: 6 }, strike: 'poke' }]
		},
		{
			id: `${ID}-odds-board`,
			center: { x: 700, y: 545 },
			width: 90,
			height: 16,
			cover: 0,
			description: 'a slate of the odds for the next bouts at the Field of Triumph: "Krenna the Red, 2 to 1"'
		}
	]
};
