import type { GameMap, MapObject, Point, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Blue Alley, in the Sea Ward: an alley painted blue from end to end that is in truth a wizard's maze, every
// turn alike, with harmless-looking things in its dead ends that hide traps and secrets, and a prize at the far
// end. Nobody lives in it. Drawn as a grid: '#' is solid (the backs of houses, garden walls), '.' is open.
// Columns and rows alternate between 40 px of wall and 70 px of lane, so lanes are never reached across a wall
// (see docs/level-design.md). The way in, from the street, is the gap in the bottom row

const MAZE = [
	'###################',
	'#.#.........#...#.#',
	'#.#.#####.#.#.#.#.#',
	'#.#.#...#.#.#.#...#',
	'#.#.#.#.#.#.#.###.#',
	'#.#.#.#...#...#...#',
	'#.#.#.#########.###',
	'#.#.#...#...#...#.#',
	'#.#.###.#.#.#.###.#',
	'#...#.#...#.#.#...#',
	'#.###.#####.#.#.#.#',
	'#.......#...#.#.#.#',
	'#.#######.###.#.#.#',
	'#.........#.....#.#',
	'###.###############'
];

const ID = 'blue-alley';
const ORIGIN = 100;
const WALL = 40;
const LANE = 70;
// The entrance, in the bottom row: its bottom edge is the door to the street
const ENTRANCE = { row: 14, col: 3 };

// Where each row and column starts, in pixels, and how wide it is
const start = (i: number) => ORIGIN + Math.ceil(i / 2) * WALL + Math.floor(i / 2) * LANE;
const size = (i: number) => (i % 2 === 0 ? WALL : LANE);
const open = (row: number, col: number) => MAZE[row]?.[col] === '.';

// What the walls look like, picked by where they are so the alley looks the same everywhere, as it should
const LOOKS = [
	'a wall washed bright blue, the paint fresh as if done this morning',
	'a blue wall, a painted window on it with a painted cat in the sill',
	'the blue back of a house, every door and shutter painted over',
	'a garden wall painted blue, the same chalk arrow on it as the last one'
];

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// The edges between open and solid ground, joined into straight runs; the entrance's bottom edge is the door
function mazeWalls(): Wall[] {
	// Edges by the line they are on: y for those running east to west, x for the others
	const lines = new Map<string, [number, number][]>();
	const add = (key: string, from: number, to: number) => lines.set(key, [...(lines.get(key) ?? []), [from, to]]);
	MAZE.forEach((line, row) =>
		[...line].forEach((_, col) => {
			if (!open(row, col)) return;
			const [x, y, w, h] = [start(col), start(row), size(col), size(row)];
			if (!open(row - 1, col)) add(`h${y}`, x, x + w);
			if (!open(row + 1, col) && !(row === ENTRANCE.row && col === ENTRANCE.col)) add(`h${y + h}`, x, x + w);
			if (!open(row, col - 1)) add(`v${x}`, y, y + h);
			if (!open(row, col + 1)) add(`v${x + w}`, y, y + h);
		})
	);
	const walls: Wall[] = [];
	for (const [key, edges] of lines) {
		const at = Number(key.slice(1));
		edges.sort((a, b) => a[0] - b[0]);
		const runs: [number, number][] = [];
		for (const [from, to] of edges) {
			const last = runs[runs.length - 1];
			if (last && last[1] === from) last[1] = to;
			else runs.push([from, to]);
		}
		for (const [from, to] of runs) {
			const look = LOOKS[(at + from) % LOOKS.length];
			walls.push(key[0] === 'h' ? wall(from, at, to, at, look) : wall(at, from, at, to, look));
		}
	}
	return walls;
}

// What the floor is made of, for the pencil sketch (scripts/waterdeep/places/draw-sea.mjs): every open square
export type Floor = Rect & { kind: string };
export const floors: Floor[] = MAZE.flatMap((line, row) =>
	[...line].flatMap((_, col) =>
		open(row, col) ? [{ x: start(col), y: start(row), width: size(col), height: size(row), kind: 'cobbles' }] : []
	)
);

// A thing at the closed end of a dead end, against the wall, the lane leading up to it free
function deadEnd(row: number, col: number, radius: number): Point {
	const center = { x: start(col) + LANE / 2, y: start(row) + LANE / 2 };
	const away = LANE / 2 - radius - 4;
	if (open(row - 1, col)) return { x: center.x, y: center.y + away };
	if (open(row + 1, col)) return { x: center.x, y: center.y - away };
	if (open(row, col - 1)) return { x: center.x + away, y: center.y };
	return { x: center.x - away, y: center.y };
}

const thing = (name: string, row: number, col: number, radius: number, rest: Omit<MapObject, 'id' | 'center' | 'radius' | 'width' | 'height'>): MapObject => ({
	id: `${ID}-${name}`,
	center: deadEnd(row, col, radius),
	radius,
	...rest
});

const width = start(MAZE[0].length) + ORIGIN;
const height = start(MAZE.length) + ORIGIN;

export const map: GameMap = {
	width,
	height,
	walls: mazeWalls(),
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: start(ENTRANCE.col), y: start(ENTRANCE.row) + WALL },
			to: { x: start(ENTRANCE.col) + LANE, y: start(ENTRANCE.row) + WALL },
			description: 'a blue gate at the mouth of the alley, back to the street; a sign on it: "Enter at your own peril, and do enjoy it"',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width, height } }],
	objects: [
		thing('barrel', 9, 5, 16, {
			cover: 2,
			description: 'a rain barrel painted blue, a brass tap at its foot',
			trap: { dc: 12, description: 'a needle in the tap, smeared with something sticky: a sleeping draught, weak and long gone off' },
			actions: [{ id: 'drink', label: 'Drink from the tap', result: 'drinks: the water is blue, tastes of nothing, and stains the lips blue for a day' }]
		}),
		thing('dolphin', 11, 7, 16, {
			cover: 2,
			description: 'a stone dolphin set in the wall, water trickling from its mouth into a basin',
			secret: { dc: 13, description: 'letters worn into the basin: "Asmund made me. Only the patient find the end. The prize door is a painted one."' }
		}),
		thing('painted-door', 1, 1, 16, {
			cover: 1,
			description: 'a blue door with a brass knocker, set in the wall at the end of the lane',
			trap: { dc: 14, description: 'the knocker is wired to a sack of blue dye on the lintel above' },
			actions: [{ id: 'knock', label: 'Knock on the door', result: 'knocks; a sack bursts overhead and covers them in blue dye, and somewhere a recorded voice laughs' }]
		}),
		thing('bench', 1, 17, 18, {
			cover: 1,
			description: 'a blue bench with a blue cushion, a perfect place to rest after so many turns',
			trap: { dc: 13, description: 'the cushion hides a bladder of cold water that bursts when sat on' },
			secret: {
				dc: 14,
				description: 'a slot under the seat, and in it a small key painted blue',
				items: [{ id: 'blue-alley-key', name: 'Little Blue Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['blue-alley-prize'] }]
			}
		}),
		thing('urn', 13, 11, 16, {
			cover: 2,
			description: 'an urn of blue glazed clay with a heavy lid',
			trap: { dc: 12, description: 'a spring in the lid: whoever lifts it gets their fingers snapped' },
			openable: true,
			contents: [{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 3, weight: 0.02 }]
		}),
		thing('false-prize', 7, 17, 18, {
			cover: 1,
			description: 'a gilded door at the end of the lane, a sign over it: "The Prize"',
			trap: { dc: 15, description: 'a pit under the doormat, its cover a stretched blue cloth; the door is painted on the wall' }
		}),
		thing('prize', 13, 17, 18, {
			cover: 2,
			description: 'a small chest of blue lacquer on a plinth, a silver dolphin on its lid: the end of the maze at last',
			openable: true,
			locked: true,
			contents: [
				{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 50, weight: 0.02 },
				{ id: 'blue-ribbon-of-asmund', name: 'Blue Ribbon of Asmund', type: 'amulet', kind: 'Amulet', quantity: 1, weight: 0, armorClassBonus: 1 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5 }
			]
		})
	]
};
