import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Golden Harp Inn, in the Sea Ward: a common room with the enchanted harp on its dais, the bar along the
// east wall, the kitchen and a guest room behind it, each with its own wall 40 px from the common room's.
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

const ID = 'golden-harp-inn';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 660, height: 500, kind: 'boards' },
	{ x: 370, y: 112, width: 120, height: 120, kind: 'dais' },
	{ x: 760, y: 115, width: 40, height: 60, kind: 'boards' },
	{ x: 760, y: 470, width: 40, height: 60, kind: 'boards' },
	{ x: 800, y: 100, width: 300, height: 230, kind: 'flagstones' },
	{ x: 800, y: 370, width: 300, height: 230, kind: 'boards' },
	{ x: 860, y: 470, width: 120, height: 90, kind: 'carpet' },
	{ x: 250, y: 520, width: 180, height: 70, kind: 'carpet' }
];

export const map: GameMap = {
	width: 1200,
	height: 700,
	walls: [
		// The common room
		wall(100, 100, 760, 100, 'a panelled wall of golden oak, hung with painted lutes and lyres'),
		wall(100, 100, 100, 600, 'a wall of polished oak, a great hearth of white stone set in it'),
		...run(100, 600, 760, 600, [[300, 380]], 'leaded windows looking out on the street, their glass tinted amber'),
		...run(760, 100, 760, 600, [[115, 175], [470, 530]], 'oak panelling behind the bar, racks of bottles from every coast'),
		// The passages east, through both walls
		wall(760, 115, 800, 115, 'a short passage smelling of bread and roast'),
		wall(760, 175, 800, 175, 'a short passage smelling of bread and roast'),
		wall(760, 470, 800, 470, 'a short passage, a lamp burning in a niche'),
		wall(760, 530, 800, 530, 'a short passage, a lamp burning in a niche'),
		// The kitchen
		wall(800, 100, 1100, 100, 'a whitewashed wall hung with copper pans'),
		wall(1100, 100, 1100, 330, 'a whitewashed wall, greasy above the ovens'),
		wall(800, 330, 1100, 330, 'a whitewashed wall with a rack of ladles and knives'),
		...run(800, 100, 800, 330, [[115, 175]], 'a whitewashed wall'),
		// The guest room
		wall(800, 370, 1100, 370, 'a wall papered in gold and green'),
		wall(1100, 370, 1100, 600, 'a tall window over the gardens of the ward, shuttered'),
		wall(800, 600, 1100, 600, 'a wall papered in gold and green, a small painting of the sea on it'),
		...run(800, 370, 800, 600, [[470, 530]], 'a wall papered in gold and green')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 300, y: 600 },
			to: { x: 380, y: 600 },
			description: 'the front door of the Golden Harp, gilded harp strings carved into its panels',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-kitchen-door`,
			from: { x: 800, y: 115 },
			to: { x: 800, y: 175 },
			description: 'a swinging kitchen door, propped open',
			state: 'open'
		},
		{
			id: `${ID}-guest-door`,
			from: { x: 800, y: 470 },
			to: { x: 800, y: 530 },
			description: 'the door of the best guest room, a brass number seven on it',
			state: 'locked',
			lockDC: 13
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 1200, height: 700 } }],
	objects: [
		{
			id: `${ID}-harp`,
			center: { x: 430, y: 172 },
			radius: 22,
			cover: 2,
			description: 'a tall harp of gilded wood, its strings moving on their own and playing a slow sea air',
			actions: [
				{ id: 'listen', label: 'Listen to the harp', result: 'listens: the tune changes to one from home, and the weariness of the road eases' },
				{ id: 'request', label: 'Ask for a song', result: 'names a song; the harp falters, then takes it up, a little better than any bard' }
			],
			secret: { dc: 15, description: 'a rune of Mystra worked into the pillar of the harp, faintly warm: the enchantment is old and was paid for dearly' }
		},
		{
			id: `${ID}-hearth`,
			center: { x: 120, y: 300 },
			width: 40,
			height: 110,
			cover: 2,
			description: 'a great hearth of white stone, a fire of driftwood burning blue and green in it'
		},
		{
			id: `${ID}-bar`,
			center: { x: 680, y: 300 },
			width: 50,
			height: 220,
			cover: 3,
			description: 'a long bar of golden oak, polished like glass, harps inlaid along its front'
		},
		{ id: `${ID}-table-1`, center: { x: 230, y: 330 }, radius: 32, cover: 1, description: 'a round table with a lace cloth and a vase of sea lavender' },
		{ id: `${ID}-table-2`, center: { x: 390, y: 350 }, radius: 32, cover: 1, description: 'a round table set with silver cups' },
		{ id: `${ID}-table-3`, center: { x: 545, y: 230 }, radius: 32, cover: 1, description: 'a round table by the bar, a game of cards left on it' },
		{ id: `${ID}-table-4`, center: { x: 545, y: 440 }, radius: 32, cover: 1, description: 'a round table with the remains of a fine supper' },
		// The kitchen
		{
			id: `${ID}-oven`,
			center: { x: 1062, y: 170 },
			width: 60,
			height: 100,
			cover: 4,
			description: 'a brick bread oven, warm to the touch, loaves cooling on its top'
		},
		{
			id: `${ID}-worktable`,
			center: { x: 940, y: 260 },
			width: 130,
			height: 46,
			cover: 2,
			description: 'a scrubbed worktable, a half-plucked goose and a heap of onions on it'
		},
		{
			id: `${ID}-larder`,
			center: { x: 1075, y: 290 },
			radius: 18,
			cover: 2,
			description: 'a barrel of salted fish with a heavy lid',
			openable: true,
			contents: [{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2 }]
		},
		// The guest room
		{
			id: `${ID}-bed`,
			center: { x: 1045, y: 420 },
			width: 90,
			height: 60,
			cover: 1,
			description: 'a canopied bed with silk pillows, not slept in'
		},
		{
			id: `${ID}-chest`,
			center: { x: 1070, y: 560 },
			radius: 18,
			cover: 2,
			description: "a traveller's chest of red leather, a merchant's mark on its lid",
			openable: true,
			locked: true,
			contents: [
				{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 40, weight: 0.02 },
				{ id: 'silver-comb', name: 'Silver Comb', type: 'miscellanea', quantity: 1, weight: 0.2 },
				{ id: 'letter-of-credit', name: 'Letter of Credit', type: 'miscellanea', quantity: 1, weight: 0 }
			]
		},
		{
			id: `${ID}-desk`,
			center: { x: 920, y: 400 },
			width: 80,
			height: 34,
			cover: 1,
			description: 'a writing desk, a quill and a half-written letter on it',
			secret: {
				dc: 12,
				description: 'a small brass key under the blotter; the letter, to a cousin in Baldur\'s Gate, complains of the harp playing all night',
				items: [{ id: 'golden-harp-inn-chest-key', name: 'Small Brass Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['golden-harp-inn-chest'] }]
			}
		}
	]
};
