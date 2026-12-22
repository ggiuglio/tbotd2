// Draws the pencil sketch of the street: node scripts/draw-street.mjs
// It lines up with the walls, doors and objects in src/lib/mockSources/level/street/map.ts:
// when those move, move them here too
import {
	PAPER,
	PENCIL,
	begin,
	between,
	circle,
	circleShape,
	crate,
	dot,
	fill,
	flagstones,
	hatch,
	jit,
	line,
	pebbles,
	rand,
	rect,
	rectShape,
	save,
	stain,
	straw,
	stroke
} from './pencil.mjs';

const MAP = { x: 0, y: 0, width: 1600, height: 900 };
const LEFT = 100;
const RIGHT = 1500;
const NORTH = 350;
const SOUTH = 550;
// How far back from the street the houses go
const DEPTH = 220;

// The houses seen from above, by the stretch of street they front; the gaps between them are alleys
const NORTH_HOUSES = [
	{ from: 150, to: 500, door: [300, 380] }, // the inn
	{ from: 560, to: 840 }, // the cobbler
	{ from: 900, to: 1140 }, // the narrow house
	{ from: 1200, to: 1450 } // the chandler
];
const SOUTH_HOUSES = [
	{ from: 150, to: 430 }, // the bakery
	{ from: 500, to: 1000, door: [710, 790], stone: true }, // the old manor
	{ from: 1060, to: 1450 } // the smithy
];

// Only the street, the houses and the alleys between them are drawn on
begin(MAP, 71, [{ x: LEFT, y: NORTH - DEPTH, width: RIGHT - LEFT, height: SOUTH - NORTH + 2 * DEPTH }]);

// --- The street: worn paving, a gutter down the middle, grit and puddles

flagstones(LEFT, NORTH, RIGHT - LEFT, SOUTH - NORTH);
stroke(
	[
		[LEFT, 452],
		[420, 446],
		[780, 455],
		[1150, 447],
		[RIGHT, 453]
	],
	{ w: 1.6, o: 0.35, j: 1.2, step: 30 }
);
pebbles(LEFT, NORTH, RIGHT - LEFT, SOUTH - NORTH, 90);
for (const [x, y, rx, ry] of [
	[610, 500, 46, 14],
	[1010, 400, 34, 12],
	[330, 430, 28, 10],
	[1390, 470, 40, 13]
]) {
	stain(x, y, rx, ry, 0.1);
}

// --- The alleys: dark, with rubbish at their mouths

function alley(x1, x2, front, back) {
	const top = Math.min(front, back);
	const height = Math.abs(back - front);
	fill(rectShape(x1, top, x2 - x1, height), PENCIL, 0.22);
	hatch(x1, top, x2 - x1, height, { angle: 60, gap: 5, o: 0.45 });
	const toStreet = front < back ? 1 : -1;
	for (let i = 0; i < 3; i++) {
		crate(between(x1 + 12, x2 - 12), front + toStreet * between(14, 60), between(7, 11), between(0, 90));
	}
	straw((x1 + x2) / 2, front + toStreet * 22, (x2 - x1) / 2 - 4, 14, 18);
}

function alleys(houses, front, back) {
	let x = LEFT;
	for (const house of [...houses, { from: RIGHT }]) {
		if (house.from > x) alley(x, house.from, front, back);
		x = house.to;
	}
}
alleys(NORTH_HOUSES, NORTH, NORTH - DEPTH);
alleys(SOUTH_HOUSES, SOUTH, SOUTH + DEPTH);

// --- The houses: a roof with its ridge along the street, tiles, a chimney, and a step at the door

function house({ from, to, door, stone }, front, back) {
	const top = Math.min(front, back);
	const width = to - from;
	const ridge = (front + back) / 2;
	const toStreet = front > back ? 1 : -1;
	fill(rectShape(from, top, width, DEPTH), PAPER);
	fill(rectShape(from, top, width, DEPTH), PENCIL, stone ? 0.1 : 0.06);
	// The slope away from the street lies in shadow
	fill(rectShape(from, Math.min(ridge, back), width, DEPTH / 2), PENCIL, 0.07);

	// Rows of tiles, or slates on the manor
	const row = stone ? 16 : 12;
	for (let y = top + row; y < top + DEPTH - 2; y += row) {
		line(from + 2, y, to - 2, y, { w: 0.6, o: 0.35, j: 0.6, passes: 1, over: 0 });
		for (let x = from + between(4, row); x < to - 3; x += between(row * 0.8, row * 1.5)) {
			line(x, y - row + 1, x, y - 1, { w: 0.5, o: 0.25, j: 0.3, passes: 1, over: 0 });
		}
	}
	line(from, ridge, to, ridge, { w: 2, o: 0.8, j: 0.6 });
	rect(from, top, width, DEPTH, { w: 2.2, o: 0.9, j: 0.7, passes: 3 });

	// A chimney on the far slope, and its smoke
	const cx = from + width * between(0.25, 0.75);
	const cy = ridge - toStreet * between(30, 60);
	fill(rectShape(cx - 11, cy - 9, 22, 18), PAPER);
	fill(rectShape(cx - 11, cy - 9, 22, 18), PENCIL, 0.15);
	rect(cx - 11, cy - 9, 22, 18, { w: 1.3, o: 0.85, j: 0.4 });
	fill(rectShape(cx - 6, cy - 4, 12, 8), PENCIL, 0.55);

	// A dormer or two on the street side
	for (let x = from + 50; x < to - 40; x += between(90, 130)) {
		if (door && x > door[0] - 30 && x < door[1] + 30) continue;
		const y = ridge + toStreet * 55;
		fill(rectShape(x - 12, y - 14, 24, 28), PAPER);
		rect(x - 12, y - 14, 24, 28, { w: 1, o: 0.75, j: 0.4 });
		line(x, y - 14, x, y + 14, { w: 0.8, o: 0.6, passes: 1, over: 0 });
	}

	// The step in front of a door that can be entered, and the wear leading to it
	if (door) {
		const [x1, x2] = door;
		const y = toStreet > 0 ? front : front - 14;
		fill(rectShape(x1 - 6, y, x2 - x1 + 12, 14), PAPER);
		fill(rectShape(x1 - 6, y, x2 - x1 + 12, 14), PENCIL, 0.08);
		rect(x1 - 6, y, x2 - x1 + 12, 14, { w: 1.2, o: 0.8, j: 0.5 });
		stain((x1 + x2) / 2, front + toStreet * 34, (x2 - x1) / 2, 16, 0.07);
	}
}

for (const each of NORTH_HOUSES) house(each, NORTH, NORTH - DEPTH);
for (const each of SOUTH_HOUSES) house(each, SOUTH, SOUTH + DEPTH);

// The sign of the inn, hung over the street by its door
line(392, NORTH, 392, NORTH + 26, { w: 1.4, o: 0.85, passes: 2, over: 0 });
fill(rectShape(383, NORTH + 8, 18, 14), PAPER);
rect(383, NORTH + 8, 18, 14, { w: 1, o: 0.85, j: 0.3 });

// --- The ends: the barred town gate west, the overturned cart east

for (const y of [NORTH + 4, 450, SOUTH - 4]) {
	fill(rectShape(LEFT, y - 9, 16, 18), PENCIL, 0.3);
	rect(LEFT, y - 9, 16, 18, { w: 1.3, o: 0.85, j: 0.4 });
}
for (let y = NORTH + 16; y < SOUTH - 12; y += 11) {
	if (Math.abs(y - 450) < 12) continue;
	line(LEFT + 3, y, LEFT + 3, y + 9, { w: 2.4, o: 0.7, passes: 1, over: 0 });
}
line(LEFT + 9, NORTH + 20, LEFT + 9, SOUTH - 20, { w: 2.2, o: 0.6, j: 0.5 });

{
	// The cart on its side, its wheels in the air and its barrels rolled into the street's end
	const x = RIGHT - 46;
	fill(rectShape(x, 392, 40, 120), PAPER);
	fill(rectShape(x, 392, 40, 120), PENCIL, 0.1);
	rect(x, 392, 40, 120, { w: 1.6, o: 0.85, j: 0.6, passes: 3 });
	for (let y = 404; y < 512; y += 13) line(x + 2, y, x + 38, y, { w: 0.6, o: 0.4, passes: 1, over: 0 });
	for (const y of [410, 494]) {
		circle(x - 4, y, 17, { w: 1.6, o: 0.85, j: 0.6 });
		circle(x - 4, y, 4, { w: 1, o: 0.8, j: 0.3 });
		for (let i = 0; i < 8; i++) {
			const angle = (i / 8) * Math.PI * 2;
			line(x - 4, y, x - 4 + Math.cos(angle) * 16, y + Math.sin(angle) * 16, { w: 0.7, o: 0.6, passes: 1, over: 0 });
		}
	}
	for (const [bx, by] of [
		[RIGHT - 20, 372],
		[RIGHT - 24, 530],
		[RIGHT - 62, 536]
	]) {
		barrel(bx, by, 12);
	}
}

// --- The objects

// A barrel on its end: staves around the rim, a hoop and the lid
function barrel(x, y, r) {
	fill(circleShape(x, y, r), PAPER);
	fill(circleShape(x, y, r), PENCIL, 0.08);
	circle(x, y, r, { w: 1.4, o: 0.85, j: 0.5 });
	circle(x, y, r - 3.5, { w: 0.8, o: 0.6, j: 0.4, passes: 1 });
	for (let i = 0; i < 4; i++) {
		const lean = jit(0.2);
		const offset = (i - 1.5) * (r / 2.4);
		const half = Math.sqrt(Math.max(0, (r - 4) ** 2 - offset ** 2));
		line(x + offset - lean * half, y - half, x + offset + lean * half, y + half, { w: 0.5, o: 0.4, passes: 1, over: 0 });
	}
}

// The ale barrels outside the inn, objects at (430, 372) and (466, 370) with radius 16
barrel(430, 372, 16);
barrel(466, 370, 16);
stain(466, 370, 6, 5, 0.12);

// The well, an object at (850, 450) with radius 32: a ring of stones around dark water
{
	const cx = 850;
	const cy = 450;
	stain(cx + 4, cy + 5, 40, 38, 0.08);
	fill(circleShape(cx, cy, 32), PAPER);
	fill(circleShape(cx, cy, 32), PENCIL, 0.1);
	fill(circleShape(cx, cy, 20), PENCIL, 0.6);
	circle(cx, cy, 32, { w: 2, o: 0.9, j: 0.8, passes: 3 });
	circle(cx, cy, 20, { w: 1.5, o: 0.85, j: 0.6 });
	for (let i = 0; i < 12; i++) {
		const angle = (i / 12) * Math.PI * 2 + jit(0.08);
		line(cx + Math.cos(angle) * 20, cy + Math.sin(angle) * 20, cx + Math.cos(angle) * 32, cy + Math.sin(angle) * 32, {
			w: 0.9,
			o: 0.7,
			passes: 1,
			over: 0
		});
	}
	// The beam across it, the rope and the bucket on the rim
	line(cx - 36, cy - 6, cx + 36, cy + 6, { w: 3.2, o: 0.85, j: 0.4 });
	stroke(
		[
			[cx, cy],
			[cx + 8, cy + 14],
			[cx + 20, cy + 22]
		],
		{ w: 0.9, o: 0.8, j: 0.6, step: 40 }
	);
	fill(circleShape(cx + 23, cy + 24, 7), PAPER);
	circle(cx + 23, cy + 24, 7, { w: 1.1, o: 0.85, j: 0.3 });
	dot(cx + 23, cy + 24, 2.2, 0.5);
}

// The smithy's quenching trough, an object at (1280, 530), 110 by 28
{
	const x = 1280 - 55;
	const y = 530 - 14;
	fill(rectShape(x, y, 110, 28), PAPER);
	fill(rectShape(x, y, 110, 28), PENCIL, 0.1);
	fill(rectShape(x + 5, y + 5, 100, 18), PENCIL, 0.45);
	rect(x, y, 110, 28, { w: 1.6, o: 0.9, j: 0.5, passes: 3 });
	rect(x + 5, y + 5, 100, 18, { w: 0.9, o: 0.7, j: 0.4 });
	for (let i = 0; i < 14; i++) dot(x + between(-10, 120), y - between(2, 14), between(0.6, 1.4), 0.4);
}

// The crate of horseshoes, an object at (1110, 528), 34 by 34
crate(1110, 528, 17, 0);
for (const [dx, dy, turn] of [
	[-6, -5, 0.3],
	[5, 4, 2.1],
	[-3, 7, 4]
]) {
	circle(1110 + dx, 528 + dy, 4.5, { w: 1.1, o: 0.8, j: 0.2, passes: 1, from: turn, sweep: Math.PI * 1.4 });
}

void rand;
save('maps/street');
