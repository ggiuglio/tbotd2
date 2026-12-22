import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The Yawning Portal: Durnan's taproom, built around the mouth of the well that drops into Undermountain.
// One big common room with the bar along the north wall, the well in the middle, the hearth on the west wall and
// the stairs to the rooms upstairs; the kitchen east of it, through a short passage. The front door is in the south wall
const ID = 'yawning-portal';

const STONE = 'a thick wall of old grey stone, hung with shields, broken blades and maps scrawled over by adventurers';

export const plan: Plan = {
	id: ID,
	seed: 401,
	width: 1400,
	height: 900,
	rooms: [
		{ x: 100, y: 100, width: 900, height: 700, floor: 'boards' },
		{ x: 1000, y: 200, width: 40, height: 80, floor: 'flagstones' },
		{ x: 1040, y: 100, width: 260, height: 360, floor: 'flagstones' }
	],
	decor: [{ look: 'rug', x: 150, y: 250, width: 80, height: 120 }],
	walls: [
		...box(
			100,
			100,
			900,
			700,
			{ s: 'the front wall of the taproom, its narrow windows thick with smoke and grime', other: STONE },
			[
				{ side: 's', from: 510, to: 590 },
				{ side: 'e', from: 200, to: 280 }
			]
		),
		// The passage to the kitchen
		wall(1000, 200, 1040, 200, 'the side of a short passage, scored by a century of trays and elbows'),
		wall(1000, 280, 1040, 280, 'the side of a short passage, scored by a century of trays and elbows'),
		...box(1040, 100, 260, 360, 'a sooty kitchen wall hung with pans, ladles and strings of onions', [{ side: 'w', from: 200, to: 280 }])
	],
	doors: [
		frontDoor(ID, { x: 510, y: 800 }, { x: 590, y: 800 }, 'the heavy front door of the Yawning Portal, out to the street'),
		{
			id: `${ID}-kitchen-door`,
			from: { x: 1040, y: 200 },
			to: { x: 1040, y: 280 },
			description: 'a swinging kitchen door, greasy at hand height',
			state: 'open'
		}
	],
	objects: [
		roundPiece('well', `${ID}-well`, 550, 450, 95, 1, 'the well of the Yawning Portal: a wide shaft ringed with a low stone wall, a winch and a rope over it, dropping into the dark of Undermountain', {
			actions: [
				{
					id: 'look-down',
					label: 'Look down the well',
					result: 'leans over the rim: the rope runs down and down into the dark, and a cold breath with a smell of old stone rises out of Undermountain'
				},
				{
					id: 'drop-coin',
					label: 'Drop a copper in',
					result: 'drops a copper into the well and listens: it is a long time before the faint clink comes back up'
				}
			]
		}),
		piece('counter', `${ID}-bar`, 550, 200, 380, 50, 3, 'the long bar of polished dark oak, ringed by a hundred years of tankards'),
		piece('shelf', `${ID}-bar-shelf`, 550, 112, 300, 20, 1, 'shelves of bottles, kegs and tankards behind the bar, each tankard with a regular\'s mark scratched in it'),
		roundPiece('barrel', `${ID}-keg-1`, 940, 135, 18, 2, 'a keg of Durnan\'s own dark ale, tapped'),
		roundPiece('barrel', `${ID}-keg-2`, 900, 135, 18, 2, 'a keg of Amphail gold, half empty'),
		piece('hearth', `${ID}-hearth`, 118, 310, 36, 140, 2, 'a big hearth with a fire of whole logs, and a spit for the evening\'s boar'),
		piece('stairs', `${ID}-stairs`, 150, 680, 80, 180, 0, 'stairs up to the rooms, for paying guests only: Durnan watches who goes up'),
		roundPiece('roundTable', `${ID}-table-1`, 320, 230, 35, 2, 'a scarred round table, a game of dice abandoned on it'),
		roundPiece('roundTable', `${ID}-table-2`, 250, 450, 35, 2, 'a round table carved with the names of adventurers who went down the well'),
		roundPiece('roundTable', `${ID}-table-3`, 800, 320, 35, 2, 'a round table with a half-eaten loaf and a map weighted with tankards'),
		roundPiece('roundTable', `${ID}-table-4`, 850, 500, 35, 2, 'a round table piled with notebooks, quills and a fine feathered hat'),
		roundPiece('roundTable', `${ID}-table-5`, 330, 640, 35, 2, 'a round table near the stairs, wet rings all over it'),
		roundPiece('roundTable', `${ID}-table-6`, 720, 650, 35, 2, 'a round table by the door, where newcomers sit to watch the well'),
		// The kitchen
		piece('oven', `${ID}-oven`, 1170, 125, 140, 40, 3, 'a brick oven, bread baking and a pot of stew bubbling on its top'),
		piece('table', `${ID}-worktable`, 1170, 290, 120, 60, 2, 'a worktable, floured, with a cleaver stuck in the board'),
		roundPiece('barrel', `${ID}-water`, 1270, 420, 18, 2, 'a water barrel with a dipper'),
		piece('chest', `${ID}-pantry`, 1090, 425, 56, 34, 2, 'a pantry chest', {
			openable: true,
			contents: [
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 3, weight: 2 },
				{ id: `${ID}-sausages`, name: 'String of Sausages', type: 'miscellanea', quantity: 1, weight: 2 },
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 2, weight: 1 }
			]
		})
	]
};

export const map = toMap(plan);
