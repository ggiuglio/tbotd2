import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Misty Beard, North Ward: a snug tavern that brews its own stout. The taproom (front door south, to the
// street) and the brewhouse east of it, behind its own wall (see docs/level-design.md).
// Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'misty-beard';

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// A straight wall, west to east or north to south, left open over the gaps given along it, in order
function run(x1: number, y1: number, x2: number, y2: number, description: string, ...gaps: [number, number][]): Wall[] {
	const across = y1 === y2;
	const at = (t: number) => (across ? { x: t, y: y1 } : { x: x1, y: t });
	const walls: Wall[] = [];
	let from = across ? x1 : y1;
	for (const [a, b] of gaps) {
		walls.push({ from: at(from), to: at(a), description });
		from = b;
	}
	walls.push({ from: at(from), to: at(across ? x2 : y2), description });
	return walls;
}

type Extra = Partial<Pick<MapObject, 'openable' | 'locked' | 'contents' | 'trap' | 'secret' | 'actions'>>;
const round = (id: string, x: number, y: number, radius: number, cover: Cover, description: string, extra: Extra = {}): MapObject => ({
	id: `${ID}-${id}`,
	center: { x, y },
	radius,
	cover,
	description,
	...extra
});
const box = (
	id: string,
	x: number,
	y: number,
	width: number,
	height: number,
	cover: Cover,
	description: string,
	extra: Extra = {}
): MapObject => ({
	id: `${ID}-${id}`,
	center: { x, y },
	width,
	height,
	cover,
	description,
	...extra
});

const gold = (quantity: number): Item => ({
	id: 'gold-coin',
	name: 'Gold Coin',
	type: 'miscellanea',
	quantity,
	weight: 0.02
});

// The floors, for the pencil sketch: the rooms and the passage between them
export const floors: (Rect & {
	floor: 'boards' | 'flagstones' | 'tiles' | 'grass';
})[] = [
	{ x: 100, y: 100, width: 600, height: 400, floor: 'boards' },
	{ x: 700, y: 260, width: 40, height: 80, floor: 'flagstones' },
	{ x: 740, y: 100, width: 260, height: 400, floor: 'flagstones' }
];

export const map: GameMap = {
	width: 1100,
	height: 600,
	walls: [
		// The taproom
		...run(100, 100, 700, 100, 'a low wall of dark beams, hop vines dried and hung along it'),
		...run(100, 100, 100, 500, 'a stone wall warm from the hearth'),
		...run(100, 500, 700, 500, 'the front of the tavern, bottle-glass windows glowing amber', [300, 380]),
		...run(700, 100, 700, 500, 'a timber wall; through it comes the smell of malt and the bubbling of the vats', [260, 340]),
		wall(700, 260, 740, 260, 'a short passage, the floor sticky underfoot'),
		wall(700, 340, 740, 340, 'a short passage, the floor sticky underfoot'),
		// The brewhouse
		...run(740, 100, 1000, 100, 'a stone wall beaded with steam'),
		...run(1000, 100, 1000, 500, 'a stone wall, a chute for grain sacks high up in it'),
		...run(740, 500, 1000, 500, 'a stone wall, chalked with the dates each batch was started'),
		...run(740, 100, 740, 500, 'a stone wall beaded with steam', [260, 340])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 300, y: 500 },
			to: { x: 380, y: 500 },
			description: 'the low front door, a carved dwarf with a foaming beard over the lintel',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-brewhouse-door`,
			from: { x: 700, y: 260 },
			to: { x: 700, y: 340 },
			description: 'the brewhouse door, swollen with steam and left open',
			state: 'open'
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 900, height: 400 }
		}
	],
	objects: [
		// The taproom
		box('bar', 420, 175, 260, 40, 2, 'a stout bar of black oak, a row of taps carved like bearded heads along it'),
		box('hearth', 125, 160, 40, 90, 2, 'a stone hearth with a kettle of mulled ale hanging over the coals', {
			actions: [
				{
					id: 'mull',
					label: 'Ladle some mulled ale',
					result: 'ladles out a cup of hot spiced ale; it is very good'
				}
			]
		}),
		box('mug-rack', 660, 175, 30, 100, 2, "a rack of tankards, each with a regular's name scratched on it"),
		round('table-1', 200, 310, 30, 1, 'a round table with a chessboard burned into it'),
		round('table-2', 420, 320, 30, 1, 'a round table, a forgotten pipe still warm on it', {
			secret: {
				dc: 12,
				description: 'a few coins dropped in a crack between the boards under it',
				items: [gold(3)]
			}
		}),
		round('table-3', 600, 330, 30, 1, 'a round table close to the brewhouse door, where it is warmest'),
		round('table-4', 200, 430, 30, 1, 'a round table by the window'),
		// The brewhouse
		round('vat-1', 810, 170, 40, 3, 'a great copper vat of stout, working and muttering to itself'),
		round('vat-2', 920, 170, 40, 3, 'a copper vat of pale ale, its lid steaming'),
		round('mash-tun', 870, 320, 35, 2, 'a wooden mash tun full of sweet-smelling grain'),
		box('sacks', 950, 450, 60, 50, 1, 'sacks of barley and hops from the farms beyond the North Gate'),
		round('cask', 800, 450, 22, 2, 'a cask chalked "Misty Beard Stout, do not touch, H."', {
			actions: [
				{
					id: 'taste',
					label: 'Sneak a taste',
					result: 'sneaks a mouthful of stout: dark, smooth, and it leaves a beard of foam'
				}
			]
		})
	]
};
