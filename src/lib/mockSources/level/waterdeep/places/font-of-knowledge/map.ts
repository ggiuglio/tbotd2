import { box, frontDoor, piece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The Font of Knowledge, temple of Oghma: an entrance hall with Oghma's scroll set in the floor, and north of it the
// great library, its stacks in rows to the east and west and reading tables down the middle, the Loremaster's desk at
// the north end and a locked case of rare books. The front door is in the south wall of the entrance hall
const ID = 'font-of-knowledge';

export const plan: Plan = {
	id: ID,
	seed: 410,
	width: 1500,
	height: 1100,
	rooms: [
		// The entrance hall
		{ x: 550, y: 750, width: 400, height: 250, floor: 'marble' },
		{ x: 710, y: 710, width: 80, height: 40, floor: 'marble' },
		// The library
		{ x: 150, y: 100, width: 1200, height: 610, floor: 'boards' }
	],
	decor: [{ look: 'mosaic', x: 695, y: 805, width: 110, height: 110 }],
	walls: [
		...box(550, 750, 400, 250, { s: 'the temple front of pale grey stone, carved with lines of script in a dozen tongues', other: 'a wall carved with the names of the great sages' }, [
			{ side: 's', from: 710, to: 790 },
			{ side: 'n', from: 710, to: 790 }
		]),
		wall(710, 710, 710, 750, 'the side of an arch carved with an open book'),
		wall(790, 710, 790, 750, 'the side of an arch carved with an open book'),
		...box(150, 100, 1200, 610, 'a high library wall, lined with lamps behind glass so no flame comes near the books', [{ side: 's', from: 710, to: 790 }])
	],
	doors: [frontDoor(ID, { x: 710, y: 1000 }, { x: 790, y: 1000 }, 'the doors of the Font of Knowledge, carved like the covers of a book, out to the street')],
	objects: [
		// The entrance hall
		piece('statue', `${ID}-statue-oghma`, 620, 820, 60, 60, 4, 'a statue of Oghma, the Binder of What Is Known, a scroll in one hand and a quill in the other'),
		piece('statue', `${ID}-statue-sage`, 880, 820, 60, 60, 4, 'a statue of a blind sage listening to a book being read'),
		piece('lectern', `${ID}-guest-book`, 620, 940, 36, 28, 1, 'a lectern with the book of visitors, each asked to write one thing they know', {
			actions: [{ id: 'write', label: 'Write something you know', result: 'writes a line in the book of visitors; the ink dries at once, and the page turns itself' }]
		}),
		// The library: stacks in rows east and west
		...[230, 350, 470, 1030, 1150, 1270].flatMap((x, i) => [
			piece('bookcase', `${ID}-stack-${i * 2 + 1}`, x, 290, 30, 200, 2, 'a double-sided stack of books, ladders hooked to it'),
			piece('bookcase', `${ID}-stack-${i * 2 + 2}`, x, 560, 30, 200, 2, 'a double-sided stack of books, ladders hooked to it')
		]),
		piece('desk', `${ID}-loremaster-desk`, 750, 150, 200, 40, 2, 'the Loremaster\'s desk, piled with catalogues and requests for books'),
		piece('table', `${ID}-reading-1`, 650, 300, 140, 60, 2, 'a reading table, a book on herbs left open on it'),
		piece('table', `${ID}-reading-2`, 850, 300, 140, 60, 2, 'a reading table with a lamp and a stack of histories'),
		piece('table', `${ID}-reading-3`, 650, 480, 140, 60, 2, 'a reading table, a scholar\'s notes spread over it'),
		piece('table', `${ID}-reading-4`, 850, 480, 140, 60, 2, 'a reading table with a book of maps of the North'),
		piece('display', `${ID}-rare-books`, 750, 620, 120, 40, 2, 'a locked case of rare books under glass: a herbal from Myth Drannor, a book of the Netherese, an Undermountain bestiary', {
			openable: true,
			locked: true,
			contents: [
				{ id: `${ID}-bestiary`, name: 'Bestiary of Undermountain', type: 'miscellanea', quantity: 1, weight: 4 },
				{ id: `${ID}-herbal`, name: 'Herbal of Myth Drannor', type: 'miscellanea', quantity: 1, weight: 3 }
			]
		})
	]
};

export const map = toMap(plan);
