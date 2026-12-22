import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Steam and Steel, North Ward: a smithy run by a dwarf smith and a water genasi who works the steam. The shop
// (front door south, to the street) and the forge east of it, behind its own wall (see docs/level-design.md).
// Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'steam-and-steel';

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
	{ x: 100, y: 100, width: 400, height: 350, floor: 'boards' },
	{ x: 500, y: 190, width: 40, height: 80, floor: 'flagstones' },
	{ x: 540, y: 100, width: 460, height: 350, floor: 'flagstones' }
];

export const map: GameMap = {
	width: 1100,
	height: 550,
	walls: [
		// The shop
		...run(100, 100, 500, 100, 'a wall hung with shields, each one polished to a mirror'),
		...run(100, 100, 100, 450, 'a brick wall lined with racks of blades'),
		...run(100, 450, 500, 450, 'the shop front, a sign of a hammer wreathed in steam above the window', [260, 340]),
		...run(500, 100, 500, 450, 'a brick wall, warm to the touch; the ring of the hammer comes through it', [190, 270]),
		wall(500, 190, 540, 190, 'an arch of blackened brick'),
		wall(500, 270, 540, 270, 'an arch of blackened brick'),
		// The forge
		...run(540, 100, 1000, 100, 'a brick wall black with soot, tongs and hammers hung along it'),
		...run(1000, 100, 1000, 450, 'a brick wall sweating with steam, copper pipes running along it'),
		...run(540, 450, 1000, 450, 'a brick wall with a wide shuttered hatch for deliveries of coal'),
		...run(540, 100, 540, 450, 'a brick wall black with soot', [190, 270])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 260, y: 450 },
			to: { x: 340, y: 450 },
			description: 'the shop door, its iron handle shaped like a hammer',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 900, height: 350 }
		}
	],
	objects: [
		// The shop
		box('counter', 300, 200, 220, 40, 2, 'a counter of oak bound in iron, a tray of rings, buckles and nails on it'),
		box('rack-weapons', 120, 320, 30, 160, 2, 'a rack of swords, axes and spears, each tagged with a price in a neat hand'),
		round('armor-stand', 440, 350, 20, 2, 'an armour stand wearing a gleaming breastplate, a lion etched on it'),
		box('chest', 160, 140, 60, 36, 1, 'a chest of odds and ends from the forge', {
			openable: true,
			contents: [
				{
					id: 'horseshoe',
					name: 'Horseshoe',
					type: 'miscellanea',
					quantity: 4,
					weight: 1
				},
				{
					id: 'iron-spikes',
					name: 'Iron Spikes',
					type: 'miscellanea',
					quantity: 10,
					weight: 0.5
				},
				gold(2)
			]
		}),
		// The forge
		box('forge', 770, 140, 140, 60, 3, 'the forge, its coals glowing white under the bellows', {
			actions: [
				{
					id: 'warm',
					label: 'Warm yourself',
					result: 'stands by the forge; the heat is fierce enough to dry a cloak in moments'
				}
			]
		}),
		round('anvil', 770, 240, 18, 2, 'a great anvil, its face worn bright'),
		box('trough', 900, 250, 30, 100, 1, 'a quenching trough, the water hissing faintly'),
		round('boiler', 930, 390, 40, 4, 'a great copper boiler, hissing and ticking; pipes run from it to the steam hammer'),
		box('steam-hammer', 750, 380, 60, 60, 3, 'a steam hammer as tall as a man, a gnomish contraption of pistons and valves', {
			actions: [
				{
					id: 'pull',
					label: 'Pull the lever',
					result: 'pulls the lever: the hammer comes down with a crash and a cloud of steam'
				}
			]
		}),
		box('coal-bin', 600, 410, 60, 40, 2, 'a bin of coal'),
		box('tool-table', 620, 140, 80, 40, 1, 'a table of tongs, files and half-finished blades')
	]
};
