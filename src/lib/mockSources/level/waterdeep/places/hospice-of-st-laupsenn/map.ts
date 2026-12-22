import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Hospice of St. Laupsenn, North Ward: a house of Ilmater, god of endurance, where the sick and hurt are tended.
// The hall with its shrine (front door south, to the street), the sick ward north of it and the apothecary east
// of it, each behind its own wall (see docs/level-design.md). Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'hospice-of-st-laupsenn';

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

const cot = (id: string, x: number, y: number, description: string) => box(id, x, y, 70, 36, 1, description);

// The floors, for the pencil sketch: the rooms and the passages between them
export const floors: (Rect & {
	floor: 'boards' | 'flagstones' | 'tiles' | 'grass';
})[] = [
	{ x: 100, y: 100, width: 700, height: 350, floor: 'boards' },
	{ x: 260, y: 450, width: 80, height: 40, floor: 'flagstones' },
	{ x: 100, y: 490, width: 400, height: 260, floor: 'flagstones' },
	{ x: 500, y: 580, width: 40, height: 80, floor: 'flagstones' },
	{ x: 540, y: 490, width: 260, height: 260, floor: 'tiles' }
];

export const map: GameMap = {
	width: 900,
	height: 850,
	walls: [
		// The sick ward
		...run(100, 100, 800, 100, 'a whitewashed wall under a row of high windows, open to the air'),
		...run(100, 100, 100, 450, 'a whitewashed wall, a pair of bound hands painted on it in red'),
		...run(100, 450, 800, 450, 'a whitewashed wall', [260, 340]),
		...run(800, 100, 800, 450, 'a whitewashed wall hung with bundles of drying herbs'),
		wall(260, 450, 260, 490, 'a wide archway, so cots can be carried through'),
		wall(340, 450, 340, 490, 'a wide archway, so cots can be carried through'),
		// The hall
		...run(100, 490, 500, 490, 'a plain stone wall', [260, 340]),
		...run(100, 490, 100, 750, 'a stone wall around the shrine of Ilmater'),
		...run(100, 750, 500, 750, 'the front of the hospice, a sign of two hands bound with red cord above the door', [260, 340]),
		...run(500, 490, 500, 750, 'a plain stone wall', [580, 660]),
		wall(500, 580, 540, 580, 'a short passage smelling of camphor'),
		wall(500, 660, 540, 660, 'a short passage smelling of camphor'),
		// The apothecary
		...run(540, 490, 800, 490, 'a tiled wall'),
		...run(800, 490, 800, 750, 'a tiled wall behind shelves of jars'),
		...run(540, 750, 800, 750, 'a tiled wall'),
		...run(540, 490, 540, 750, 'a tiled wall', [580, 660])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 260, y: 750 },
			to: { x: 340, y: 750 },
			description: 'the hospice door, painted red, a pull-bell beside it for the night',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-apothecary-door`,
			from: { x: 540, y: 580 },
			to: { x: 540, y: 660 },
			description: 'the apothecary door, propped open for the air',
			state: 'open'
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 700, height: 650 }
		}
	],
	objects: [
		// The sick ward
		cot('cot-1', 180, 135, 'a cot with clean linen, empty'),
		cot('cot-2', 300, 135, 'a cot where a carter with a splinted leg is mending'),
		cot('cot-3', 420, 135, 'a cot where an old woman sleeps, breathing easy'),
		cot('cot-4', 540, 135, 'a cot with clean linen, empty'),
		cot('cot-5', 660, 135, 'a cot with a feverish sailor, a damp cloth on his brow'),
		cot('cot-6', 160, 415, 'a cot with clean linen, empty'),
		cot('cot-7', 440, 415, 'a cot where a young Watch officer nurses a bandaged arm, asleep'),
		cot('cot-8', 560, 415, 'a cot with clean linen, empty'),
		cot('cot-9', 680, 415, 'a cot stripped bare and freshly scrubbed'),
		box('medicine-table', 450, 280, 120, 50, 1, 'a table of basins, bandages and bottles of tincture'),
		// The hall
		box(
			'shrine',
			125,
			620,
			40,
			80,
			2,
			'a shrine of Ilmater: a pair of hands bound at the wrist in red cord, carved in wood worn smooth by touching',
			{
				actions: [
					{
						id: 'pray',
						label: 'Pray to Ilmater',
						result: 'kneels and prays; the aches of the road ease a little'
					}
				]
			}
		),
		box('bench', 430, 515, 100, 24, 1, 'a long bench for those who wait'),
		box('donation-box', 450, 700, 30, 24, 2, 'a donation box: FOR THOSE WHO CANNOT PAY', {
			openable: true,
			contents: [gold(6)]
		}),
		// The apothecary
		box('shelves', 780, 620, 30, 200, 3, 'shelves of jars: willow bark, comfrey, poppy, honey', {
			openable: true,
			contents: [
				{
					id: 'bandages',
					name: 'Roll of Bandages',
					type: 'miscellanea',
					quantity: 3,
					weight: 0.5
				},
				{
					id: 'herbs',
					name: 'Pouch of Healing Herbs',
					type: 'miscellanea',
					quantity: 2,
					weight: 0.2
				}
			]
		}),
		box('worktable', 650, 560, 120, 40, 1, 'a worktable with a mortar and pestle and a half-ground paste'),
		round('still', 620, 700, 22, 2, 'a copper still, slowly dripping a clear spirit for cleaning wounds')
	]
};
