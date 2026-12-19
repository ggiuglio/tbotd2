import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// Piergeiron's Palace, only the part a visitor gets into: the entrance hall with its fountain, the magisters'
// waiting room west of it, and north of it the audience hall where the Open Lord hears petitions from the old
// chair of Piergeiron. The offices, courts and private halls lie beyond. The front door is in the south wall
const ID = 'piergeirons-palace';

const MARBLE = 'a wall of white marble, carved with the arms of the noble houses of Waterdeep';

export const plan: Plan = {
	id: ID,
	seed: 407,
	width: 1600,
	height: 1200,
	rooms: [
		// The entrance hall
		{ x: 600, y: 650, width: 500, height: 450, floor: 'marble' },
		// The waiting room, and the passage to it
		{ x: 100, y: 650, width: 460, height: 450, floor: 'boards' },
		{ x: 560, y: 840, width: 40, height: 80, floor: 'marble' },
		// The audience hall, and the passage to it
		{ x: 300, y: 100, width: 1100, height: 510, floor: 'marble' },
		{ x: 810, y: 610, width: 80, height: 40, floor: 'marble' }
	],
	decor: [
		{ look: 'rug', x: 810, y: 230, width: 80, height: 370 },
		{ look: 'rug', x: 200, y: 870, width: 220, height: 90 }
	],
	walls: [
		...box(
			600,
			650,
			500,
			450,
			{ s: 'the palace front, its tall windows of clear glass looking out on the street', other: MARBLE },
			[
				{ side: 's', from: 810, to: 890 },
				{ side: 'w', from: 840, to: 920 },
				{ side: 'n', from: 810, to: 890 }
			]
		),
		...box(100, 650, 460, 450, 'a panelled wall hung with portraits of past Open Lords, Piergeiron the Paladinson largest of all', [{ side: 'e', from: 840, to: 920 }]),
		wall(560, 840, 600, 840, 'the side of a short marble passage'),
		wall(560, 920, 600, 920, 'the side of a short marble passage'),
		...box(
			300,
			100,
			1100,
			510,
			{ n: 'the north wall of the audience hall, a great window of stained glass over the dais showing the city and its harbour', other: MARBLE },
			[{ side: 's', from: 810, to: 890 }]
		),
		wall(810, 610, 810, 650, 'the side of a short marble passage'),
		wall(890, 610, 890, 650, 'the side of a short marble passage')
	],
	doors: [
		frontDoor(ID, { x: 810, y: 1100 }, { x: 890, y: 1100 }, 'the bronze doors of the palace, out to the street'),
		{
			id: `${ID}-waiting-door`,
			from: { x: 600, y: 840 },
			to: { x: 600, y: 920 },
			description: 'a polished door to the waiting room of the magisters, open',
			state: 'open'
		},
		{
			id: `${ID}-hall-door`,
			from: { x: 810, y: 650 },
			to: { x: 890, y: 650 },
			description: 'the tall doors of the audience hall, open for the day\'s petitions',
			state: 'open'
		}
	],
	objects: [
		// The entrance hall
		roundPiece('fountain', `${ID}-fountain`, 850, 850, 50, 1, 'a fountain of a marble ship, water running from its sails'),
		roundPiece('column', `${ID}-entry-column-1`, 680, 730, 20, 4, 'a column of white marble'),
		roundPiece('column', `${ID}-entry-column-2`, 1020, 730, 20, 4, 'a column of white marble'),
		roundPiece('column', `${ID}-entry-column-3`, 680, 1020, 20, 4, 'a column of white marble'),
		roundPiece('column', `${ID}-entry-column-4`, 1020, 1020, 20, 4, 'a column of white marble'),
		piece('statue', `${ID}-statue-piergeiron`, 1050, 875, 50, 50, 4, 'a statue of Piergeiron the Paladinson in full plate, his sword point-down before him'),
		// The waiting room
		piece('desk', `${ID}-secretary-desk`, 330, 760, 120, 60, 2, 'the secretary\'s desk, every paper on it squared to the edge'),
		piece('bookcase', `${ID}-law-books`, 125, 870, 30, 200, 2, 'the Code Legal of Waterdeep in forty volumes, and its amendments in sixty'),
		piece('cabinet', `${ID}-files`, 520, 700, 40, 60, 2, 'a cabinet of petition forms', {
			openable: true,
			contents: [
				{ id: `${ID}-petition-form`, name: 'Blank Petition Form', type: 'miscellanea', quantity: 5, weight: 0.05 },
				{ id: 'parchment', name: 'Sheet of Parchment', type: 'miscellanea', quantity: 3, weight: 0.05 }
			]
		}),
		piece('bench', `${ID}-waiting-bench-1`, 250, 1060, 160, 30, 1, 'a padded bench for those waiting on a magister'),
		piece('bench', `${ID}-waiting-bench-2`, 450, 1060, 120, 30, 1, 'a padded bench'),
		// The audience hall
		piece('throne', `${ID}-chair`, 850, 165, 80, 60, 4, 'the chair of the Open Lord, plain oak where it could have been gold: Piergeiron\'s own, kept as it was'),
		piece('lectern', `${ID}-herald-lectern`, 850, 260, 40, 30, 1, 'the herald\'s lectern, with the list of the day\'s petitioners'),
		roundPiece('brazier', `${ID}-brazier-1`, 740, 180, 16, 2, 'a brazier of polished bronze'),
		roundPiece('brazier', `${ID}-brazier-2`, 960, 180, 16, 2, 'a brazier of polished bronze'),
		roundPiece('column', `${ID}-hall-column-1`, 450, 250, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-2`, 650, 250, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-3`, 1050, 250, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-4`, 1250, 250, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-5`, 450, 480, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-6`, 650, 480, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-7`, 1050, 480, 24, 4, 'a great column of white marble'),
		roundPiece('column', `${ID}-hall-column-8`, 1250, 480, 24, 4, 'a great column of white marble'),
		piece('pew', `${ID}-pew-1`, 550, 365, 120, 28, 1, 'a bench for petitioners'),
		piece('pew', `${ID}-pew-2`, 1150, 365, 120, 28, 1, 'a bench for petitioners'),
		piece('statue', `${ID}-statue-1`, 360, 160, 50, 50, 4, 'a statue of a masked Lord of Waterdeep, nameless, as they all are'),
		piece('statue', `${ID}-statue-2`, 1340, 160, 50, 50, 4, 'a statue of a masked Lord of Waterdeep, nameless, as they all are')
	]
};

export const map = toMap(plan);
