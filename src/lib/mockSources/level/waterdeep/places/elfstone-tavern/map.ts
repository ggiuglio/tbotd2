import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The Elfstone Tavern: a quiet taproom kept by elves, with a walled garden east of it where the elfstone stands, a
// grey menhir carved with runes, under an old silver-leaved tree. The front door is in the south wall of the taproom
const ID = 'elfstone-tavern';

const GARDEN = 'the high garden wall, grown over with ivy and night-blooming flowers';

export const plan: Plan = {
	id: ID,
	seed: 403,
	width: 1200,
	height: 800,
	rooms: [
		{ x: 100, y: 100, width: 600, height: 500, floor: 'boards' },
		{ x: 700, y: 300, width: 40, height: 80, floor: 'flagstones' },
		{ x: 740, y: 100, width: 360, height: 500, floor: 'grass' }
	],
	decor: [
		{ look: 'path', x: 740, y: 310, width: 150, height: 60 },
		{ look: 'rug', x: 340, y: 270, width: 120, height: 180 }
	],
	walls: [
		...box(
			100,
			100,
			600,
			500,
			{ s: 'the front wall, with tall leaded windows of green glass', other: 'a wall of pale wood panels carved with leaves and running deer' },
			[
				{ side: 's', from: 360, to: 430 },
				{ side: 'e', from: 300, to: 380 }
			]
		),
		wall(700, 300, 740, 300, 'an archway of living wood, its branches grown together overhead'),
		wall(700, 380, 740, 380, 'an archway of living wood, its branches grown together overhead'),
		...box(740, 100, 360, 500, GARDEN, [{ side: 'w', from: 300, to: 380 }])
	],
	doors: [
		frontDoor(ID, { x: 360, y: 600 }, { x: 430, y: 600 }, 'the front door of the Elfstone Tavern, carved with a leaf, out to the street'),
		{
			id: `${ID}-garden-door`,
			from: { x: 740, y: 300 },
			to: { x: 740, y: 380 },
			description: 'a garden gate of woven willow, standing open',
			state: 'open'
		}
	],
	objects: [
		piece('counter', `${ID}-bar`, 400, 195, 300, 45, 3, 'a bar of pale ash wood, smooth as silk, with a row of slender green bottles'),
		piece('shelf', `${ID}-bar-shelf`, 400, 110, 260, 16, 1, 'shelves of elven wines, each bottle labelled in a fine flowing hand'),
		roundPiece('roundTable', `${ID}-table-1`, 200, 300, 32, 2, 'a round table inlaid with a ring of silver leaves'),
		roundPiece('roundTable', `${ID}-table-2`, 590, 320, 32, 2, 'a round table with a bowl of fresh fruit on it'),
		roundPiece('roundTable', `${ID}-table-3`, 230, 490, 32, 2, 'a round table, a harp case leaning against it'),
		roundPiece('roundTable', `${ID}-table-4`, 590, 500, 32, 2, 'a round table by the window, green light falling across it'),
		// The garden
		roundPiece('tree', `${ID}-tree`, 950, 230, 65, 4, 'an old tree with silver leaves that whisper with no wind'),
		piece('statue', `${ID}-elfstone`, 960, 460, 50, 50, 4, 'the elfstone: a grey standing stone, taller than a man, carved all over with elven runes that seem to shift when not looked at', {
			secret: {
				dc: 13,
				description: 'among the runes, one line is newer than the rest: "Remember Myth Drannor"; behind a loose sliver of stone at its foot, someone left a gift for the next reader',
				items: [{ id: `${ID}-moonstone`, name: 'Moonstone', type: 'miscellanea', quantity: 1, weight: 0.1 }]
			},
			actions: [{ id: 'touch', label: 'Touch the stone', result: 'lays a hand on the elfstone: it is warm, and for a moment there is the sound of a forest that is not there' }]
		}),
		piece('bench', `${ID}-garden-bench`, 800, 500, 30, 80, 1, 'a stone bench under a rose arbour'),
		roundPiece('roundTable', `${ID}-garden-table`, 1030, 530, 30, 2, 'a stone garden table with a lantern of glowing moths')
	]
};

export const map = toMap(plan);
