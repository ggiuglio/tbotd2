import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Gounar's Tavern, in the Sea Ward: where high society comes to be seen. A pillared hall with a stage for the
// musicians, the bar along the west wall and a cloak counter by the door; the private salon east of it, behind
// its own wall 40 px away. The front door, south, leads back to the street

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

const ID = 'gounars-tavern';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 900, height: 540, kind: 'marble' },
	{ x: 420, y: 108, width: 260, height: 90, kind: 'dais' },
	{ x: 450, y: 540, width: 180, height: 90, kind: 'carpet' },
	{ x: 1000, y: 300, width: 40, height: 60, kind: 'boards' },
	{ x: 1040, y: 100, width: 260, height: 300, kind: 'boards' },
	{ x: 1080, y: 150, width: 180, height: 200, kind: 'carpet' }
];

export const map: GameMap = {
	width: 1400,
	height: 740,
	walls: [
		// The hall
		wall(100, 100, 1000, 100, 'a wall of cream plaster and gilt mouldings, mirrors between the sconces'),
		wall(100, 100, 100, 640, 'mirrored panels behind the bar, doubling every candle'),
		...run(100, 640, 1000, 640, [[500, 580]], 'tall windows hung with wine-red velvet, so the street can see who is inside'),
		...run(1000, 100, 1000, 640, [[300, 360]], 'a wall of cream plaster hung with portraits of the tavern\'s noblest patrons'),
		// The passage to the salon
		wall(1000, 300, 1040, 300, 'a short passage, the doorway curtained in velvet'),
		wall(1000, 360, 1040, 360, 'a short passage, the doorway curtained in velvet'),
		// The private salon
		wall(1040, 100, 1300, 100, 'silk wallpaper of birds and roses'),
		wall(1300, 100, 1300, 400, 'a bay window over the sea, its curtains drawn'),
		wall(1040, 400, 1300, 400, 'silk wallpaper, a tapestry of a stag hunt'),
		...run(1040, 100, 1040, 400, [[300, 360]], 'silk wallpaper of birds and roses')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 500, y: 640 },
			to: { x: 580, y: 640 },
			description: 'the double doors of Gounar\'s, glass and brass, a liveried doorman\'s post beside them',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-salon-door`,
			from: { x: 1040, y: 300 },
			to: { x: 1040, y: 360 },
			description: 'a lacquered door marked "Private"',
			state: 'closed'
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 1400, height: 740 } }],
	objects: [
		{
			id: `${ID}-bar`,
			center: { x: 175, y: 370 },
			width: 50,
			height: 220,
			cover: 3,
			description: 'a bar of black marble veined with gold, crystal decanters ranked along it'
		},
		{
			id: `${ID}-harpsichord`,
			center: { x: 550, y: 145 },
			width: 90,
			height: 40,
			cover: 2,
			description: 'a harpsichord painted with nymphs, a string quartet\'s music stands around it',
			actions: [{ id: 'play', label: 'Play a tune', result: 'plays a few bars; a dozen noble heads turn to see who dares' }]
		},
		{ id: `${ID}-column-1`, center: { x: 320, y: 250 }, radius: 22, cover: 4, description: 'a column of white marble wound with gilded vines' },
		{ id: `${ID}-column-2`, center: { x: 320, y: 500 }, radius: 22, cover: 4, description: 'a column of white marble wound with gilded vines' },
		{ id: `${ID}-column-3`, center: { x: 800, y: 250 }, radius: 22, cover: 4, description: 'a column of white marble wound with gilded vines' },
		{ id: `${ID}-column-4`, center: { x: 800, y: 500 }, radius: 22, cover: 4, description: 'a column of white marble wound with gilded vines' },
		{ id: `${ID}-table-1`, center: { x: 440, y: 320 }, radius: 30, cover: 1, description: 'a round table with a white cloth and a silver candelabrum' },
		{ id: `${ID}-table-2`, center: { x: 660, y: 320 }, radius: 30, cover: 1, description: 'a round table, a lady\'s fan and a dish of candied figs on it' },
		{ id: `${ID}-table-3`, center: { x: 440, y: 450 }, radius: 30, cover: 1, description: 'a round table with a bottle of Elverquisst cooling in silver' },
		{ id: `${ID}-table-4`, center: { x: 660, y: 450 }, radius: 30, cover: 1, description: 'a round table, reserved, a card with a noble crest on it' },
		{ id: `${ID}-table-5`, center: { x: 910, y: 380 }, radius: 30, cover: 1, description: 'a round table by the portraits, the best seat for being looked at' },
		{
			id: `${ID}-cloak-counter`,
			center: { x: 770, y: 605 },
			width: 110,
			height: 34,
			cover: 2,
			description: 'the cloak counter, fur-lined cloaks hanging on numbered pegs behind it',
			openable: true,
			contents: [{ id: 'fine-cloak', name: 'Fur-lined Cloak', type: 'miscellanea', quantity: 1, weight: 4 }]
		},
		// The salon
		{
			id: `${ID}-card-table`,
			center: { x: 1170, y: 250 },
			radius: 40,
			cover: 1,
			description: 'a card table of green baize, a hand of Three-Dragon Ante left face down'
		},
		{
			id: `${ID}-couch`,
			center: { x: 1170, y: 130 },
			width: 140,
			height: 40,
			cover: 1,
			description: 'a long couch of rose velvet',
			actions: [{ id: 'sit', label: 'Lounge on the couch', result: 'sinks into the velvet and feels, for a moment, very rich' }]
		},
		{
			id: `${ID}-cabinet`,
			center: { x: 1270, y: 330 },
			width: 40,
			height: 70,
			cover: 2,
			description: 'a lacquered wine cabinet, its key in the lock',
			openable: true,
			contents: [
				{ id: 'elverquisst', name: 'Bottle of Elverquisst', type: 'miscellanea', quantity: 1, weight: 2 },
				{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 25, weight: 0.02 }
			],
			secret: { dc: 15, description: 'a ledger of debts hidden behind the bottles: half the young lords of the ward owe Gounar money' }
		}
	]
};
