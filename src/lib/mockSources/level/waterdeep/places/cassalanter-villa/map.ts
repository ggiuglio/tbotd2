import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Cassalanter Villa, North Ward: the house of the noble Cassalanter family. The entrance hall (front door south,
// to the street), the reception room west of it, the steward's office east of it behind a locked door, and the
// garden court north of it, each behind its own wall (see docs/level-design.md).
// Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'cassalanter-villa';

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

const tree = (id: string, x: number, y: number, description: string) => round(id, x, y, 30, 4, description);

// The floors, for the pencil sketch: the rooms and the passages between them
export const floors: (Rect & {
	floor: 'boards' | 'flagstones' | 'tiles' | 'grass';
})[] = [
	{ x: 500, y: 100, width: 800, height: 560, floor: 'grass' },
	{ x: 640, y: 660, width: 120, height: 40, floor: 'tiles' },
	{ x: 500, y: 700, width: 400, height: 300, floor: 'tiles' },
	{ x: 460, y: 800, width: 40, height: 80, floor: 'boards' },
	{ x: 100, y: 500, width: 360, height: 500, floor: 'boards' },
	{ x: 900, y: 800, width: 40, height: 80, floor: 'boards' },
	{ x: 940, y: 700, width: 360, height: 300, floor: 'boards' }
];

export const map: GameMap = {
	width: 1400,
	height: 1100,
	walls: [
		// The garden court, open to the sky
		...run(500, 100, 1300, 100, 'a high garden wall of pale limestone, climbing roses trained along it'),
		...run(500, 100, 500, 660, 'a limestone garden wall, ivy clipped neat as a beard'),
		...run(1300, 100, 1300, 660, 'a limestone garden wall, a row of espaliered pears along it'),
		...run(500, 660, 1300, 660, 'the back of the house, tall windows looking on the garden', [640, 760]),
		wall(640, 660, 640, 700, 'a marble arch, carved with the Cassalanter arms'),
		wall(760, 660, 760, 700, 'a marble arch, carved with the Cassalanter arms'),
		// The entrance hall
		...run(500, 700, 900, 700, 'a wall of polished limestone', [640, 760]),
		...run(500, 700, 500, 1000, 'a wall hung with portraits of Cassalanters, all with the same cool smile', [800, 880]),
		...run(500, 1000, 900, 1000, 'the front of the villa, its tall windows framed in carved stone', [660, 740]),
		...run(900, 700, 900, 1000, 'a wall hung with a tapestry of a hunting party', [800, 880]),
		wall(460, 800, 500, 800, 'a doorway with gilded mouldings'),
		wall(460, 880, 500, 880, 'a doorway with gilded mouldings'),
		wall(900, 800, 940, 800, 'a doorway, its frame plain and dark'),
		wall(900, 880, 940, 880, 'a doorway, its frame plain and dark'),
		// The reception room
		...run(100, 500, 460, 500, 'a wall papered in blue silk, a great mirror in a gilt frame on it'),
		...run(100, 500, 100, 1000, 'a wall papered in blue silk, the portrait of a stern lord over a cold fireplace'),
		...run(100, 1000, 460, 1000, 'a wall of tall windows with velvet curtains drawn half across'),
		...run(460, 500, 460, 1000, 'a wall papered in blue silk', [800, 880]),
		// The steward's office
		...run(940, 700, 1300, 700, "a panelled wall with a map of the family's holdings, pins in it"),
		...run(1300, 700, 1300, 1000, 'a panelled wall, a narrow barred window in it'),
		...run(940, 1000, 1300, 1000, 'a panelled wall, oddly warm to the touch near the floor'),
		...run(940, 700, 940, 1000, 'a panelled wall', [800, 880])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 660, y: 1000 },
			to: { x: 740, y: 1000 },
			description: 'the great front door of the villa, black oak with a silver knocker in the shape of a sun',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-reception-door`,
			from: { x: 460, y: 800 },
			to: { x: 460, y: 880 },
			description: 'a pair of white doors with gilded handles, open on the reception room',
			state: 'open'
		},
		// The steward has the key
		{
			id: `${ID}-office-door`,
			from: { x: 940, y: 800 },
			to: { x: 940, y: 880 },
			description: "the door of the steward's office, dark oak with a heavy lock",
			state: 'locked',
			lockDC: 15,
			breakDC: 20
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 1200, height: 900 }
		}
	],
	objects: [
		// The garden court
		round('fountain', 900, 380, 60, 3, 'a fountain of white marble: a sunburst over three leaping dolphins, the water clear and cold', {
			actions: [
				{
					id: 'drink',
					label: 'Drink from the fountain',
					result: 'drinks; the water is cold and tastes faintly of copper'
				}
			]
		}),
		tree('tree-1', 620, 200, 'a pear tree heavy with fruit'),
		tree('tree-2', 1180, 200, 'a dark cypress, clipped into a spire'),
		tree('tree-3', 620, 560, 'a flowering almond tree'),
		tree('tree-4', 1180, 560, 'a dark cypress, clipped into a spire'),
		box('hedge', 900, 170, 240, 30, 2, "a low box hedge clipped into the shape of the family's crest"),
		box('bench-1', 760, 380, 24, 80, 1, 'a marble bench, warm from the sun'),
		box('bench-2', 1040, 380, 24, 80, 1, 'a marble bench, a book of prayers left on it'),
		// The entrance hall
		round('bust-1', 560, 750, 16, 2, 'a marble bust of a Cassalanter lord, his nose chipped'),
		round('bust-2', 840, 750, 16, 2, 'a marble bust of a Cassalanter lady, her eyes oddly worn, as if often touched'),
		box('hall-table', 700, 860, 100, 40, 1, 'a marble side table with a silver tray for calling cards, a few cards on it'),
		// The reception room
		box('settee-1', 280, 620, 120, 40, 1, 'a settee upholstered in blue velvet'),
		box('settee-2', 280, 880, 120, 40, 1, 'a settee upholstered in blue velvet, a cushion embroidered with two small hands'),
		box('low-table', 280, 750, 100, 50, 1, 'a low table of inlaid wood with a silver tea service'),
		box('harpsichord', 160, 750, 50, 100, 2, "a painted harpsichord, its lid open on a children's song"),
		box('cabinet', 420, 580, 40, 100, 3, 'a glass-fronted cabinet of silver plate and crystal', {
			openable: true,
			locked: true,
			contents: [
				{
					id: 'silver-goblet',
					name: 'Silver Goblet',
					type: 'miscellanea',
					quantity: 2,
					weight: 1
				},
				{
					id: 'crystal-decanter',
					name: 'Crystal Decanter',
					type: 'miscellanea',
					quantity: 1,
					weight: 2
				}
			]
		}),
		// The steward's office
		box('desk', 1120, 800, 140, 60, 1, 'a broad desk, ledgers and letters squared neatly on it', {
			secret: {
				dc: 15,
				description:
					'a hidden drawer, and in it a contract on vellum sealed in red wax with a sigil of three triangles: a bargain with the Lord of the Ninth Hell, signed by Victoro and Ammalia Cassalanter',
				items: [
					{
						id: 'infernal-contract',
						name: 'Contract Sealed in Red Wax',
						type: 'miscellanea',
						quantity: 1,
						weight: 0.1
					}
				]
			}
		}),
		box('ledgers', 1280, 800, 30, 160, 3, 'shelves of household ledgers, the last few bound in red'),
		box('strongbox', 1260, 950, 50, 40, 2, 'an iron strongbox bolted to the floor', {
			openable: true,
			locked: true,
			contents: [
				gold(120),
				{
					id: 'signet',
					name: 'Silver Signet of House Cassalanter',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1
				},
				{
					id: 'debt-notes',
					name: 'Bundle of Debt Notes',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.5
				}
			]
		})
	]
};
