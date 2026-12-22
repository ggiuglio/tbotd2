// Draws the pencil sketch of the inn under the map: node scripts/draw-inn.mjs
// It lines up with the walls, doors and objects of the inn in src/lib/mockSources/level/crypt/map.ts:
// when those move, move them here too
import { PAPER, PENCIL, begin, between, circle, circleShape, dot, ellipseShape, fill, hatch, jit, line, rand, rect, rectShape, save, stroke } from './pencil.mjs';

const AREA = { x: 100, y: 100, width: 700, height: 500 };
const RIGHT = AREA.x + AREA.width;
const BOTTOM = AREA.y + AREA.height;

begin(AREA, 11);

// --- The floor: boards running east to west, with their joints, nails, grain and knots

for (let y = AREA.y; y < BOTTOM; ) {
	const height = between(24, 33);
	if (y > AREA.y) line(AREA.x, y, RIGHT, y, { w: 0.9, o: 0.5, j: 0.6 });
	const bottom = Math.min(y + height, BOTTOM);
	for (let x = AREA.x + between(30, 220); x < RIGHT - 20; x += between(130, 330)) {
		line(x, y, x, bottom, { w: 0.9, o: 0.5, passes: 1, over: 0 });
		for (const side of [-4, 4]) {
			dot(x + side, y + 5, 0.8, 0.5);
			dot(x + side, bottom - 5, 0.8, 0.5);
		}
	}
	for (let i = 0; i < 7; i++) {
		const x = between(AREA.x, RIGHT - 60);
		const gy = between(y + 4, bottom - 4);
		line(x, gy, Math.min(x + between(30, 160), RIGHT), gy + jit(1.5), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
	}
	if (rand() < 0.45) {
		const kx = between(AREA.x + 20, RIGHT - 20);
		const ky = between(y + 8, bottom - 8);
		circle(kx, ky, between(1.5, 3), { w: 0.7, o: 0.45, j: 0.4, passes: 1 });
		circle(kx, ky, between(5, 7), { w: 0.5, o: 0.25, j: 0.8, passes: 1, from: rand() * 6, sweep: 4 });
	}
	y += height;
}

// Stains and scuffs
for (const [x, y, r] of [
	[480, 330, 14],
	[250, 370, 9],
	[620, 420, 11],
	[205, 525, 8],
	[455, 150, 7]
]) {
	fill(ellipseShape(x, y, r, r * 0.7), PENCIL, 0.05);
	circle(x, y, r * 0.85, { w: 0.5, o: 0.2, j: 2, passes: 1 });
}

// --- The walls: shading all along the inside, darker in the corners

const EDGE = 9;
hatch(AREA.x, AREA.y, AREA.width, EDGE, { o: 0.42 });
hatch(AREA.x, BOTTOM - EDGE, AREA.width, EDGE, { o: 0.42 });
hatch(AREA.x, AREA.y, EDGE, AREA.height, { o: 0.42 });
hatch(RIGHT - EDGE, AREA.y, EDGE, AREA.height, { o: 0.42 });
for (const [x, y] of [
	[AREA.x, AREA.y],
	[RIGHT - 22, AREA.y],
	[AREA.x, BOTTOM - 22],
	[RIGHT - 22, BOTTOM - 22]
]) {
	hatch(x, y, 22, 22, { angle: -45, gap: 3.5, o: 0.35 });
}
// The east wall is rough planks: their ends show
for (let y = AREA.y + 14; y < BOTTOM - 10; y += between(20, 30)) {
	line(RIGHT - EDGE - 2, y, RIGHT, y, { w: 0.9, o: 0.55, passes: 1 });
}

// --- The hearth, west wall from 100 to 250: stone surround, the fire, and a flagstone apron

const HEARTH = { x: 100, y: 170 };
fill(ellipseShape(HEARTH.x, HEARTH.y, 64, 68), PAPER);
fill(ellipseShape(HEARTH.x, HEARTH.y, 64, 68), PENCIL, 0.06);
circle(HEARTH.x, HEARTH.y, 66, { w: 1.1, o: 0.7, j: 1.2, from: -Math.PI / 2 + 0.05, sweep: Math.PI - 0.1 });
circle(HEARTH.x, HEARTH.y, 40, { w: 0.8, o: 0.5, j: 1, passes: 1, from: -Math.PI / 2 + 0.1, sweep: Math.PI - 0.2 });
for (const angle of [-1.2, -0.75, -0.3, 0.2, 0.65, 1.1]) {
	line(
		HEARTH.x + Math.cos(angle) * 41,
		HEARTH.y + Math.sin(angle) * 41,
		HEARTH.x + Math.cos(angle) * 65,
		HEARTH.y + Math.sin(angle) * 65,
		{ w: 0.8, o: 0.5, passes: 1 }
	);
}
for (const angle of [-0.95, 0, 0.9]) {
	line(HEARTH.x + Math.cos(angle) * 18, HEARTH.y + Math.sin(angle) * 18, HEARTH.x + Math.cos(angle) * 40, HEARTH.y + Math.sin(angle) * 40, {
		w: 0.8,
		o: 0.45,
		passes: 1
	});
}
// The surround, stone by stone, open in the middle for the fire
for (let y = 108; y < 236; ) {
	const height = between(15, 22);
	const inFire = y + height > 142 && y < 198;
	if (!inFire) {
		fill(rectShape(100, y, 17, height - 1.5), PAPER);
		fill(rectShape(100, y, 17, height - 1.5), PENCIL, 0.1);
		rect(100.5, y, 16 + jit(1.5), height - 1.5, { w: 1, o: 0.75, j: 0.6 });
		hatch(101, y + height - 7, 15, 5, { gap: 3, o: 0.3 });
		y += height;
	} else {
		y = 198;
	}
}
// The firebox: soot, two logs and the flames
fill(rectShape(100, 142, 13, 56), PENCIL, 0.22);
hatch(100, 142, 13, 56, { gap: 2.5, o: 0.55 });
hatch(100, 142, 13, 56, { angle: -45, gap: 3, o: 0.45 });
line(104, 152, 110, 189, { w: 3, o: 0.75, j: 0.4 });
line(110, 150, 105, 186, { w: 2.6, o: 0.7, j: 0.4 });
for (const [fy, size] of [
	[158, 7],
	[170, 9],
	[181, 6]
]) {
	stroke(
		[
			[108, fy - size / 2],
			[108 + size * 0.7, fy - size * 0.2],
			[108 + size * 1.5, fy],
			[108 + size * 0.6, fy + size * 0.25],
			[108, fy + size / 2]
		],
		{ w: 0.9, o: 0.7, j: 0.5, step: 40 }
	);
}
// The cracked hearthstone, an object at (125, 170) with radius 15
fill(circleShape(125, 170, 14.5), PAPER);
fill(circleShape(125, 170, 14.5), PENCIL, 0.12);
circle(125, 170, 14, { w: 1.2, o: 0.8, j: 1.1, passes: 3 });
stroke(
	[
		[116, 160],
		[121, 166],
		[119, 171],
		[127, 174],
		[129, 180],
		[135, 182]
	],
	{ w: 1, o: 0.85, j: 0.5, step: 40 }
);
line(121, 166, 128, 163, { w: 0.7, o: 0.6, passes: 1 });
hatch(111, 174, 28, 11, { shape: circleShape(125, 170, 14), gap: 3, o: 0.3 });

// --- The front door, west wall from 250 to 470: two leaves of planks, barred, and a rug before it

for (const y of [250, 462]) {
	fill(rectShape(100, y, 15, 8), PAPER);
	rect(100.5, y, 14, 8, { w: 1.1, o: 0.8 });
	hatch(100.5, y, 14, 8, { gap: 2.5, o: 0.45 });
}
for (const [from, to] of [
	[258, 360],
	[360, 462]
]) {
	fill(rectShape(101, from, 9, to - from), PAPER);
	fill(rectShape(101, from, 9, to - from), PENCIL, 0.08);
	rect(101, from, 9, to - from, { w: 1.1, o: 0.8 });
	for (let y = from + 13; y < to - 6; y += between(11, 15)) line(101, y, 110, y, { w: 0.7, o: 0.5, passes: 1, over: 0 });
	// Iron straps
	for (const y of [from + 18, to - 18]) {
		line(101, y - 2, 110, y - 2, { w: 1.6, o: 0.7, passes: 1, over: 0 });
		dot(104, y - 2, 1, 0.9);
		dot(108, y - 2, 1, 0.9);
	}
}
// The bar across both leaves, in its brackets
fill(rectShape(110.5, 300, 6, 120), PAPER);
fill(rectShape(110.5, 300, 6, 120), PENCIL, 0.14);
rect(110.5, 300, 6, 120, { w: 1.1, o: 0.85 });
line(113.5, 304, 113.5, 416, { w: 0.5, o: 0.35, passes: 1 });
for (const y of [312, 400]) {
	rect(109.5, y, 9, 8, { w: 1.2, o: 0.85, j: 0.4 });
	hatch(109.5, y, 9, 8, { gap: 2.5, o: 0.5 });
}
// The rug
const RUG = { x: 130, y: 300, width: 84, height: 120 };
fill(rectShape(RUG.x, RUG.y, RUG.width, RUG.height), PAPER);
fill(rectShape(RUG.x, RUG.y, RUG.width, RUG.height), PENCIL, 0.07);
rect(RUG.x, RUG.y, RUG.width, RUG.height, { w: 1, o: 0.7, j: 0.9 });
rect(RUG.x + 7, RUG.y + 7, RUG.width - 14, RUG.height - 14, { w: 0.8, o: 0.55, j: 0.8 });
rect(RUG.x + 11, RUG.y + 11, RUG.width - 22, RUG.height - 22, { w: 0.6, o: 0.45, j: 0.8, passes: 1 });
for (let x = RUG.x + 2; x <= RUG.x + RUG.width - 1; x += 3.5) {
	line(x, RUG.y, x + jit(1), RUG.y - between(4, 6), { w: 0.6, o: 0.5, passes: 1, over: 0 });
	line(x, RUG.y + RUG.height, x + jit(1), RUG.y + RUG.height + between(4, 6), { w: 0.6, o: 0.5, passes: 1, over: 0 });
}
// A row of diamonds down its middle
for (let i = 0; i < 3; i++) {
	const cx = RUG.x + RUG.width / 2;
	const cy = RUG.y + 30 + i * 30;
	stroke(
		[
			[cx, cy - 13],
			[cx + 18, cy],
			[cx, cy + 13],
			[cx - 18, cy]
		],
		{ w: 0.8, o: 0.55, j: 0.6, closed: true }
	);
	hatch(cx - 9, cy - 6.5, 18, 13, {
		gap: 3,
		o: 0.3,
		shape: `<polygon points="${cx},${cy - 6.5} ${cx + 9},${cy} ${cx},${cy + 6.5} ${cx - 9},${cy}"/>`
	});
}

// --- The shuttered window, west wall from 470 to 600

fill(rectShape(100, 492, 9, 86), PAPER);
rect(100.5, 492, 8.5, 86, { w: 1.1, o: 0.8 });
line(100.5, 535, 109, 535, { w: 1.2, o: 0.8, passes: 1, over: 0 });
for (let y = 497; y < 576; y += 5) {
	if (Math.abs(y - 535) > 3) line(101.5, y, 108, y + 1.5, { w: 0.6, o: 0.5, passes: 1, over: 0 });
}

// --- The north wall: lanterns, antlers, and the shelves and barrels behind the bar

for (const x of [215, 455]) {
	line(x, 100, x, 108, { w: 1.1, o: 0.8, passes: 1, over: 0 });
	fill(circleShape(x, 112, 5), PAPER);
	circle(x, 112, 5, { w: 1, o: 0.8, j: 0.4 });
	dot(x, 112, 1.3, 0.8);
	for (let i = 0; i < 7; i++) {
		const angle = 0.25 + (i / 6) * (Math.PI - 0.5);
		line(x + Math.cos(angle) * 9, 112 + Math.sin(angle) * 9, x + Math.cos(angle) * between(13, 17), 112 + Math.sin(angle) * between(13, 17), {
			w: 0.5,
			o: 0.4,
			passes: 1,
			over: 0
		});
	}
}
// Antlers on their plaque, seen from above: two beams along the wall, the tines into the room
fill(ellipseShape(335, 102, 7, 5), PAPER);
circle(335, 102, 6, { w: 1, o: 0.8, j: 0.5, from: 0, sweep: Math.PI });
for (const side of [-1, 1]) {
	stroke(
		[
			[335 + side * 4, 105],
			[335 + side * 14, 109],
			[335 + side * 26, 108],
			[335 + side * 36, 104]
		],
		{ w: 1.3, o: 0.8, j: 0.5, step: 40 }
	);
	for (const [along, length] of [
		[13, 8],
		[21, 10],
		[29, 7]
	]) {
		line(335 + side * along, 108.5, 335 + side * (along + 3), 108.5 + length, { w: 1, o: 0.75, passes: 1, over: 0 });
	}
}
// Shelves
const SHELF = { x: 540, y: 103, width: 212, height: 19 };
fill(rectShape(SHELF.x, SHELF.y, SHELF.width, SHELF.height), PAPER);
fill(rectShape(SHELF.x, SHELF.y, SHELF.width, SHELF.height), PENCIL, 0.06);
rect(SHELF.x, SHELF.y, SHELF.width, SHELF.height, { w: 1.1, o: 0.8 });
for (let x = SHELF.x + 53; x < SHELF.x + SHELF.width - 10; x += 53) {
	line(x, SHELF.y, x, SHELF.y + SHELF.height, { w: 0.9, o: 0.7, passes: 1, over: 0 });
}
for (let x = SHELF.x + 7; x < SHELF.x + SHELF.width - 5; x += between(8.5, 13)) {
	if ((x - SHELF.x) % 53 < 5 || (x - SHELF.x) % 53 > 48) continue;
	const r = between(2.6, 4.2);
	const y = SHELF.y + SHELF.height / 2 + jit(3);
	circle(x, y, r, { w: 0.8, o: 0.75, j: 0.3, passes: 1 });
	if (rand() < 0.6) dot(x, y, r * 0.35, 0.6);
	else circle(x, y, r * 0.5, { w: 0.5, o: 0.5, j: 0.2, passes: 1 });
}
hatch(SHELF.x, SHELF.y + SHELF.height, SHELF.width, 5, { gap: 3, o: 0.35 });
// Barrels in the corner
for (const [x, y, r] of [
	[781, 119, 13],
	[779, 146, 11]
]) {
	hatch(x - r, y - r + 4, 2 * r + 5, 2 * r + 2, { shape: circleShape(x + 3, y + 4, r), gap: 2.5, o: 0.45 });
	fill(circleShape(x, y, r), PAPER);
	fill(circleShape(x, y, r), PENCIL, 0.07);
	circle(x, y, r, { w: 1.2, o: 0.85, j: 0.5, passes: 3 });
	circle(x, y, r - 2.5, { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
	for (const offset of [-0.5, 0, 0.5]) {
		const half = Math.sqrt(1 - offset * offset) * (r - 2.5);
		line(x + offset * (r - 2.5), y - half, x + offset * (r - 2.5), y + half, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
	dot(x + 2, y - 2, 1.4, 0.8);
}

// --- The bar counter, a box 240 by 60 centered on (650, 230)

const BAR = { x: 530, y: 200, width: 240, height: 60 };
hatch(BAR.x + 4, BAR.y + BAR.height, BAR.width + 3, 7, { gap: 2.5, o: 0.5 });
hatch(BAR.x + BAR.width, BAR.y + 5, 7, BAR.height + 2, { gap: 2.5, o: 0.5 });
fill(rectShape(BAR.x, BAR.y, BAR.width, BAR.height), PAPER);
fill(rectShape(BAR.x, BAR.y, BAR.width, BAR.height), PENCIL, 0.05);
rect(BAR.x + 0.5, BAR.y + 0.5, BAR.width - 1, BAR.height - 1, { w: 1.4, o: 0.85, j: 0.6, passes: 3 });
rect(BAR.x + 5, BAR.y + 5, BAR.width - 10, BAR.height - 10, { w: 0.7, o: 0.55, j: 0.6, passes: 1 });
for (const y of [BAR.y + 22, BAR.y + 39]) line(BAR.x + 5, y, BAR.x + BAR.width - 5, y, { w: 0.7, o: 0.5, passes: 1, over: 0 });
for (const [x, row] of [
	[590, 0],
	[690, 0],
	[640, 1],
	[730, 1],
	[575, 2],
	[675, 2]
]) {
	const top = [BAR.y + 5, BAR.y + 22, BAR.y + 39][row];
	const bottom = [BAR.y + 22, BAR.y + 39, BAR.y + BAR.height - 5][row];
	line(x, top, x, bottom, { w: 0.7, o: 0.5, passes: 1, over: 0 });
}
for (let i = 0; i < 16; i++) {
	const x = between(BAR.x + 8, BAR.x + BAR.width - 60);
	const y = between(BAR.y + 8, BAR.y + BAR.height - 8);
	line(x, y, x + between(20, 50), y + jit(1), { w: 0.45, o: 0.25, j: 0.7, passes: 1 });
}
// Spilled ale
fill(ellipseShape(662, 238, 12, 7), PENCIL, 0.13);
circle(662, 238, 9, { w: 0.7, o: 0.5, j: 2.6, passes: 1 });
fill(circleShape(679, 246, 2.5), PENCIL, 0.15);
fill(circleShape(648, 247, 1.8), PENCIL, 0.15);

function tankard(x, y, handle) {
	fill(circleShape(x, y, 5.5), PAPER);
	circle(x, y, 5.3, { w: 1, o: 0.85, j: 0.35 });
	circle(x, y, 3.6, { w: 0.6, o: 0.6, j: 0.3, passes: 1 });
	hatch(x - 4, y - 1, 8, 5, { shape: circleShape(x, y, 3.6), gap: 2, o: 0.45 });
	circle(x + Math.cos(handle) * 6.5, y + Math.sin(handle) * 6.5, 2.8, { w: 0.9, o: 0.8, j: 0.2, passes: 1, from: handle - 1.9, sweep: 3.8 });
}
tankard(560, 221, 2.2);
tankard(612, 244, 0.6);
tankard(708, 219, -0.8);
tankard(652, 232, 3.6);
// A candle, a rag and a few coins
circle(632, 213, 3.2, { w: 0.9, o: 0.8, j: 0.3 });
dot(632, 213, 1, 0.9);
circle(632, 213, 6, { w: 0.4, o: 0.3, j: 0.8, passes: 1 });
stroke(
	[
		[733, 236],
		[748, 233],
		[754, 241],
		[750, 250],
		[737, 251],
		[731, 244]
	],
	{ w: 0.9, o: 0.7, j: 0.9, closed: true, step: 7 }
);
line(737, 240, 748, 239, { w: 0.5, o: 0.4, passes: 1 });
line(738, 245, 747, 245, { w: 0.5, o: 0.4, passes: 1 });
for (const [x, y] of [
	[585, 245],
	[589, 248],
	[583, 250]
]) {
	circle(x, y, 1.8, { w: 0.7, o: 0.8, j: 0.15, passes: 1 });
}

// --- The round tables, objects with radius 35

function table(cx, cy, turn) {
	const r = 35;
	hatch(cx - r, cy - r + 5, 2 * r + 7, 2 * r + 3, { shape: circleShape(cx + 5, cy + 6, r), gap: 2.5, o: 0.5 });
	fill(circleShape(cx, cy, r), PAPER);
	fill(circleShape(cx, cy, r), PENCIL, 0.05);
	circle(cx, cy, r - 0.5, { w: 1.4, o: 0.85, j: 0.7, passes: 3 });
	circle(cx, cy, r - 4, { w: 0.6, o: 0.5, j: 0.6, passes: 1 });
	// Boards across the top
	const ux = Math.cos(turn);
	const uy = Math.sin(turn);
	for (const offset of [-21, -7, 7, 21]) {
		const half = Math.sqrt((r - 4) ** 2 - offset ** 2);
		const px = cx - uy * offset;
		const py = cy + ux * offset;
		line(px - ux * half, py - uy * half, px + ux * half, py + uy * half, { w: 0.7, o: 0.5, passes: 1, over: 0 });
	}
	for (let i = 0; i < 9; i++) {
		const offset = jit(24);
		const along = jit(14);
		const px = cx - uy * offset + ux * along;
		const py = cy + ux * offset + uy * along;
		const length = between(8, 18);
		line(px, py, px + ux * length, py + uy * length, { w: 0.45, o: 0.25, j: 0.6, passes: 1 });
	}
}

// With three empty tankards, at (330, 230)
table(330, 230, 0.35);
tankard(318, 221, 2.6);
tankard(343, 219, -0.4);
tankard(333, 245, 1.3);
fill(ellipseShape(322, 240, 5, 3), PENCIL, 0.12);

// Carved with dice games, at (380, 460)
table(380, 460, -0.2);
// A board scratched into the top
for (let i = 0; i <= 3; i++) {
	line(362 + i * 7, 446, 361 + i * 7, 467, { w: 0.7, o: 0.6, j: 0.5, passes: 1 });
	line(361, 446 + i * 7, 383, 447 + i * 7, { w: 0.7, o: 0.6, j: 0.5, passes: 1 });
}
line(365.5, 449.5, 365.5, 449.5, { w: 2, o: 0.6, passes: 1, over: 2 });
line(372, 457, 375, 460, { w: 0.8, o: 0.6, passes: 1 });
line(375, 457, 372, 460, { w: 0.8, o: 0.6, passes: 1 });
// Tally marks
for (let i = 0; i < 4; i++) line(366 + i * 3.5, 474, 365 + i * 3.5, 482, { w: 0.7, o: 0.6, passes: 1, over: 0.5 });
line(363, 480, 378, 476, { w: 0.7, o: 0.6, passes: 1 });
// Two dice
for (const [x, y, turn, pips] of [
	[396, 452, 20, [[0, 0]]],
	[
		403,
		464,
		-25,
		[
			[-1.6, -1.6],
			[0, 0],
			[1.6, 1.6]
		]
	]
]) {
	const radians = (turn * Math.PI) / 180;
	const corner = (dx, dy) => [x + dx * Math.cos(radians) - dy * Math.sin(radians), y + dx * Math.sin(radians) + dy * Math.cos(radians)];
	fill(rectShape(x - 3.5, y - 3.5, 7, 7, turn), PAPER);
	stroke([corner(-3.5, -3.5), corner(3.5, -3.5), corner(3.5, 3.5), corner(-3.5, 3.5)], { w: 0.9, o: 0.85, j: 0.25, closed: true });
	for (const [dx, dy] of pips) dot(...corner(dx, dy), 0.7, 0.9);
}
tankard(392, 477, 0.4);

// --- The crate by the cellar door, an object at (740, 550) with radius 25: its corners stay inside

{
	const cx = 740;
	const cy = 550;
	const half = 17;
	const turn = 8;
	const radians = (turn * Math.PI) / 180;
	const at = (dx, dy) => [cx + dx * Math.cos(radians) - dy * Math.sin(radians), cy + dx * Math.sin(radians) + dy * Math.cos(radians)];
	const square = (size) => [at(-size, -size), at(size, -size), at(size, size), at(-size, size)];
	hatch(cx - half - 4, cy - half, 2 * half + 12, 2 * half + 12, {
		shape: rectShape(cx - half + 5, cy - half + 6, 2 * half, 2 * half, turn),
		gap: 2.5,
		o: 0.5
	});
	fill(rectShape(cx - half, cy - half, 2 * half, 2 * half, turn), PAPER);
	fill(rectShape(cx - half, cy - half, 2 * half, 2 * half, turn), PENCIL, 0.07);
	stroke(square(half), { w: 1.4, o: 0.85, j: 0.5, passes: 3, closed: true });
	stroke(square(half - 5), { w: 0.8, o: 0.65, j: 0.4, closed: true });
	stroke([at(-half + 5, -half + 5), at(half - 5, half - 5)], { w: 0.8, o: 0.6, j: 0.4 });
	stroke([at(-half + 8.5, -half + 5), at(half - 5, half - 8.5)], { w: 0.6, o: 0.5, j: 0.4, passes: 1 });
	for (const offset of [-4, 4]) stroke([at(offset, -half + 5), at(offset, half - 5)], { w: 0.5, o: 0.35, j: 0.4, passes: 1 });
	for (const [dx, dy] of [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	]) {
		dot(...at(dx * (half - 2.5), dy * (half - 2.5)), 0.9, 0.85);
	}
}

// --- The notice pinned to the south wall, an object at (700, 585) with radius 10

{
	const turn = -6;
	fill(rectShape(693.5, 578, 13, 16, turn), '#ffffff');
	const radians = (turn * Math.PI) / 180;
	const at = (dx, dy) => [700 + dx * Math.cos(radians) - dy * Math.sin(radians), 586 + dx * Math.sin(radians) + dy * Math.cos(radians)];
	stroke([at(-6.5, -8), at(6.5, -8), at(6.5, 8), at(-6.5, 8)], { w: 0.9, o: 0.85, j: 0.3, closed: true });
	for (const [dy, length] of [
		[-3.5, 9],
		[-0.5, 8],
		[2.5, 9],
		[5.5, 5]
	]) {
		stroke([at(-4.5, dy), at(-4.5 + length, dy)], { w: 0.6, o: 0.7, j: 0.5, passes: 1, step: 2.5 });
	}
	dot(...at(0, -6), 1.2, 0.95);
}

// --- The cellar door, south wall from 560 to 640: a worn stone sill, and claw marks on the boards

fill(rectShape(560, 589, 80, 11), PAPER);
fill(rectShape(560, 589, 80, 11), PENCIL, 0.1);
rect(560, 589, 80, 11, { w: 1.1, o: 0.8 });
line(598, 589, 601, 600, { w: 0.8, o: 0.65, passes: 1, over: 0 });
hatch(561, 594, 78, 5, { gap: 3, o: 0.3 });
for (const [x, y, lean] of [
	[578, 548, 0.25],
	[612, 556, -0.2]
]) {
	for (let i = 0; i < 3; i++) {
		const sx = x + i * 5;
		stroke(
			[
				[sx, y + jit(2)],
				[sx + lean * 14 + 1, y + 14],
				[sx + lean * 28, y + between(25, 31)]
			],
			{ w: 1.1, o: 0.75, j: 0.5, step: 40 }
		);
	}
}

save('maps/inn');
