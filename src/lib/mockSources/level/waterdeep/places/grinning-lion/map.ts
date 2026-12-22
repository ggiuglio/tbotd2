import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Grinning Lion, North Ward: a comfortable tavern for the merchants and retired guards of the ward. The common
// room (front door south, to the street), a gaming room and the storeroom east of it, each behind its own wall
// (see docs/level-design.md). Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'grinning-lion';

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
	{ x: 100, y: 100, width: 700, height: 450, floor: 'boards' },
	{ x: 800, y: 180, width: 40, height: 80, floor: 'boards' },
	{ x: 800, y: 430, width: 40, height: 80, floor: 'flagstones' },
	{ x: 840, y: 100, width: 260, height: 230, floor: 'boards' },
	{ x: 840, y: 370, width: 260, height: 180, floor: 'flagstones' }
];

export const map: GameMap = {
	width: 1200,
	height: 650,
	walls: [
		// The common room
		...run(100, 100, 800, 100, 'a wall of polished oak panels hung with old shields and a pair of crossed spears'),
		...run(100, 100, 100, 550, 'an oak-panelled wall around a broad fireplace'),
		...run(100, 550, 800, 550, 'the front of the tavern, leaded windows on the quiet street', [400, 480]),
		...run(800, 100, 800, 550, 'an oak-panelled wall behind the bar, racks of bottles on it', [180, 260], [430, 510]),
		wall(800, 180, 840, 180, 'an arched doorway hung with a green curtain, tied back'),
		wall(800, 260, 840, 260, 'an arched doorway hung with a green curtain, tied back'),
		wall(800, 430, 840, 430, 'a short passage smelling of beer and sawdust'),
		wall(800, 510, 840, 510, 'a short passage smelling of beer and sawdust'),
		// The gaming room
		...run(840, 100, 1100, 100, 'a wall papered in faded green, a slate of wagers chalked on it'),
		...run(1100, 100, 1100, 330, 'a green-papered wall with a shuttered window'),
		...run(840, 330, 1100, 330, 'a green-papered wall'),
		...run(840, 100, 840, 330, 'a green-papered wall', [180, 260]),
		// The storeroom
		...run(840, 370, 1100, 370, 'a whitewashed stone wall'),
		...run(1100, 370, 1100, 550, "a stone wall with a hatch for the brewer's deliveries, bolted"),
		...run(840, 550, 1100, 550, 'a whitewashed stone wall'),
		...run(840, 370, 840, 550, 'a whitewashed stone wall', [430, 510])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 400, y: 550 },
			to: { x: 480, y: 550 },
			description: 'the front door, a brass lion grinning on its knocker',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-storeroom-door`,
			from: { x: 840, y: 430 },
			to: { x: 840, y: 510 },
			description: 'the storeroom door, propped open with a wedge',
			state: 'open'
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 1000, height: 450 }
		}
	],
	objects: [
		// The common room
		box('bar', 700, 300, 44, 240, 2, 'a long oak bar, polished by years of elbows, a brass rail along its foot'),
		box('shelves', 600, 115, 120, 24, 3, 'shelves of bottles: Tethyrian wine, Amnian brandy and something green from Luskan'),
		box('fireplace', 120, 300, 40, 120, 2, "a broad fireplace, its mantel carved as a lion's head with a wide stone grin", {
			actions: [
				{
					id: 'warm',
					label: 'Warm your hands',
					result: 'warms up by the fire; the stone lion grins down as if it knew a joke'
				}
			]
		}),
		round('table-1', 260, 200, 32, 1, 'a round table with a game of dragonchess left half played'),
		round('table-2', 460, 200, 32, 1, 'a round table, ringed with the marks of a hundred tankards'),
		round('table-3', 260, 420, 32, 1, 'a round table by the window', {
			secret: {
				dc: 13,
				description: 'a coin purse forgotten on the chair, slipped down beside the cushion',
				items: [gold(4)]
			}
		}),
		round('table-4', 480, 400, 32, 1, 'a round table, its top carved with the initials of old caravan guards'),
		// The gaming room
		round('card-table', 970, 215, 40, 1, 'a card table covered in green baize, a few copper pieces still on it'),
		box('sideboard', 1080, 215, 24, 100, 2, 'a sideboard with a decanter on it', {
			openable: true,
			contents: [
				{
					id: 'playing-cards',
					name: 'Deck of Cards',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1
				},
				{
					id: 'wine',
					name: 'Bottle of Wine',
					type: 'miscellanea',
					quantity: 1,
					weight: 2
				},
				{
					id: 'dice',
					name: 'Pair of Bone Dice',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1
				}
			]
		}),
		// The storeroom
		round('keg-1', 1070, 410, 20, 2, 'a keg of brown ale'),
		round('keg-2', 1015, 410, 20, 2, 'a keg of pale ale'),
		round('keg-3', 960, 410, 20, 2, 'a keg of cider from the farms up the Long Road'),
		box('crates', 1060, 515, 50, 50, 2, 'a stack of crates of wine bottles packed in straw'),
		box('sacks', 900, 525, 70, 34, 1, 'sacks of flour and dried beans')
	]
};
