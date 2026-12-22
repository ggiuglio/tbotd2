import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Book Wyrm's Treasure, North Ward: a bookshop, crammed to the ceiling. The shop (front door south, to the street)
// and the back room with the rare books, behind its own wall (see docs/level-design.md).
// Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'book-wyrms-treasure';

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
	{ x: 100, y: 100, width: 500, height: 350, floor: 'boards' },
	{ x: 600, y: 200, width: 40, height: 80, floor: 'boards' },
	{ x: 640, y: 100, width: 210, height: 350, floor: 'boards' }
];

export const map: GameMap = {
	width: 950,
	height: 550,
	walls: [
		// The shop
		...run(100, 100, 600, 100, 'a wall hidden behind books, shelved two deep'),
		...run(100, 100, 100, 450, 'a wall of books, a rolling ladder leaning against it'),
		...run(100, 450, 600, 450, 'the shop front, its bow window stacked with books bleaching in the sun', [300, 370]),
		...run(600, 100, 600, 450, 'a wall with a sign: RARE BOOKS BY APPOINTMENT', [200, 280]),
		wall(600, 200, 640, 200, 'a narrow passage, books piled on the floor along it'),
		wall(600, 280, 640, 280, 'a narrow passage, books piled on the floor along it'),
		// The back room
		...run(640, 100, 850, 100, 'a plastered wall with a framed map of the Sword Coast'),
		...run(850, 100, 850, 450, 'a plastered wall, dry and cool'),
		...run(640, 450, 850, 450, 'a plastered wall'),
		...run(640, 100, 640, 450, 'a plastered wall', [200, 280])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 300, y: 450 },
			to: { x: 370, y: 450 },
			description: 'the shop door, a little bell above it and a painted dragon curled around a book',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-back-door`,
			from: { x: 640, y: 200 },
			to: { x: 640, y: 280 },
			description: 'the door to the back room, left ajar',
			state: 'open'
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 750, height: 350 }
		}
	],
	objects: [
		// The shop
		box('bookcase-1', 180, 120, 120, 30, 3, 'a bookcase of histories of the North: Neverwinter, Luskan, the fall of Netheril'),
		box('bookcase-2', 330, 120, 120, 30, 3, 'a bookcase of romances and chapbooks, much thumbed'),
		box('bookcase-3', 480, 120, 120, 30, 3, 'a bookcase of treatises on magic, most of them wrong, the shopkeeper says'),
		box('bookcase-4', 120, 290, 30, 160, 3, 'a bookcase of maps, atlases and guides to the city', {
			secret: {
				dc: 13,
				description: 'a slim book shelved backwards, and pressed inside it a forgotten bookmark: a banknote of the Waterdeep moneylenders',
				items: [gold(10)]
			}
		}),
		box('reading-table', 330, 270, 120, 70, 1, 'a reading table under a hanging lamp, books open on it'),
		box('counter', 510, 360, 50, 110, 2, 'a narrow counter with a ledger, an inkpot and a magnifying glass'),
		round('books-stack', 200, 410, 22, 2, 'a teetering stack of books waiting to be shelved'),
		round('wyrmling', 565, 175, 22, 3, 'a stuffed brass dragon wyrmling curled on a pile of books, glass eyes gleaming'),
		// The back room
		box('shelves-books', 830, 250, 30, 200, 3, 'shelves of old books in leather and wood, some chained to the shelf'),
		box('chest', 720, 410, 60, 36, 1, 'an iron-bound chest of rare books', {
			openable: true,
			locked: true,
			contents: [
				{
					id: 'spell-scroll',
					name: 'Scroll in an Unknown Script',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1
				},
				{
					id: 'bestiary',
					name: "Volo's Notes on Monsters",
					type: 'miscellanea',
					quantity: 1,
					weight: 3
				}
			]
		}),
		box('desk', 740, 150, 90, 50, 1, 'a writing desk covered in half-copied manuscripts', {
			secret: {
				dc: 14,
				description: 'a hidden drawer holding a hand-drawn map of tunnels under the North Ward',
				items: [
					{
						id: 'undercity-map',
						name: 'Map of the Tunnels under the North Ward',
						type: 'miscellanea',
						quantity: 1,
						weight: 0.1
					}
				]
			}
		}),
		box('crate', 760, 300, 40, 40, 2, 'a crate of books bought at an estate sale, not yet sorted')
	]
};
