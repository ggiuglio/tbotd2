import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Trollskull Tavern, North Ward: an old tavern on Trollskull Alley, long shut and said to be haunted, now being
// put back in order. The taproom (front door south, to the street), the kitchen and the storeroom east of it,
// each behind its own wall (see docs/level-design.md). Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'trollskull-tavern';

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

// The floors, for the pencil sketch: the rooms and the passages between them
export const floors: (Rect & {
	floor: 'boards' | 'flagstones' | 'tiles' | 'grass';
})[] = [
	{ x: 100, y: 100, width: 600, height: 500, floor: 'boards' },
	{ x: 700, y: 170, width: 40, height: 80, floor: 'boards' },
	{ x: 700, y: 450, width: 40, height: 80, floor: 'flagstones' },
	{ x: 740, y: 100, width: 360, height: 240, floor: 'flagstones' },
	{ x: 740, y: 380, width: 360, height: 220, floor: 'flagstones' }
];

export const map: GameMap = {
	width: 1200,
	height: 700,
	walls: [
		// The taproom
		...run(100, 100, 700, 100, 'a panelled wall, the paint peeling, a pale square where a painting once hung'),
		...run(100, 100, 100, 600, 'a wall of dark timber, freshly patched with new boards'),
		...run(100, 600, 700, 600, 'the front of the tavern, its windows newly glazed and still smeared with putty', [360, 440]),
		...run(700, 100, 700, 600, 'a panelled wall, cobwebs thick in the corners', [170, 250], [450, 530]),
		// To the kitchen: an empty doorway; to the storeroom: a door stuck half open
		wall(700, 170, 740, 170, 'the frame of a doorway, its door long gone'),
		wall(700, 250, 740, 250, 'the frame of a doorway, its door long gone'),
		wall(700, 450, 740, 450, 'a short passage, the plaster cracked'),
		wall(700, 530, 740, 530, 'a short passage, the plaster cracked'),
		// The kitchen
		...run(740, 100, 1100, 100, 'a kitchen wall hung with dented copper pans'),
		...run(1100, 100, 1100, 340, 'a sooty wall behind the stove'),
		...run(740, 340, 1100, 340, 'a whitewashed wall, scrubbed clean in patches'),
		...run(740, 100, 740, 340, 'a whitewashed wall', [170, 250]),
		// The storeroom
		...run(740, 380, 1100, 380, 'a stone wall, damp to the touch'),
		...run(1100, 380, 1100, 600, 'a stone wall with a barred slit of a window'),
		...run(740, 600, 1100, 600, 'a stone wall, a cold draught seeping through it from nowhere'),
		...run(740, 380, 740, 600, 'a stone wall', [450, 530])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 360, y: 600 },
			to: { x: 440, y: 600 },
			description: 'the front door, new hinges on old oak, out to Trollskull Alley',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-storeroom-door`,
			from: { x: 740, y: 450 },
			to: { x: 740, y: 530 },
			description: 'the storeroom door, warped and stuck half open',
			state: 'open'
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 1000, height: 500 }
		}
	],
	objects: [
		// The taproom
		box('bar', 400, 190, 300, 44, 2, 'the long bar, sanded down to fresh wood at one end and still black with grime at the other'),
		box('hearth', 120, 330, 40, 110, 2, 'a great fireplace, cold, a troll skull carved into the mantel above it', {
			actions: [
				{
					id: 'warm',
					label: 'Light a fire',
					result: 'coaxes a small fire to life: for a moment the flames lean towards the room, as if someone had sighed'
				}
			],
			secret: {
				dc: 14,
				description: 'a loose stone at the back of the fireplace, and behind it a small tin box',
				items: [
					gold(25),
					{
						id: 'faded-letter',
						name: 'Faded Love Letter',
						type: 'miscellanea',
						quantity: 1,
						weight: 0.1
					}
				]
			}
		}),
		box('stairs', 160, 540, 90, 60, 1, 'a staircase to the rooms upstairs, its steps rotten and roped off'),
		round('table-1', 260, 320, 30, 1, 'a round table, freshly oiled, the chairs stacked on it'),
		round('table-2', 470, 320, 30, 1, 'a round table; someone has set out four cups on it, neatly, though nobody is drinking'),
		round('table-3', 260, 440, 30, 1, 'a round table with a deep burn mark in the middle'),
		round('table-4', 560, 450, 30, 1, 'a table that was overturned and has been set upright again, one leg splinted'),
		// The kitchen
		box('stove', 1060, 170, 60, 100, 3, 'a big iron stove, cold, a family of mice living in the oven'),
		box('worktable', 900, 230, 140, 60, 1, 'a scarred worktable with a cleaver still stuck in it'),
		box('pantry', 900, 120, 120, 30, 3, 'a pantry cupboard, its doors hanging open', {
			openable: true,
			contents: [
				{
					id: 'rations',
					name: 'Rations',
					type: 'miscellanea',
					quantity: 2,
					weight: 2
				},
				{
					id: 'candle',
					name: 'Candle',
					type: 'miscellanea',
					quantity: 6,
					weight: 0.2
				}
			]
		}),
		round('water-barrel', 790, 300, 18, 2, 'a water barrel, freshly filled'),
		// The storeroom
		round('keg-1', 1070, 415, 20, 2, 'an ale keg, empty and dry as dust'),
		round('keg-2', 1015, 415, 20, 2, 'an ale keg, empty'),
		round('keg-3', 960, 415, 20, 2, 'an ale keg that sloshes: someone tapped it not long ago'),
		box('crates', 1050, 560, 60, 50, 2, 'crates of broken crockery waiting to be thrown out'),
		round('junk', 960, 520, 25, 2, 'a heap of broken chairs and table legs'),
		box('chest', 850, 560, 60, 36, 1, 'an old sea chest with a rusted clasp', {
			openable: true,
			contents: [
				gold(8),
				{
					id: 'tavern-ledger',
					name: 'Old Tavern Ledger',
					type: 'miscellanea',
					quantity: 1,
					weight: 2
				},
				{
					id: 'tin-whistle',
					name: 'Tin Whistle',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.2
				}
			]
		})
	]
};
