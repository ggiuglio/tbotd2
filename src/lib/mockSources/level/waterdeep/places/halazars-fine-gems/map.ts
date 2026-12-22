import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Halazar's Fine Gems, in the Sea Ward: a small, very safe jeweller's. The shop, with its glass cases and the
// counter across the back, and Halazar's workroom east of it, behind its own wall 40 px away.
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

const ID = 'halazars-fine-gems';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 420, height: 340, kind: 'marble' },
	{ x: 230, y: 280, width: 160, height: 100, kind: 'carpet' },
	{ x: 520, y: 115, width: 40, height: 60, kind: 'boards' },
	{ x: 560, y: 100, width: 200, height: 220, kind: 'boards' }
];

export const map: GameMap = {
	width: 860,
	height: 540,
	walls: [
		// The shop
		wall(100, 100, 520, 100, 'a wall of dark green silk, a painting of the Lady of the Gems over the counter'),
		wall(100, 100, 100, 440, 'a wall of dark green silk, little mirrors set in it to catch the light'),
		...run(100, 440, 520, 440, [[270, 350]], 'a narrow window of thick glass behind iron bars'),
		...run(520, 100, 520, 440, [[115, 175]], 'a wall of dark green silk, a bell-pull hanging by the workroom door'),
		wall(520, 115, 560, 115, 'a thick-walled passage, an iron gate folded back in it'),
		wall(520, 175, 560, 175, 'a thick-walled passage, an iron gate folded back in it'),
		// The workroom
		wall(560, 100, 760, 100, 'a wall of bare stone, a lamp on a swinging arm'),
		wall(760, 100, 760, 320, 'a wall of bare stone, a framed chart of the hardness of stones'),
		wall(560, 320, 760, 320, 'a wall of bare stone, shelves of tiny labelled drawers'),
		...run(560, 100, 560, 320, [[115, 175]], 'a wall of bare stone')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 270, y: 440 },
			to: { x: 350, y: 440 },
			description: 'the shop door, oak sheathed in iron, a gem carved in the lintel',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 860, height: 540 } }],
	objects: [
		{
			id: `${ID}-counter`,
			center: { x: 310, y: 200 },
			width: 220,
			height: 40,
			cover: 3,
			description: 'a counter of black velvet under glass, a pair of scales and a loupe on it'
		},
		{
			id: `${ID}-case-1`,
			center: { x: 150, y: 320 },
			width: 40,
			height: 110,
			cover: 2,
			description: 'a glass case of rings and brooches, each stone on its own cushion',
			trap: { dc: 14, description: 'a thread under the lid, tied to a bell in the workroom' }
		},
		{
			id: `${ID}-case-2`,
			center: { x: 470, y: 320 },
			width: 40,
			height: 110,
			cover: 2,
			description: 'a glass case of necklaces: pearls from the Moonshaes, a collar of sapphires',
			trap: { dc: 14, description: 'a thread under the lid, tied to a bell in the workroom' }
		},
		{
			id: `${ID}-strongbox`,
			center: { x: 128, y: 128 },
			radius: 18,
			cover: 2,
			description: 'an iron strongbox bolted to the floor behind the counter',
			openable: true,
			locked: true,
			contents: [
				{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 120, weight: 0.02 },
				{ id: 'ruby', name: 'Ruby', type: 'miscellanea', quantity: 2, weight: 0 },
				{ id: 'pearl', name: 'Pearl', type: 'miscellanea', quantity: 5, weight: 0 }
			]
		},
		// The workroom
		{
			id: `${ID}-bench`,
			center: { x: 660, y: 290 },
			width: 140,
			height: 40,
			cover: 2,
			description: 'a jeweller\'s bench, tiny files and tweezers laid out in rows, a ruby half-set in gold',
			secret: { dc: 13, description: 'two rubies in a dish marked "paste - return to buyer": red glass, beautifully cut' }
		},
		{
			id: `${ID}-wheel`,
			center: { x: 720, y: 150 },
			radius: 20,
			cover: 1,
			description: 'a treadle polishing wheel, its leather black with rouge'
		}
	]
};
