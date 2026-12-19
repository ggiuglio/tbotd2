import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The Spires of the Morning, temple of Lathander: a narthex inside the doors, then the nave, all rose and gold, with
// the altar and the sun set in the floor before it at the north end, and the chapel of healing east of the nave.
// The front door is in the south wall of the narthex
const ID = 'spires-of-the-morning';

export const plan: Plan = {
	id: ID,
	seed: 409,
	width: 1400,
	height: 1100,
	rooms: [
		// The narthex
		{ x: 450, y: 800, width: 500, height: 200, floor: 'marble' },
		{ x: 650, y: 760, width: 100, height: 40, floor: 'marble' },
		// The nave
		{ x: 300, y: 100, width: 800, height: 660, floor: 'tiles' },
		// The chapel of healing, and the passage to it
		{ x: 1100, y: 200, width: 40, height: 80, floor: 'boards' },
		{ x: 1140, y: 100, width: 160, height: 400, floor: 'boards' }
	],
	decor: [
		{ look: 'sunburst', x: 630, y: 260, width: 140, height: 140 },
		{ look: 'rug', x: 650, y: 410, width: 100, height: 330 }
	],
	walls: [
		...box(450, 800, 500, 200, { s: 'the temple front, rose-coloured stone, its doors facing the sunrise', other: 'a wall of rose marble with gilded sunbursts' }, [
			{ side: 's', from: 660, to: 740 },
			{ side: 'n', from: 650, to: 750 }
		]),
		wall(650, 760, 650, 800, 'the side of an arch of gilded stone'),
		wall(750, 760, 750, 800, 'the side of an arch of gilded stone'),
		...box(
			300,
			100,
			800,
			660,
			{ n: 'the east-facing wall behind the altar, a round window of rose glass in it where the dawn comes through', other: 'a tall wall of rose stone, its windows of golden glass throwing warm light across the floor' },
			[
				{ side: 's', from: 650, to: 750 },
				{ side: 'e', from: 200, to: 280 }
			]
		),
		wall(1100, 200, 1140, 200, 'a short passage painted with a sunrise'),
		wall(1100, 280, 1140, 280, 'a short passage painted with a sunrise'),
		...box(1140, 100, 160, 400, 'a whitewashed wall, a sun painted over each bed', [{ side: 'w', from: 200, to: 280 }])
	],
	doors: [
		frontDoor(ID, { x: 660, y: 1000 }, { x: 740, y: 1000 }, 'the great doors of the temple, gilded with a rising sun, out to the street'),
		{
			id: `${ID}-chapel-door`,
			from: { x: 1140, y: 200 },
			to: { x: 1140, y: 280 },
			description: 'a door to the chapel of healing, open, a smell of herbs coming through',
			state: 'open'
		}
	],
	objects: [
		// The narthex
		piece('statue', `${ID}-statue-1`, 520, 870, 56, 56, 4, 'a statue of Lathander as a young man with a rising sun behind his head'),
		piece('statue', `${ID}-statue-2`, 880, 870, 56, 56, 4, 'a statue of a dawn-priestess holding up a disc of gold'),
		piece('chest', `${ID}-offerings`, 860, 960, 50, 30, 2, 'an offering box with a slot in its lid, locked', {
			openable: true,
			locked: true,
			contents: [{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 34, weight: 0.02 }]
		}),
		// The nave
		piece('altar', `${ID}-altar`, 700, 180, 160, 50, 4, 'the altar of the Morninglord, white stone under a cloth of rose and gold, fresh flowers laid on it every dawn', {
			actions: [{ id: 'pray', label: 'Pray at the altar', result: 'kneels at the altar; the light through the rose window seems to warm on the back of the neck' }]
		}),
		roundPiece('brazier', `${ID}-brazier-1`, 580, 180, 16, 2, 'a golden brazier of sweet-smelling coals'),
		roundPiece('brazier', `${ID}-brazier-2`, 820, 180, 16, 2, 'a golden brazier of sweet-smelling coals'),
		roundPiece('column', `${ID}-column-1`, 360, 200, 22, 4, 'a slender column twisting up like a vine, gilded at the top'),
		roundPiece('column', `${ID}-column-2`, 1040, 200, 22, 4, 'a slender column twisting up like a vine, gilded at the top'),
		piece('pew', `${ID}-pew-1`, 500, 430, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-2`, 900, 430, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-3`, 500, 510, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-4`, 900, 510, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-5`, 500, 590, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-6`, 900, 590, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-7`, 500, 670, 220, 28, 1, 'a pew of pale wood'),
		piece('pew', `${ID}-pew-8`, 900, 670, 220, 28, 1, 'a pew of pale wood'),
		// The chapel of healing
		piece('bed', `${ID}-bed-1`, 1255, 170, 70, 44, 1, 'a clean narrow bed for the sick'),
		piece('bed', `${ID}-bed-2`, 1255, 260, 70, 44, 1, 'a narrow bed, a sleeping carter in it snoring'),
		piece('bed', `${ID}-bed-3`, 1255, 350, 70, 44, 1, 'a clean narrow bed for the sick'),
		piece('cabinet', `${ID}-remedies`, 1170, 450, 40, 60, 2, 'a cabinet of remedies', {
			openable: true,
			contents: [
				{ id: `${ID}-bandages`, name: 'Roll of Bandages', type: 'miscellanea', quantity: 3, weight: 0.2 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5 }
			]
		})
	]
};

export const map = toMap(plan);
