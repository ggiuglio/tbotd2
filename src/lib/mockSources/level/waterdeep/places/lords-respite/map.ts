import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Lord's Respite, in the City of the Dead: the tomb of the Lords of Waterdeep, masked in life and nameless in death.
// A small vestibule behind the bronze front door (south, back to the park), and north of it, behind its own wall
// and a pair of inner doors, the hall of the tombs: two rows of sarcophagi, each carved with a blank mask, and the
// great tomb at the north end

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 100, width: 900, height: 560, floor: 'marble' },
	{ x: 400, y: 700, width: 300, height: 200, floor: 'marble' },
	{ x: 510, y: 660, width: 80, height: 40, floor: 'marble' }
];
export const outside = 'grass';

// A Lord's sarcophagus: no name, only a mask
const sarcophagus = (id: string, x: number, y: number) => ({
	id: `lords-respite-sarcophagus-${id}`,
	center: { x, y },
	width: 60,
	height: 120,
	cover: 3 as const,
	description: 'a sarcophagus of white marble, its lid carved with a robed figure whose face is a blank, smooth mask'
});

export const map: GameMap = {
	width: 1100,
	height: 1000,
	walls: [
		// The hall of the tombs
		wall(100, 100, 1000, 100, 'a marble wall carved with a frieze of masked figures in procession'),
		wall(100, 100, 100, 660, 'a marble wall, a row of empty masks carved along it'),
		wall(1000, 100, 1000, 660, 'a marble wall, a row of empty masks carved along it'),
		wall(100, 660, 510, 660, 'a marble wall: "They ruled unknown, and rest unknown"'),
		wall(590, 660, 1000, 660, 'a marble wall: "Masked in life, masked in death"'),
		wall(510, 660, 510, 700, 'the deep marble jamb of the inner doors'),
		wall(590, 660, 590, 700, 'the deep marble jamb of the inner doors'),

		// The vestibule
		wall(400, 700, 510, 700, 'a marble wall'),
		wall(590, 700, 700, 700, 'a marble wall'),
		wall(400, 700, 400, 900, 'a marble wall carved with the arms of Waterdeep'),
		wall(700, 700, 700, 900, 'a marble wall carved with the arms of Waterdeep'),
		wall(400, 900, 510, 900, 'a marble wall'),
		wall(590, 900, 700, 900, 'a marble wall')
	],
	doors: [
		{
			id: 'lords-respite-exit',
			from: { x: 510, y: 900 },
			to: { x: 590, y: 900 },
			description: 'the bronze front door of the tomb, green with age, out to the park',
			state: 'closed',
			leadsTo: streetOf('lords-respite')
		},
		{
			id: 'lords-respite-inner-door',
			from: { x: 510, y: 660 },
			to: { x: 590, y: 660 },
			description: 'a pair of bronze doors, each cast with a mask, standing open',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/lords-respite.svg', area: { x: 0, y: 0, width: 1100, height: 1000 } }],
	objects: [
		// The vestibule
		{ id: 'lords-respite-brazier-1', center: { x: 440, y: 740 }, radius: 14, cover: 1, description: 'a bronze brazier, cold' },
		{ id: 'lords-respite-brazier-2', center: { x: 660, y: 740 }, radius: 14, cover: 1, description: 'a bronze brazier, cold' },

		// The hall: the great tomb north, two rows of sarcophagi either side of the aisle
		{
			id: 'lords-respite-great-tomb',
			center: { x: 550, y: 200 },
			width: 160,
			height: 80,
			cover: 4,
			description:
				'a great tomb of black marble, a silver mask set into its lid, its seam closed by a lock of interlocking masks',
			openable: true,
			locked: true,
			contents: [
				{ id: 'lords-mask', name: 'Silver Mask of a Lord', type: 'amulet', kind: 'Mask', quantity: 1, weight: 1, armorClassBonus: 1, price: 250 },
				gold(50)
			]
		},
		sarcophagus('1', 220, 250),
		sarcophagus('2', 380, 250),
		sarcophagus('3', 720, 250),
		{
			...sarcophagus('4', 880, 250),
			secret: {
				dc: 15,
				description: 'one mask on the lid is loose: behind it, in a hollow, a slender silver key shaped like a mask',
				items: [{ id: 'silver-key', name: 'Mask Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['lords-respite-great-tomb'] }]
			}
		},
		sarcophagus('5', 220, 480),
		sarcophagus('6', 380, 480),
		sarcophagus('7', 720, 480),
		sarcophagus('8', 880, 480),
		{
			id: 'lords-respite-statue-1',
			center: { x: 140, y: 140 },
			radius: 22,
			cover: 4,
			description: 'a statue of a masked Lord with a sword, its face a smooth oval'
		},
		{
			id: 'lords-respite-statue-2',
			center: { x: 960, y: 140 },
			radius: 22,
			cover: 4,
			description: 'a statue of a masked Lord with a scroll, its face a smooth oval'
		},
		{
			id: 'lords-respite-candles',
			center: { x: 550, y: 380 },
			radius: 18,
			cover: 1,
			description: 'a tall iron stand of candles, a few still burning',
			actions: [{ id: 'light', label: 'Light a candle', result: 'lights a candle for the nameless Lords: the flame burns straight and still' }]
		}
	]
};
