import type { Point, Wall } from '$lib/engine/types';
import { box, frontDoor, piece, roundPiece, toMap, wall, type Plan } from '../castle-waterdeep/kit';

// Blackstaff Tower: a walled courtyard of lawns and old trees, with the black tower of the city's archmage in the
// middle of it. Its walls are thick and eight-sided; the one door, in the south face, opens only when the warden lets
// it, and gives onto the reception hall on the ground floor, where an apprentice receives visitors. The stairs up are
// barred by a curtain of force. The front door, the courtyard gate, is in the south wall
const ID = 'blackstaff-tower';

const CENTER = { x: 600, y: 420 };
// The tower's outer and inner faces, by the distance from the middle to their corners
const OUTER = 230;
const INNER = 190;
// The door goes through the south face, from x 560 to 640
const DOOR = { from: 560, to: 640 };

// The corners of an eight-sided face, flat to the north, south, east and west, going clockwise from the south-east
function octagon(r: number): Point[] {
	return Array.from({ length: 8 }, (_, i) => {
		const angle = ((67.5 - 45 * i) * Math.PI) / 180;
		return { x: Math.round((CENTER.x + r * Math.cos(angle)) * 10) / 10, y: Math.round((CENTER.y + r * Math.sin(angle)) * 10) / 10 };
	}).reverse();
}

// The walls of one face, all round, but for the door in the south side
function face(r: number, description: string): Wall[] {
	const corners = octagon(r);
	const walls: Wall[] = [];
	for (let i = 0; i < 8; i++) {
		const a = corners[i];
		const b = corners[(i + 1) % 8];
		const south = Math.abs(a.y - b.y) < 0.5 && a.y > CENTER.y;
		if (!south) {
			walls.push(wall(a.x, a.y, b.x, b.y, description));
			continue;
		}
		const [west, east] = a.x < b.x ? [a, b] : [b, a];
		walls.push(wall(west.x, west.y, DOOR.from, west.y, description));
		walls.push(wall(DOOR.to, east.y, east.x, east.y, description));
	}
	return walls;
}

const outerSouth = octagon(OUTER).find((p) => p.y > CENTER.y + 100)!.y;
const innerSouth = octagon(INNER).find((p) => p.y > CENTER.y + 100)!.y;

export const plan: Plan = {
	id: ID,
	seed: 408,
	width: 1200,
	height: 1000,
	rooms: [{ x: 100, y: 100, width: 1000, height: 800, floor: 'grass' }],
	shapes: [
		{ floor: 'flagstones', points: octagon(OUTER) },
		{ floor: 'marble', points: octagon(INNER) }
	],
	decor: [
		{ look: 'path', x: 560, y: outerSouth, width: 80, height: 900 - outerSouth },
		{ look: 'runes', x: 550, y: 410, width: 100, height: 100 }
	],
	walls: [
		...box(100, 100, 1000, 800, 'the courtyard wall, black and smooth as glass, without a seam or a handhold', [{ side: 's', from: 560, to: 640 }]),
		...face(OUTER, 'the outer wall of the tower, black stone without a seam, warm to the touch'),
		...face(INNER, 'the inside of the tower wall, black stone carved with runes that glow faintly when nobody looks'),
		// The doorway through the thickness of the wall
		wall(DOOR.from, innerSouth, DOOR.from, outerSouth, 'the side of the deep doorway'),
		wall(DOOR.to, innerSouth, DOOR.to, outerSouth, 'the side of the deep doorway')
	],
	doors: [
		frontDoor(ID, { x: 560, y: 900 }, { x: 640, y: 900 }, 'the courtyard gate, black iron worked into a staff and a star, out to the street'),
		{
			id: `${ID}-tower-door`,
			from: { x: DOOR.from, y: outerSouth },
			to: { x: DOOR.to, y: outerSouth },
			description: 'the door of the tower, which was not there a moment ago; it stands open, and the warden watches who goes through',
			state: 'open'
		}
	],
	objects: [
		// The courtyard
		roundPiece('tree', `${ID}-tree-1`, 250, 250, 55, 4, 'an old shadowtop tree, its leaves dark even at noon'),
		roundPiece('tree', `${ID}-tree-2`, 950, 250, 55, 4, 'an old shadowtop tree, a raven sitting in it watching you'),
		roundPiece('tree', `${ID}-tree-3`, 250, 760, 50, 4, 'a twisted tree with silver bark'),
		roundPiece('tree', `${ID}-tree-4`, 950, 760, 50, 4, 'a tree with leaves the colour of smoke'),
		roundPiece('fountain', `${ID}-fountain`, 210, 500, 45, 1, 'a fountain whose water falls upward into the basin above it'),
		piece('statue', `${ID}-statue`, 990, 500, 56, 56, 4, 'a statue of Khelben Arunsun, the first Blackstaff, leaning on his staff and frowning at the street', {
			secret: {
				dc: 15,
				description: 'words cut small in the base: "The tower answers those who ask it by name"; and in a crack, a slip of paper with a name on it'
			}
		}),
		piece('bench', `${ID}-bench-1`, 420, 800, 80, 28, 1, 'a bench of black stone, cold even in summer'),
		piece('bench', `${ID}-bench-2`, 780, 800, 80, 28, 1, 'a bench of black stone, cold even in summer'),
		// The reception hall
		piece('desk', `${ID}-desk`, 600, 350, 120, 40, 2, 'the reception desk, a quill writing on its own in the visitors\' book'),
		piece('stairs', `${ID}-stairs`, 462, 430, 44, 140, 4, 'the stairs spiralling up into the tower, a shimmering curtain of force across their foot', {
			actions: [{ id: 'touch', label: 'Touch the curtain', result: 'touches the shimmering curtain: it is hard as glass and hums, and a voice says politely "not today"' }]
		}),
		piece('bookcase', `${ID}-books`, 745, 420, 24, 120, 2, 'shelves of books for visitors to read while they wait, all about the honour of being received'),
		piece('chest', `${ID}-coffer`, 700, 500, 50, 34, 2, 'a black coffer with silver corners, unlocked', {
			openable: true,
			contents: [
				{ id: `${ID}-candle`, name: 'Everburning Candle Stub', type: 'miscellanea', quantity: 1, weight: 0.2 },
				{ id: 'parchment', name: 'Sheet of Parchment', type: 'miscellanea', quantity: 2, weight: 0.05 }
			],
			trap: { dc: 14, description: 'a faint rune on the lid: an alarm, it would tell the tower who opened it' }
		})
	]
};

export const map = toMap(plan);
