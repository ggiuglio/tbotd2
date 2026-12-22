import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The House of Gems, hall of the Jewelers' Guild: a marble hall where stones are shown, weighed and sold across a long
// counter, the guild's strongbox behind it, and the guildmaster's office east of the hall. The front door is in the
// south wall
const ID = 'house-of-gems';

export const plan: Plan = {
	id: ID,
	seed: 404,
	width: 1100,
	height: 760,
	rooms: [
		{ x: 100, y: 100, width: 700, height: 460, floor: 'marble' },
		{ x: 800, y: 150, width: 40, height: 70, floor: 'marble' },
		{ x: 840, y: 100, width: 160, height: 260, floor: 'boards' }
	],
	decor: [{ look: 'rug', x: 410, y: 320, width: 80, height: 200 }],
	walls: [
		...box(
			100,
			100,
			700,
			460,
			{ s: 'the front wall of white marble, its windows barred with gilded iron', other: 'a wall of white marble veined with gold, hung with the charters of the guild' },
			[
				{ side: 's', from: 410, to: 490 },
				{ side: 'e', from: 150, to: 220 }
			]
		),
		wall(800, 150, 840, 150, 'a short marble passage'),
		wall(800, 220, 840, 220, 'a short marble passage'),
		...box(840, 100, 160, 260, 'a panelled wall, a portrait of a stern jeweller on it', [{ side: 'w', from: 150, to: 220 }])
	],
	doors: [
		frontDoor(ID, { x: 410, y: 560 }, { x: 490, y: 560 }, 'the bronze-bound front door of the House of Gems, out to the street'),
		{
			id: `${ID}-office-door`,
			from: { x: 840, y: 150 },
			to: { x: 840, y: 220 },
			description: 'the door of the guildmaster\'s office, ajar',
			state: 'open'
		}
	],
	objects: [
		piece('counter', `${ID}-counter`, 450, 260, 400, 44, 3, 'a long counter of black stone topped with velvet, scales and loupes laid out on it'),
		piece('chest', `${ID}-strongbox`, 700, 150, 60, 40, 3, 'an iron strongbox bolted to the floor, with three locks', {
			openable: true,
			locked: true,
			contents: [
				{ id: `${ID}-emerald`, name: 'Uncut Emerald', type: 'miscellanea', quantity: 2, weight: 0.1 },
				{ id: `${ID}-star-ruby`, name: 'Star Ruby', type: 'miscellanea', quantity: 1, weight: 0.1 },
				{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 200, weight: 0.02 }
			],
			trap: { dc: 15, description: 'a needle in the middle lock, its tip dark with something' }
		}),
		piece('cabinet', `${ID}-tools`, 180, 150, 60, 30, 2, 'a cabinet of jeweller\'s tools: files, tongs, polishing wheels'),
		roundPiece('column', `${ID}-column-1`, 250, 400, 18, 4, 'a slim column of green marble'),
		roundPiece('column', `${ID}-column-2`, 650, 400, 18, 4, 'a slim column of green marble'),
		piece('display', `${ID}-case-1`, 170, 470, 80, 50, 2, 'a glass case of rings and brooches, each with a tiny price tag in gold ink'),
		piece('display', `${ID}-case-2`, 730, 470, 80, 50, 2, 'a glass case of uncut stones, labelled with the mines they came from'),
		piece('display', `${ID}-case-3`, 165, 330, 50, 70, 2, 'a glass case with a single great sapphire on a cushion, "not for sale" on a card'),
		// The office
		piece('desk', `${ID}-desk`, 940, 180, 80, 44, 2, 'the guildmaster\'s desk, a ledger open on it'),
		piece('bookcase', `${ID}-ledgers`, 985, 300, 20, 100, 2, 'shelves of ledgers going back two hundred years'),
		piece('cabinet', `${ID}-office-cabinet`, 870, 320, 40, 40, 2, 'a cabinet with a small brass lock, unlocked', {
			openable: true,
			contents: [
				{ id: `${ID}-ledger`, name: 'Ledger of the Jewelers\' Guild', type: 'miscellanea', quantity: 1, weight: 3 },
				{ id: `${ID}-wax`, name: 'Stick of Sealing Wax', type: 'miscellanea', quantity: 2, weight: 0.1 }
			]
		})
	]
};

export const map = toMap(plan);
