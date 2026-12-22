import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Temple of Beauty, in the Sea Ward: the temple of Sune, goddess of love and beauty. The hall of mirrors
// at the door, the rose garden north of it, open to the sky, with Sune's statue over a still pool, and the
// dressing room east of the hall, each behind its own wall 40 px from the next. The front door, south, leads
// back to the street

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

const ID = 'temple-of-beauty';

export const floors: Floor[] = [
	{ x: 300, y: 100, width: 600, height: 460, kind: 'grass' },
	{ x: 560, y: 180, width: 80, height: 380, kind: 'flagstones' },
	{ x: 500, y: 110, width: 200, height: 90, kind: 'dais' },
	{ x: 560, y: 560, width: 80, height: 40, kind: 'marble' },
	{ x: 300, y: 600, width: 600, height: 220, kind: 'marble' },
	{ x: 520, y: 620, width: 160, height: 190, kind: 'carpet' },
	{ x: 900, y: 680, width: 40, height: 60, kind: 'marble' },
	{ x: 940, y: 600, width: 220, height: 220, kind: 'boards' }
];

const roses = (n: number, x: number, y: number) => ({
	id: `${ID}-roses-${n}`,
	center: { x, y },
	width: 130,
	height: 60,
	cover: 2 as const,
	description: 'a bed of red and white roses, heavy with scent, not a petal out of place'
});

export const map: GameMap = {
	width: 1260,
	height: 920,
	walls: [
		// The rose garden
		wall(300, 100, 900, 100, 'a colonnade of rose-coloured marble, ivy and climbing roses between the columns'),
		wall(300, 100, 300, 560, 'a colonnade of rose-coloured marble, doves on its cornice'),
		wall(900, 100, 900, 560, 'a colonnade of rose-coloured marble, its pillars carved as dancing women'),
		...run(300, 560, 900, 560, [[560, 640]], 'a wall of rose marble, a frieze of lovers along it'),
		wall(560, 560, 560, 600, 'an archway of roses trained over a frame of gilded iron'),
		wall(640, 560, 640, 600, 'an archway of roses trained over a frame of gilded iron'),
		// The hall of mirrors
		...run(300, 600, 900, 600, [[560, 640]], 'tall mirrors in gilded frames, reflecting each other forever'),
		wall(300, 600, 300, 820, 'tall mirrors in gilded frames; for a moment the reflection looks more beautiful than you'),
		...run(900, 600, 900, 820, [[680, 740]], 'tall mirrors in gilded frames, one of them curtained in red silk'),
		...run(300, 820, 900, 820, [[560, 640]], 'a wall of white marble veined with rose, windows of rose-tinted glass'),
		wall(900, 680, 940, 680, 'a short passage hung with silk'),
		wall(900, 740, 940, 740, 'a short passage hung with silk'),
		// The dressing room
		wall(940, 600, 1160, 600, 'a wall of mirrors lit by rows of candles'),
		wall(1160, 600, 1160, 820, 'a wall hung with gowns and masks for the temple\'s festivals'),
		wall(940, 820, 1160, 820, 'a wall of shelves of perfumes in crystal bottles'),
		...run(940, 600, 940, 820, [[680, 740]], 'a wall of rose silk')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 560, y: 820 },
			to: { x: 640, y: 820 },
			description: 'the doors of the Temple of Beauty, rose gold over wood, a red heart enamelled on each',
			state: 'closed',
			leadsTo: streetOf(ID)
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 1260, height: 920 } }],
	objects: [
		// The rose garden
		{
			id: `${ID}-statue`,
			center: { x: 600, y: 150 },
			radius: 32,
			cover: 4,
			description: 'a statue of Sune Firehair in white marble, her hair inlaid with red gold, so lovely it hurts to look away',
			actions: [{ id: 'pray', label: 'Pray to Sune', result: 'kneels; a warmth spreads from the heart, and for a while everything seems beautiful' }]
		},
		{
			id: `${ID}-pool`,
			center: { x: 600, y: 360 },
			radius: 60,
			cover: 0,
			description: 'a still pool reflecting the sky and the statue, rose petals floating on it',
			actions: [{ id: 'reflect', label: 'Look at your reflection', result: 'gazes in: the reflection smiles back a moment before they do' }],
			secret: {
				dc: 12,
				description: 'coins thrown by lovers glinting on the bottom, and among them a lady\'s ring',
				items: [{ id: 'rose-gold-ring', name: 'Rose Gold Ring', type: 'ring', quantity: 1, weight: 0 }]
			}
		},
		roses(1, 400, 250),
		roses(2, 800, 250),
		roses(3, 400, 460),
		roses(4, 800, 460),
		{ id: `${ID}-bench`, center: { x: 780, y: 360 }, width: 90, height: 26, cover: 1, description: 'a marble bench for lovers, carved with entwined hands' },
		// The hall of mirrors
		{ id: `${ID}-statue-west`, center: { x: 400, y: 690 }, radius: 22, cover: 4, description: 'a statue of a dancer in rose marble, a garland in her hair' },
		{ id: `${ID}-statue-east`, center: { x: 800, y: 690 }, radius: 22, cover: 4, description: 'a statue of a youth with a lyre, in rose marble' },
		// The dressing room
		{
			id: `${ID}-vanity`,
			center: { x: 1050, y: 625 },
			width: 140,
			height: 34,
			cover: 2,
			description: 'a long vanity table under the mirrors, powders, paints and brushes laid out on it'
		},
		{
			id: `${ID}-wardrobe`,
			center: { x: 1135, y: 740 },
			width: 34,
			height: 100,
			cover: 3,
			description: 'a wardrobe of festival costumes',
			openable: true,
			contents: [
				{ id: 'silk-mask', name: 'Silk Mask', type: 'miscellanea', quantity: 2, weight: 0.1 },
				{ id: 'festival-gown', name: 'Festival Gown', type: 'miscellanea', quantity: 1, weight: 3 }
			]
		}
	]
};
