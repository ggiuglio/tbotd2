import type { Cover, GameMap, Item, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Holyhands House, North Ward: a temple open to all the gods. The nave (front door south, to the street), with
// shrines to many gods along its walls around a bare altar, and the vestry east of it, behind its own wall
// (see docs/level-design.md). Drawn by scripts/waterdeep/places/draw-north.mjs

const ID = 'holyhands-house';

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

const shrine = (id: string, x: number, y: number, description: string) => box(id, x, y, 40, 60, 2, description);

// The floors, for the pencil sketch: the rooms and the passage between them
export const floors: (Rect & {
	floor: 'boards' | 'flagstones' | 'tiles' | 'grass';
})[] = [
	{ x: 100, y: 100, width: 700, height: 600, floor: 'tiles' },
	{ x: 800, y: 200, width: 40, height: 80, floor: 'flagstones' },
	{ x: 840, y: 100, width: 260, height: 300, floor: 'boards' }
];

export const map: GameMap = {
	width: 1200,
	height: 800,
	walls: [
		// The nave
		...run(100, 100, 800, 100, 'a white wall under a round window of clear glass, without the sign of any one god'),
		...run(100, 100, 100, 700, 'a white limestone wall, niches cut in it for the shrines'),
		...run(100, 700, 800, 700, 'the front of the temple, a pair of open hands carved over the door', [410, 490]),
		...run(800, 100, 800, 700, 'a white limestone wall, niches cut in it for the shrines', [200, 280]),
		wall(800, 200, 840, 200, 'a short passage, its walls covered in prayers scratched in many tongues'),
		wall(800, 280, 840, 280, 'a short passage, its walls covered in prayers scratched in many tongues'),
		// The vestry
		...run(840, 100, 1100, 100, 'a plain wall hung with vestments in every colour of every faith'),
		...run(1100, 100, 1100, 400, 'a plain wall with a narrow window'),
		...run(840, 400, 1100, 400, 'a plain wall'),
		...run(840, 100, 840, 400, 'a plain wall', [200, 280])
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 410, y: 700 },
			to: { x: 490, y: 700 },
			description: 'the temple doors, never locked, their bronze handles shaped like open hands',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-vestry-door`,
			from: { x: 840, y: 200 },
			to: { x: 840, y: 280 },
			description: 'the vestry door, standing open',
			state: 'open'
		}
	],
	backgrounds: [
		{
			src: `/maps/waterdeep/places/${ID}.svg`,
			area: { x: 100, y: 100, width: 1000, height: 600 }
		}
	],
	objects: [
		// The nave
		box('altar', 450, 150, 200, 50, 2, "a long altar of white stone, bare of any god's sign: whoever prays here, prays to their own"),
		shrine('shrine-lathander', 125, 220, 'a shrine of Lathander, the Morninglord: a rose-coloured sun on a gilded disc'),
		shrine('shrine-chauntea', 125, 380, 'a shrine of Chauntea, the Grain Goddess: a sheaf of wheat and a bowl of fresh bread'),
		shrine('shrine-tymora', 125, 560, 'a shrine of Tymora, Lady Luck: a silver coin balanced on its edge, never falling'),
		shrine('shrine-oghma', 775, 380, 'a shrine of Oghma, the Lord of Knowledge: a blank scroll and a quill'),
		shrine('shrine-selune', 775, 560, 'a shrine of Selûne, the Moonmaiden: a pale disc and seven silver stars'),
		box('pew-1', 280, 300, 180, 24, 1, 'a long wooden pew'),
		box('pew-2', 280, 380, 180, 24, 1, 'a long wooden pew, a prayer book left on it'),
		box('pew-3', 280, 460, 180, 24, 1, 'a long wooden pew'),
		box('pew-4', 280, 540, 180, 24, 1, 'a long wooden pew'),
		box('pew-5', 620, 300, 180, 24, 1, 'a long wooden pew'),
		box('pew-6', 620, 380, 180, 24, 1, 'a long wooden pew'),
		box('pew-7', 620, 460, 180, 24, 1, "a long wooden pew, a child's wooden horse under it"),
		box('pew-8', 620, 540, 180, 24, 1, 'a long wooden pew'),
		box('offering-box', 620, 650, 30, 24, 2, 'an offering box, its slot worn smooth by coins', {
			openable: true,
			locked: true,
			contents: [gold(14)]
		}),
		round('basin', 250, 650, 18, 1, 'a stone basin of holy water', {
			actions: [
				{
					id: 'bless',
					label: 'Wet your brow',
					result: 'touches the cool water to the brow, and feels a little lighter'
				}
			]
		}),
		// The vestry
		box('chest', 1060, 150, 50, 70, 1, 'a chest of vestments and temple supplies', {
			openable: true,
			contents: [
				{
					id: 'holy-water',
					name: 'Flask of Holy Water',
					type: 'miscellanea',
					quantity: 1,
					weight: 1
				},
				{
					id: 'candle',
					name: 'Candle',
					type: 'miscellanea',
					quantity: 12,
					weight: 0.2
				},
				{
					id: 'incense',
					name: 'Stick of Incense',
					type: 'miscellanea',
					quantity: 5,
					weight: 0.1
				}
			]
		}),
		box('desk', 960, 330, 100, 50, 1, 'a desk with the rota of the shrines: which priest of which faith tends them on which day'),
		round('washing-basin', 900, 150, 18, 1, 'a washing basin and a jug')
	]
};
