import { box, frontDoor, piece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// The Map House, hall of the Surveyors' and Mapmakers' Guild: a long drawing hall with map tables under the windows,
// the north wall all pigeonholes of rolled maps, a counter where copies are sold, and the archive east of the hall.
// The front door is in the south wall
const ID = 'map-house';

export const plan: Plan = {
	id: ID,
	seed: 405,
	width: 1060,
	height: 750,
	rooms: [
		{ x: 100, y: 100, width: 650, height: 450, floor: 'boards' },
		{ x: 750, y: 150, width: 40, height: 70, floor: 'boards' },
		{ x: 790, y: 100, width: 170, height: 260, floor: 'boards' }
	],
	decor: [{ look: 'mosaic', x: 370, y: 400, width: 100, height: 100 }],
	walls: [
		...box(
			100,
			100,
			650,
			450,
			{ s: 'the front wall, with wide windows for the light the mapmakers need', other: 'a wall papered with old charts of the coast, pinned over one another' },
			[
				{ side: 's', from: 380, to: 450 },
				{ side: 'e', from: 150, to: 220 }
			]
		),
		wall(750, 150, 790, 150, 'a short passage lined with framed maps of the city'),
		wall(750, 220, 790, 220, 'a short passage lined with framed maps of the city'),
		...box(790, 100, 170, 260, 'a windowless archive wall, kept dry with pots of salt', [{ side: 'w', from: 150, to: 220 }])
	],
	doors: [
		frontDoor(ID, { x: 380, y: 550 }, { x: 450, y: 550 }, 'the front door of the Map House, a compass rose painted on it, out to the street'),
		{
			id: `${ID}-archive-door`,
			from: { x: 790, y: 150 },
			to: { x: 790, y: 220 },
			description: 'the archive door, propped open with a brass weight',
			state: 'open'
		}
	],
	objects: [
		piece('bookcase', `${ID}-pigeonholes`, 400, 115, 500, 24, 2, 'pigeonholes from floor to ceiling, each with a rolled map and a label: Neverwinter, Luskan, the High Forest, Undermountain (incomplete)'),
		piece('mapTable', `${ID}-table-1`, 270, 290, 120, 80, 2, 'a slanted drawing table with a half-finished map of the Sword Coast pinned to it'),
		piece('mapTable', `${ID}-table-2`, 520, 290, 120, 80, 2, 'a drawing table with a survey of the Castle Ward, the streets inked and the houses still in pencil'),
		piece('counter', `${ID}-counter`, 680, 330, 40, 160, 3, 'the sales counter, copies of maps fanned out on it under glass weights'),
		piece('lectern', `${ID}-ledger`, 160, 460, 36, 30, 1, 'a lectern with the guild\'s register of surveys, open at the last page'),
		piece('chest', `${ID}-tools`, 600, 505, 60, 34, 2, 'a chest of surveying tools', {
			openable: true,
			contents: [
				{ id: `${ID}-chain`, name: 'Surveyor\'s Chain', type: 'miscellanea', quantity: 1, weight: 6 },
				{ id: `${ID}-compass`, name: 'Brass Compass', type: 'miscellanea', quantity: 1, weight: 0.5 },
				{ id: 'chalk', name: 'Piece of Chalk', type: 'miscellanea', quantity: 4, weight: 0.05 }
			]
		}),
		// The archive
		piece('bookcase', `${ID}-archive-shelf-1`, 875, 115, 150, 24, 2, 'shelves of map cases, sealed with the guild\'s wax'),
		piece('bookcase', `${ID}-archive-shelf-2`, 945, 260, 24, 130, 2, 'shelves of survey books, the oldest bound in sharkskin'),
		piece('cabinet', `${ID}-archive-cabinet`, 830, 320, 50, 40, 2, 'a flat cabinet with wide shallow drawers', {
			openable: true,
			contents: [{ id: `${ID}-old-map`, name: 'Old Map of Undermountain (First Level)', type: 'miscellanea', quantity: 1, weight: 0.2 }],
			secret: {
				dc: 14,
				description: 'a drawer is shallower than the rest: under a false bottom lies a map of tunnels beneath the Castle Ward, marked "do not copy"',
				items: [{ id: `${ID}-secret-map`, name: 'Map of the Tunnels under the Castle Ward', type: 'miscellanea', quantity: 1, weight: 0.1 }]
			}
		})
	]
};

export const map = toMap(plan);
