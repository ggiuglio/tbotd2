import type { Cover, GameMap, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Lady Monster's Menagerie, North Ward: a shop of exotic creatures and monster parts. The shop (front door south,
// to the street), full of cages and jars, and the pens behind it for the bigger beasts, behind their own wall
// (see docs/level-design.md). Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'lady-monsters-menagerie';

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

// The floors, for the pencil sketch: the rooms and the passage between them
export const floors: (Rect & {
	floor: 'boards' | 'flagstones' | 'tiles' | 'grass';
})[] = [
	{ x: 100, y: 100, width: 550, height: 400, floor: 'boards' },
	{ x: 650, y: 260, width: 40, height: 80, floor: 'flagstones' },
	{ x: 690, y: 100, width: 310, height: 400, floor: 'flagstones' }
];

export const map: GameMap = {
	width: 1100,
	height: 600,
	walls: [
		// The shop
		...run(100, 100, 650, 100, 'a wall hung with antlers, horns and a stuffed cockatrice in mid-squawk'),
		...run(100, 100, 100, 500, 'a wall covered in hand-lettered price lists and warnings: DO NOT FEED THE STIRGES'),
		...run(100, 500, 650, 500, 'the shop front, its window full of jars and a sleeping blink dog pup', [330, 410]),
		...run(650, 100, 650, 500, 'a thick wall; from behind it come hoots, growls and the scrape of claws', [260, 340]),
		wall(650, 260, 690, 260, 'a passage lined with iron plates, scratched deep'),
		wall(650, 340, 690, 340, 'a passage lined with iron plates, scratched deep'),
		// The pens
		...run(690, 100, 1000, 100, 'a stone wall, iron rings set in it for chains'),
		...run(1000, 100, 1000, 500, 'a stone wall smeared with something that was hopefully mud'),
		...run(690, 500, 1000, 500, 'a stone wall with a drain at its foot'),
		...run(690, 100, 690, 500, 'a stone wall', [260, 340])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 330, y: 500 },
			to: { x: 410, y: 500 },
			description: "the shop door, a bell shaped like a dragon's head over it",
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-pens-gate`,
			from: { x: 690, y: 260 },
			to: { x: 690, y: 340 },
			description: 'a barred iron gate to the pens, standing open',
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
		// The shop
		box('counter', 370, 190, 240, 40, 2, 'a counter of scarred oak, a set of brass scales and a jar of pickled eyes on it'),
		box('cabinet', 130, 150, 40, 80, 3, 'a tall cabinet of jars: teeth, scales and stranger things floating in brine', {
			openable: true,
			locked: true,
			contents: [
				{
					id: 'stirge-proboscis',
					name: 'Stirge Proboscis',
					type: 'miscellanea',
					quantity: 3,
					weight: 0.1
				},
				{
					id: 'basilisk-eye',
					name: 'Basilisk Eye in Brine',
					type: 'miscellanea',
					quantity: 1,
					weight: 1
				}
			]
		}),
		box('cage-1', 140, 280, 60, 60, 2, 'a cage with a pair of flying snakes coiled around a branch'),
		box('cage-2', 140, 400, 60, 60, 2, 'a cage with a pseudodragon asleep on a velvet cushion, a sign: NOT FOR SALE'),
		box('cage-3', 560, 420, 60, 60, 2, 'a cage of giant fire beetles, glowing a warm red'),
		box('cage-4', 590, 150, 40, 40, 1, 'a small hanging cage with a blue songbird that mimics every voice it hears'),
		round('tank-1', 290, 330, 24, 2, 'a glass tank of murky water; a quipper darts at your fingers'),
		round('tank-2', 470, 330, 24, 2, 'a glass tank full of moss, where a tiny crag cat yawns'),
		// The pens
		box('big-cage', 880, 200, 160, 140, 3, 'a great iron cage: an owlbear cub, all feathers and claws, hoots at you hopefully'),
		round('perch', 740, 160, 16, 1, 'a perch with a hooded giant owl on it, turning its head to follow you'),
		box('lizard-pen', 880, 410, 140, 100, 2, 'a low pen of straw where a giant lizard sleeps in a patch of lamplight'),
		round('feed-barrel', 730, 450, 18, 2, 'a barrel of feed: dried fish, grubs and something that still twitches', {
			actions: [
				{
					id: 'feed',
					label: 'Feed the owlbear cub',
					result: 'tosses it a fish; the cub catches it and hoots with delight'
				}
			]
		})
	]
};
