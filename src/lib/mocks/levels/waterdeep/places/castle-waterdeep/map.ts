import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from './kit';

// Castle Waterdeep, only the part a visitor gets into: the gate hall inside the main door, the guard room west of
// it, and north of it the petition hall where the guard's magistrate hears complaints. The rest of the fortress,
// the barracks and the armouries, is beyond doors nobody opens for visitors. The front door is in the south wall
const ID = 'castle-waterdeep';

const STONE = 'a massive wall of grey granite blocks, each as big as a cart';

export const plan: Plan = {
	id: ID,
	seed: 406,
	width: 1400,
	height: 1100,
	rooms: [
		// The gate hall
		{ x: 600, y: 600, width: 400, height: 400, floor: 'flagstones' },
		// The guard room, and the passage to it
		{ x: 100, y: 600, width: 460, height: 400, floor: 'flagstones' },
		{ x: 560, y: 780, width: 40, height: 80, floor: 'flagstones' },
		// The petition hall, and the passage to it
		{ x: 400, y: 100, width: 800, height: 460, floor: 'marble' },
		{ x: 760, y: 560, width: 80, height: 40, floor: 'flagstones' }
	],
	decor: [{ look: 'rug', x: 760, y: 220, width: 80, height: 330 }],
	walls: [
		...box(
			600,
			600,
			400,
			400,
			{ s: 'the inside of the castle\'s gate wall, a murder hole above the door', other: STONE },
			[
				{ side: 's', from: 760, to: 840 },
				{ side: 'w', from: 780, to: 860 },
				{ side: 'n', from: 760, to: 840 }
			]
		),
		...box(100, 600, 460, 400, { w: 'a wall hung with spears, shields and a roster of the watch', other: STONE }, [{ side: 'e', from: 780, to: 860 }]),
		wall(560, 780, 600, 780, 'the side of a short vaulted passage'),
		wall(560, 860, 600, 860, 'the side of a short vaulted passage'),
		...box(
			400,
			100,
			800,
			460,
			{ n: 'the north wall of the petition hall, the arms of Waterdeep carved huge above the magistrate\'s bench', other: 'a wall of dressed stone hung with the banners of the city guard' },
			[{ side: 's', from: 760, to: 840 }]
		),
		wall(760, 560, 760, 600, 'the side of a short vaulted passage'),
		wall(840, 560, 840, 600, 'the side of a short vaulted passage')
	],
	doors: [
		frontDoor(ID, { x: 760, y: 1000 }, { x: 840, y: 1000 }, 'the castle\'s great oaken door, a postern cut in it, out to the street'),
		{
			id: `${ID}-guardroom-door`,
			from: { x: 600, y: 780 },
			to: { x: 600, y: 860 },
			description: 'the guard room door, iron-bound, left open for the sergeant\'s shouts',
			state: 'open'
		},
		{
			id: `${ID}-hall-door`,
			from: { x: 760, y: 600 },
			to: { x: 840, y: 600 },
			description: 'the double doors to the petition hall, open during hearings',
			state: 'open'
		}
	],
	objects: [
		// The gate hall
		roundPiece('column', `${ID}-gate-column-1`, 680, 680, 20, 4, 'a squat column holding up the vault'),
		roundPiece('column', `${ID}-gate-column-2`, 920, 680, 20, 4, 'a squat column holding up the vault'),
		roundPiece('column', `${ID}-gate-column-3`, 680, 920, 20, 4, 'a squat column holding up the vault'),
		roundPiece('column', `${ID}-gate-column-4`, 920, 920, 20, 4, 'a squat column holding up the vault'),
		roundPiece('brazier', `${ID}-gate-brazier`, 950, 800, 18, 2, 'an iron brazier, the guards warming their hands at it'),
		// The guard room
		piece('table', `${ID}-guard-table`, 330, 800, 140, 70, 2, 'a heavy table with a game of cards and a pile of copper bits'),
		piece('bench', `${ID}-bench-1`, 330, 745, 140, 20, 1, 'a long bench'),
		piece('bench', `${ID}-bench-2`, 330, 855, 140, 20, 1, 'a long bench'),
		piece('rack', `${ID}-rack-1`, 125, 700, 30, 140, 2, 'a rack of spears and halberds'),
		piece('rack', `${ID}-rack-2`, 125, 900, 30, 120, 2, 'a rack of crossbows, strings slack'),
		piece('bed', `${ID}-cot-1`, 250, 960, 90, 50, 1, 'a guard\'s cot, the blanket folded square'),
		piece('bed', `${ID}-cot-2`, 380, 960, 90, 50, 1, 'a guard\'s cot, unmade'),
		piece('chest', `${ID}-arms-chest`, 480, 650, 60, 40, 3, 'a locked arms chest stamped with the castle\'s mark', {
			openable: true,
			locked: true,
			contents: [
				{ id: 'spear', name: 'Spear', type: 'weapon', quantity: 2, weight: 3, damage: { count: 1, sides: 6 }, strike: 'poke' },
				{ id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 }
			]
		}),
		// The petition hall
		piece('desk', `${ID}-bench`, 800, 180, 220, 50, 3, 'the magistrate\'s bench, raised on a step, a gavel and a stack of petitions on it'),
		roundPiece('column', `${ID}-hall-column-1`, 480, 200, 22, 4, 'a fluted column'),
		roundPiece('column', `${ID}-hall-column-2`, 1120, 200, 22, 4, 'a fluted column'),
		roundPiece('column', `${ID}-hall-column-3`, 480, 480, 22, 4, 'a fluted column'),
		roundPiece('column', `${ID}-hall-column-4`, 1120, 480, 22, 4, 'a fluted column'),
		piece('pew', `${ID}-pew-1`, 620, 330, 200, 30, 1, 'a bench for petitioners, polished by a thousand nervous waits'),
		piece('pew', `${ID}-pew-2`, 980, 330, 200, 30, 1, 'a bench for petitioners'),
		piece('pew', `${ID}-pew-3`, 620, 430, 200, 30, 1, 'a bench for petitioners'),
		piece('pew', `${ID}-pew-4`, 980, 430, 200, 30, 1, 'a bench for petitioners'),
		piece('lectern', `${ID}-roll`, 560, 160, 40, 30, 1, 'a lectern with the roll of petitions: a name and a grievance on every line', {
			actions: [{ id: 'sign', label: 'Add a petition', result: 'writes a name and a grievance at the bottom of the roll; the clerk will call it, in a tenday or two' }]
		})
	]
};

export const map = toMap(plan);
