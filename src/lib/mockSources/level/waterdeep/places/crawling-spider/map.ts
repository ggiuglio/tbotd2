import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The Crawling Spider: a dim, low taproom where nobody asks names. The bar runs down the east side; behind a curtain
// in the north-east corner a short passage leads to the back room, where the dice games and quieter business go on.
// The front door is in the south wall
const ID = 'crawling-spider';

export const plan: Plan = {
	id: ID,
	seed: 402,
	width: 1100,
	height: 700,
	rooms: [
		{ x: 100, y: 100, width: 700, height: 500, floor: 'boards' },
		{ x: 800, y: 150, width: 40, height: 70, floor: 'boards' },
		{ x: 840, y: 100, width: 160, height: 300, floor: 'boards' }
	],
	walls: [
		...box(
			100,
			100,
			700,
			500,
			{
				s: 'the front wall, its one window painted over black',
				other: 'a low wall of soot-black timber, cobwebs thick in every corner, a carved wooden spider crawling across it'
			},
			[
				{ side: 's', from: 200, to: 270 },
				{ side: 'e', from: 150, to: 220 }
			]
		),
		wall(800, 150, 840, 150, 'a narrow passage, the boards sticky underfoot'),
		wall(800, 220, 840, 220, 'a narrow passage, the boards sticky underfoot'),
		...box(840, 100, 160, 300, 'the bare plank wall of the back room, scratched with tallies of old debts', [{ side: 'w', from: 150, to: 220 }])
	],
	doors: [
		frontDoor(ID, { x: 200, y: 600 }, { x: 270, y: 600 }, 'the low front door of the Crawling Spider, out to the street'),
		{
			id: `${ID}-curtain`,
			from: { x: 840, y: 150 },
			to: { x: 840, y: 220 },
			description: 'a moth-eaten curtain over the way to the back room, held aside on a nail',
			state: 'open'
		}
	],
	objects: [
		piece('counter', `${ID}-bar`, 700, 400, 50, 260, 3, 'a long, stained bar, the wood worn pale where elbows rest'),
		piece('shelf', `${ID}-bar-shelf`, 785, 400, 20, 200, 1, 'shelves of unlabelled bottles behind the bar, some of them very dusty'),
		roundPiece('barrel', `${ID}-keg`, 760, 560, 18, 2, 'a keg of thin, sour ale'),
		piece('bench', `${ID}-booth-bench`, 130, 330, 30, 90, 1, 'a high-backed booth bench, the cushions split'),
		piece('table', `${ID}-booth-table`, 190, 330, 60, 90, 2, 'a booth table deep in shadow, carved with a spider in a web'),
		roundPiece('roundTable', `${ID}-table-1`, 220, 180, 30, 2, 'a small round table, a stub of candle guttering on it'),
		roundPiece('roundTable', `${ID}-table-2`, 400, 200, 30, 2, 'a small round table with three cups and nobody at it'),
		roundPiece('roundTable', `${ID}-table-3`, 300, 450, 30, 2, 'a small round table, wobbling on a short leg'),
		roundPiece('roundTable', `${ID}-table-4`, 470, 360, 30, 2, 'a small round table in the dark middle of the room'),
		roundPiece('roundTable', `${ID}-table-5`, 520, 520, 30, 2, 'a small round table by the bar, a knife stuck in it'),
		// The back room
		roundPiece('roundTable', `${ID}-dice-table`, 920, 230, 35, 2, 'a dice table with a felt top worn through, a lamp hanging low over it'),
		piece('crate', `${ID}-crate`, 875, 365, 30, 30, 2, 'a crate marked "turnips", which it does not smell of'),
		roundPiece('barrel', `${ID}-barrel`, 965, 365, 17, 2, 'an old wine barrel, empty by the sound of it', {
			openable: true,
			contents: [],
			secret: {
				dc: 14,
				description: 'the barrel has a false bottom: under it, a purse somebody hid in a hurry',
				items: [
					{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 15, weight: 0.02 },
					{ id: `${ID}-signet`, name: 'Signet Ring with a Spider', type: 'ring', quantity: 1, weight: 0.1 }
				]
			}
		})
	]
};

export const map = toMap(plan);
