import type { GameMap, MapObject, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Field of Triumph, in the Sea Ward: the great stadium of gladiators and tourneys. Only the part a visitor
// comes into: the gate hall (south), a stretch of the stands with their rows of benches, and the edge of the arena
// floor (north) beyond the barrier, each behind its own wall 40 px from the next, joined by short passages on the
// middle line. The rest of the stadium is closed off. The great gates, south, lead back to the street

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

const ID = 'field-of-triumph';

// The arena floor, the stands and the gate hall
const ARENA = { x: 300, y: 100, width: 1300, height: 420 };
const STANDS = { x: 300, y: 560, width: 1300, height: 380 };
const HALL = { x: 700, y: 980, width: 500, height: 260 };
// The middle line, where the passages go through
const GAP: [number, number] = [920, 980];

export const floors: Floor[] = [
	{ ...ARENA, kind: 'sand' },
	{ x: GAP[0], y: 520, width: 60, height: 40, kind: 'flagstones' },
	{ ...STANDS, kind: 'tiers' },
	{ x: GAP[0], y: 940, width: 60, height: 40, kind: 'flagstones' },
	{ ...HALL, kind: 'flagstones' }
];

// The benches of the stands, in four rows either side of the middle aisle
const benches: MapObject[] = [620, 700, 780, 860].flatMap((y, row) =>
	[
		[360, 880],
		[1020, 1540]
	].map(([from, to], side) => ({
		id: `${ID}-bench-${row + 1}-${side === 0 ? 'west' : 'east'}`,
		center: { x: (from + to) / 2, y },
		width: to - from,
		height: 24,
		cover: 1 as const,
		description: row === 0 ? 'the front row of stone benches, cushions for hire laid on them' : 'a row of stone benches, worn hollow by generations of spectators'
	}))
);

export const map: GameMap = {
	width: 1700,
	height: 1340,
	walls: [
		// The arena floor: the rest of it is roped off today
		wall(300, 100, 1600, 100, 'a rope strung across the sand, marshals beyond it raking the far end of the arena'),
		wall(300, 100, 300, 520, 'the arena wall, faced with stone and scarred by blades and claws'),
		wall(1600, 100, 1600, 520, 'the arena wall, the gate of the beast pens barred and chained'),
		...run(300, 520, 1600, 520, [GAP], 'the barrier between the sand and the stands, stained dark in places'),
		wall(GAP[0], 520, GAP[0], 560, 'the stone jamb of the barrier gate'),
		wall(GAP[1], 520, GAP[1], 560, 'the stone jamb of the barrier gate'),
		// The stands
		...run(300, 560, 1600, 560, [GAP], 'the barrier wall at the foot of the stands, the sand just beyond it'),
		wall(300, 560, 300, 940, 'a roped-off stair to the upper tiers, "Nobility Only" on a painted board'),
		wall(1600, 560, 1600, 940, 'a wall of stone, the next block of the stands beyond it, closed today'),
		...run(300, 940, 1600, 940, [GAP], 'the back wall of the stands, a row of banners of the noble houses along its top'),
		wall(GAP[0], 940, GAP[0], 980, 'a vaulted passage up into the stands'),
		wall(GAP[1], 940, GAP[1], 980, 'a vaulted passage up into the stands'),
		// The gate hall
		...run(700, 980, 1200, 980, [GAP], 'a wall painted with gladiators and knights, names of champions above them'),
		wall(700, 980, 700, 1240, 'an archway to the rest of the concourse, a chain across it'),
		wall(1200, 980, 1200, 1240, 'an archway to the rest of the concourse, a chain across it'),
		...run(700, 1240, 1200, 1240, [[900, 1000]], 'the outer wall of the stadium, great blocks of grey stone')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 900, y: 1240 },
			to: { x: 1000, y: 1240 },
			description: 'the great gates of the Field of Triumph, bronze-bound oak twice the height of a man',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-barrier-gate`,
			from: { x: GAP[0], y: 560 },
			to: { x: GAP[1], y: 560 },
			description: 'an iron gate in the barrier, swung open while the sand is used for practice',
			state: 'open'
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 1700, height: 1340 } }],
	objects: [
		// The gate hall
		{
			id: `${ID}-booth`,
			center: { x: 790, y: 1060 },
			width: 90,
			height: 50,
			cover: 3,
			description: 'a ticket booth with a grille, a chalked price list: "Stands 1 cp, Cushion 1 sp, Noble Box ask"'
		},
		{
			id: `${ID}-statue`,
			center: { x: 1110, y: 1080 },
			radius: 30,
			cover: 4,
			description: 'a bronze statue of a gladiator with net and trident, his toe rubbed bright by visitors',
			actions: [{ id: 'rub', label: 'Rub the toe for luck', result: 'rubs the bright bronze toe; somewhere in the stands someone cheers' }]
		},
		// The stands
		...benches,
		// The arena floor
		{
			id: `${ID}-weapon-rack`,
			center: { x: 330, y: 300 },
			width: 30,
			height: 130,
			cover: 2,
			description: 'a rack of blunted practice weapons',
			openable: true,
			contents: [
				{ id: 'wooden-sword', name: 'Wooden Practice Sword', type: 'weapon', quantity: 2, weight: 2, damage: { count: 1, sides: 4 }, strike: 'slash' },
				{ id: 'trident', name: 'Trident', type: 'weapon', quantity: 1, weight: 4, damage: { count: 1, sides: 6 }, strike: 'poke' },
				{ id: 'net', name: 'Net', type: 'miscellanea', quantity: 1, weight: 3 }
			]
		},
		{ id: `${ID}-dummy-1`, center: { x: 500, y: 250 }, radius: 18, cover: 2, description: 'a straw practice dummy in a dented helm, hacked half to pieces' },
		{ id: `${ID}-dummy-2`, center: { x: 640, y: 380 }, radius: 18, cover: 2, description: 'a straw practice dummy with a painted face and an arrow in its eye' },
		{
			id: `${ID}-tilt`,
			center: { x: 1250, y: 260 },
			width: 400,
			height: 16,
			cover: 1,
			description: 'the tilt barrier of a jousting list, painted in stripes of blue and gold'
		},
		{
			id: `${ID}-quintain`,
			center: { x: 1500, y: 400 },
			radius: 22,
			cover: 2,
			description: 'a quintain: a post with a swinging arm, a shield at one end and a sandbag at the other',
			actions: [{ id: 'hit', label: 'Strike the shield', result: 'strikes the shield; the arm swings round and the sandbag thumps them in the back' }]
		}
	]
};
