import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// A Maiden's Tears, North Ward: a quiet, candlelit tavern known for its sad ballads and the weeping fountain it is
// named for. The hall with its stage (front door south, to the street) and a snug east of it, behind its own wall
// (see docs/level-design.md). Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'maidens-tears';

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
	{ x: 100, y: 100, width: 700, height: 450, floor: 'tiles' },
	{ x: 800, y: 190, width: 40, height: 80, floor: 'boards' },
	{ x: 840, y: 100, width: 260, height: 250, floor: 'boards' }
];

export const map: GameMap = {
	width: 1200,
	height: 650,
	walls: [
		// The hall
		...run(100, 100, 800, 100, 'a wall painted with a faded scene of a harbour at dusk, a lone figure on the quay'),
		...run(100, 100, 100, 550, 'a limestone wall lined with candles in iron sconces'),
		...run(100, 550, 800, 550, 'the front of the tavern, tall windows hung with grey curtains', [420, 500]),
		...run(800, 100, 800, 550, 'a limestone wall, a dried wreath of sea lavender hanging on it', [190, 270]),
		wall(800, 190, 840, 190, 'a low archway, smoothed by many shoulders'),
		wall(800, 270, 840, 270, 'a low archway, smoothed by many shoulders'),
		// The snug
		...run(840, 100, 1100, 100, "a panelled wall hung with old ship's lanterns"),
		...run(1100, 100, 1100, 350, 'a panelled wall around a small fireplace'),
		...run(840, 350, 1100, 350, 'a panelled wall'),
		...run(840, 100, 840, 350, 'a panelled wall', [190, 270])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 420, y: 550 },
			to: { x: 500, y: 550 },
			description: 'the front door, a teardrop of blue glass set in it',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 1000, height: 450 }
		}
	],
	objects: [
		// The hall
		box('stage', 450, 150, 240, 70, 1, 'a low stage of dark wood, a stool and a music stand on it'),
		round('fountain', 450, 320, 30, 2, 'a marble fountain: a kneeling maiden whose eyes trickle water into the basin at her feet', {
			actions: [
				{
					id: 'wish',
					label: 'Toss a coin',
					result: 'tosses a coin into the basin; it sinks without a sound'
				}
			],
			secret: {
				dc: 12,
				description: 'coins at the bottom of the basin, wished away by heartbroken patrons',
				items: [gold(5)]
			}
		}),
		box('bar', 190, 330, 44, 220, 2, 'a bar of pale wood, a row of candles burning along it'),
		round('table-1', 330, 260, 28, 1, 'a small round table, a single candle on it'),
		round('table-2', 600, 300, 28, 1, 'a round table with a half-finished glass of pale wine'),
		round('table-3', 620, 440, 28, 1, 'a round table, a handkerchief left folded on it'),
		round('table-4', 330, 440, 28, 1, 'a round table carved with two names inside a heart'),
		// The snug
		box('hearth', 1080, 225, 30, 100, 2, 'a small fireplace, the fire burning low and blue'),
		box('settle', 930, 135, 120, 30, 1, 'a high-backed settle with worn velvet cushions'),
		round('low-table', 960, 250, 26, 1, 'a low table with a black-edged letter on it, unopened')
	]
};
