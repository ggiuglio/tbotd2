// Draws the pencil sketch of the crypt and the stairs down to it: node scripts/draw-crypt.mjs
// It lines up with the walls, doors and objects of the crypt in src/lib/mockSources/level/crypt/map.ts:
// when those move, move them here too
import {
	PAPER,
	PENCIL,
	begin,
	between,
	bone,
	circle,
	circleShape,
	crack,
	dot,
	ellipseShape,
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
	skull,
	stain,
	steps,
	stroke,
	turned
} from './pencil.mjs';

const STAIRS = { x: 560, y: 600, width: 80, height: 200 };
const ROOM = { x: 200, y: 800, width: 800, height: 550 };
const RIGHT = ROOM.x + ROOM.width;
const BOTTOM = ROOM.y + ROOM.height;

begin({ x: 200, y: 600, width: 800, height: 750 }, 23, [STAIRS, ROOM]);

// --- The stairs down from the cellar door

steps(STAIRS.x, STAIRS.y, STAIRS.width, STAIRS.height, 'south');
hatch(STAIRS.x, STAIRS.y, 7, STAIRS.height, { angle: -45, gap: 3, o: 0.45 });
hatch(STAIRS.x + STAIRS.width - 7, STAIRS.y, 7, STAIRS.height, { angle: -45, gap: 3, o: 0.45 });

// --- The floor, and the moss by the damp west wall

flagstones(ROOM.x, ROOM.y, ROOM.width, ROOM.height);
pebbles(ROOM.x + 15, ROOM.y + 15, ROOM.width - 30, ROOM.height - 30, 45);
for (let i = 0; i < 260; i++) {
	const far = rand() * rand() * 70;
	const x = ROOM.x + 9 + far;
	const y = between(ROOM.y + 10, BOTTOM - 10);
	if (rand() < 0.8) dot(x, y, between(0.5, 1.1), 0.4);
	else circle(x, y, between(1.5, 3), { w: 0.5, o: 0.4, j: 0.6, passes: 1 });
}
for (const y of [880, 1010, 1100, 1270]) stain(ROOM.x + 26 + jit(8), y, between(14, 22), between(18, 30), 0.07);

// --- The walls: shading all along the inside, left open at the stairs and the iron door

const EDGE = 9;
hatch(ROOM.x, ROOM.y, STAIRS.x - ROOM.x, EDGE, { o: 0.45 });
hatch(STAIRS.x + STAIRS.width, ROOM.y, RIGHT - STAIRS.x - STAIRS.width, EDGE, { o: 0.45 });
hatch(ROOM.x, BOTTOM - EDGE, ROOM.width, EDGE, { o: 0.45 });
hatch(ROOM.x, ROOM.y, EDGE, ROOM.height, { o: 0.45 });
hatch(RIGHT - EDGE, ROOM.y, EDGE, 1040 - ROOM.y, { o: 0.45 });
hatch(RIGHT - EDGE, 1120, EDGE, BOTTOM - 1120, { o: 0.45 });
for (const [x, y] of [
	[ROOM.x, ROOM.y],
	[RIGHT - 26, ROOM.y],
	[ROOM.x, BOTTOM - 26],
	[RIGHT - 26, BOTTOM - 26]
]) {
	hatch(x, y, 26, 26, { angle: -45, gap: 3.5, o: 0.38 });
}
// The names of the dead carved along the north wall
for (let x = ROOM.x + 20; x < RIGHT - 40; x += between(34, 60)) {
	const wide = between(18, 32);
	if (x + wide > STAIRS.x - 6 && x < STAIRS.x + STAIRS.width + 6) continue;
	for (const y of [814, 819]) {
		stroke(
			[
				[x, y],
				[x + wide * (y === 814 ? 1 : between(0.5, 0.9)), y]
			],
			{ w: 0.6, o: 0.6, j: 1, passes: 1, step: 2.5 }
		);
	}
}
// Cobwebs in two corners
for (const [cx, cy, turn] of [
	[ROOM.x + 5, ROOM.y + 5, 0],
	[RIGHT - 5, BOTTOM - 5, Math.PI]
]) {
	for (let i = 0; i <= 4; i++) {
		const angle = turn + (i / 4) * (Math.PI / 2);
		line(cx, cy, cx + Math.cos(angle) * 44, cy + Math.sin(angle) * 44, { w: 0.5, o: 0.5, passes: 1 });
	}
	for (const r of [14, 24, 34, 42]) circle(cx, cy, r, { w: 0.45, o: 0.45, j: 1.2, passes: 1, from: turn, sweep: Math.PI / 2 });
}
// The sill of the iron door east, and the claw marks on the wall and floor north of it
fill(rectShape(RIGHT - 11, 1040, 11, 80), PAPER);
fill(rectShape(RIGHT - 11, 1040, 11, 80), PENCIL, 0.12);
rect(RIGHT - 11, 1040, 11, 80, { w: 1.1, o: 0.8 });
hatch(RIGHT - 6, 1041, 5, 78, { gap: 3, o: 0.35 });
for (const [x, y] of [
	[962, 905],
	[968, 978],
	[940, 1000]
]) {
	for (let i = 0; i < 3; i++) {
		stroke(
			[
				[x + jit(2), y + i * 5],
				[x + 13, y + i * 5 + 4],
				[x + between(24, 30), y + i * 5 + 11]
			],
			{ w: 1.1, o: 0.75, j: 0.5, step: 40 }
		);
	}
}

// --- The burial niches in the south wall, objects at y 1330 with radius 18: the third slab sits crooked

for (const [x, crooked] of [
	[290, false],
	[380, false],
	[470, true],
	[560, false],
	[650, false]
]) {
	fill(rectShape(x - 19, 1310, 38, 40), PAPER);
	fill(rectShape(x - 19, 1310, 38, 40), PENCIL, 0.2);
	hatch(x - 19, 1310, 38, 40, { gap: 2.5, o: 0.5 });
	rect(x - 19, 1310, 38, 40, { w: 1.1, o: 0.8 });
	const cx = crooked ? x + 2.5 : x;
	const cy = crooked ? 1327 : 1331;
	const turn = crooked ? 11 : 0;
	const at = turned(cx, cy, turn);
	fill(rectShape(cx - 15, cy - 14, 30, 28, turn), PAPER);
	fill(rectShape(cx - 15, cy - 14, 30, 28, turn), PENCIL, 0.06);
	stroke([at(-15, -14), at(15, -14), at(15, 14), at(-15, 14)], { w: 1.2, o: 0.85, j: 0.5, passes: 3, closed: true });
	stroke([at(0, -9), at(0, 9)], { w: 0.9, o: 0.65, j: 0.4 });
	stroke([at(-6, -3), at(6, -3)], { w: 0.9, o: 0.65, j: 0.4 });
	if (crooked) crack(cx + 6, cy + 3, 9, 0.6);
}

// --- The sarcophagus, an object at (400, 950) with radius 45: a knight carved on the lid, head to the west

{
	const cx = 400;
	const cy = 950;
	hatch(cx - 39, cy - 14, 86, 44, { shape: rectShape(cx - 33, cy - 14, 78, 42), gap: 2.5, o: 0.55 });
	fill(rectShape(cx - 39, cy - 21, 78, 42), PAPER);
	fill(rectShape(cx - 39, cy - 21, 78, 42), PENCIL, 0.08);
	rect(cx - 39, cy - 21, 78, 42, { w: 1.5, o: 0.9, j: 0.6, passes: 3 });
	rect(cx - 34, cy - 16, 68, 32, { w: 0.8, o: 0.65, j: 0.5 });
	// The knight: head on a pillow, body, shield and sword
	rect(cx - 31, cy - 8, 12, 16, { w: 0.6, o: 0.5, j: 0.4, passes: 1 });
	circle(cx - 25, cy, 5, { w: 1, o: 0.85, j: 0.3 });
	stroke(
		[
			[cx - 19, cy - 9],
			[cx - 6, cy - 10],
			[cx + 22, cy - 5],
			[cx + 30, cy - 5],
			[cx + 30, cy + 5],
			[cx + 22, cy + 5],
			[cx - 6, cy + 10],
			[cx - 19, cy + 9]
		],
		{ w: 1, o: 0.85, j: 0.4, closed: true, step: 9 }
	);
	line(cx + 8, cy, cx + 30, cy, { w: 0.6, o: 0.55, passes: 1, over: 0 });
	stroke(
		[
			[cx - 14, cy - 6],
			[cx - 3, cy - 6],
			[cx + 4, cy],
			[cx - 3, cy + 6],
			[cx - 14, cy + 6]
		],
		{ w: 0.9, o: 0.8, j: 0.3, closed: true, step: 40 }
	);
	hatch(cx - 14, cy, 18, 6, { gap: 2.2, o: 0.4 });
	line(cx - 12, cy - 12.5, cx + 22, cy - 12.5, { w: 1.1, o: 0.8, j: 0.3 });
	line(cx - 6, cy - 15, cx - 6, cy - 10, { w: 1.1, o: 0.8, passes: 1, over: 0 });
	// The inscription along the edge of the lid, and the crack by the hand
	stroke(
		[
			[cx - 28, cy + 13.5],
			[cx + 26, cy + 13.5]
		],
		{ w: 0.6, o: 0.65, j: 0.9, passes: 1, step: 2.5 }
	);
	crack(cx + 6, cy + 5, 9, 1.2);
}

// --- The iron-bound chest marked with a sunburst, an object at (900, 880) with radius 22

{
	const cx = 900;
	const cy = 880;
	hatch(cx - 18, cy - 8, 42, 28, { shape: rectShape(cx - 13, cy - 7, 36, 24), gap: 2.5, o: 0.55 });
	fill(rectShape(cx - 18, cy - 12, 36, 24), PAPER);
	fill(rectShape(cx - 18, cy - 12, 36, 24), PENCIL, 0.07);
	rect(cx - 18, cy - 12, 36, 24, { w: 1.4, o: 0.9, j: 0.5, passes: 3 });
	for (const x of [cx - 12, cx + 9]) {
		fill(rectShape(x, cy - 12, 3.5, 24), PENCIL, 0.3);
		line(x, cy - 12, x, cy + 12, { w: 0.8, o: 0.8, passes: 1, over: 0 });
		line(x + 3.5, cy - 12, x + 3.5, cy + 12, { w: 0.8, o: 0.8, passes: 1, over: 0 });
	}
	line(cx - 18, cy + 7, cx + 18, cy + 7, { w: 0.7, o: 0.6, passes: 1, over: 0 });
	circle(cx, cy - 2, 3.2, { w: 0.9, o: 0.85, j: 0.2 });
	for (let i = 0; i < 8; i++) {
		const angle = (i / 8) * Math.PI * 2;
		line(cx + Math.cos(angle) * 4.5, cy - 2 + Math.sin(angle) * 4.5, cx + Math.cos(angle) * 7.5, cy - 2 + Math.sin(angle) * 7.5, { w: 0.8, o: 0.8, passes: 1, over: 0 });
	}
	fill(rectShape(cx - 3, cy + 8, 6, 5), PENCIL, 0.75);
}

// --- The columns carved with skulls, objects with radius 28

for (const [cx, cy] of [
	[600, 1150],
	[750, 900]
]) {
	hatch(cx - 24, cy - 20, 62, 60, { shape: circleShape(cx + 8, cy + 9, 28), gap: 2.3, o: 0.6 });
	fill(circleShape(cx, cy, 28), PAPER);
	fill(circleShape(cx, cy, 28), PENCIL, 0.08);
	circle(cx, cy, 27.3, { w: 1.5, o: 0.9, j: 0.6, passes: 3 });
	circle(cx, cy, 20, { w: 1, o: 0.8, j: 0.5 });
	circle(cx, cy, 15, { w: 0.6, o: 0.55, j: 0.5, passes: 1 });
	hatch(cx - 4, cy - 2, 26, 24, { shape: circleShape(cx, cy, 20), gap: 2.5, o: 0.4 });
	for (let i = 0; i < 8; i++) {
		const angle = (i / 8) * Math.PI * 2 + 0.2;
		skull(cx + Math.cos(angle) * 23.3, cy + Math.sin(angle) * 23.3, 2.3, angle);
	}
}

// --- The heap of bones and rotten grave goods, an object at (290, 1220) with radius 22

{
	const cx = 290;
	const cy = 1220;
	stain(cx, cy, 22, 20, 0.1);
	for (let i = 0; i < 12; i++) {
		const angle = rand() * Math.PI * 2;
		const far = rand() * 12;
		bone(cx + Math.cos(angle) * far, cy + Math.sin(angle) * far, between(10, 17), rand() * Math.PI);
	}
	skull(cx - 8, cy - 6, 4.2, 2.4);
	skull(cx + 9, cy + 7, 3.8, 0.4);
	// A broken pot and a rusty dagger
	circle(cx + 9, cy - 10, 4.5, { w: 0.9, o: 0.8, j: 0.5, from: 0.4, sweep: 4.6 });
	line(cx - 14, cy + 11, cx - 2, cy + 14, { w: 1.2, o: 0.8, j: 0.3 });
	line(cx - 11, cy + 9, cx - 12, cy + 14, { w: 1, o: 0.8, passes: 1, over: 0 });
}

// --- The hermit's bedroll and its ring of skulls, an object at (870, 1170) with radius 25

{
	const cx = 870;
	const cy = 1170;
	stain(cx, cy, 24, 23, 0.07);
	const at = turned(cx, cy, 24);
	fill(rectShape(cx - 15, cy - 8, 30, 16, 24), PAPER);
	fill(rectShape(cx - 15, cy - 8, 30, 16, 24), PENCIL, 0.12);
	stroke([at(-15, -8), at(15, -8), at(15, 8), at(-15, 8)], { w: 1.1, o: 0.85, j: 0.9, closed: true, step: 6 });
	stroke([at(-9, -8), at(-9, 8)], { w: 0.8, o: 0.7, j: 0.5 });
	stroke([at(-4, -6), at(2, 5), at(9, -3)], { w: 0.6, o: 0.5, j: 0.6, passes: 1, step: 40 });
	hatch(cx - 15, cy - 10, 32, 22, { shape: rectShape(cx + 2, cy - 8, 13, 16, 24), gap: 2.5, o: 0.35 });
	for (let i = 0; i < 7; i++) {
		const angle = (i / 7) * Math.PI * 2 + 0.5;
		skull(cx + Math.cos(angle) * 20.5, cy + Math.sin(angle) * 20.5, 3, angle);
	}
	for (const angle of [0.05, 2.75, 4.55]) {
		const x = cx + Math.cos(angle) * 20.5;
		const y = cy + Math.sin(angle) * 20.5;
		circle(x, y, 1.7, { w: 0.8, o: 0.85, j: 0.15, passes: 1 });
		dot(x, y, 0.6, 0.9);
	}
}

// A few stray bones on the floor
for (const [x, y] of [
	[520, 1010],
	[705, 1255],
	[330, 1110],
	[820, 1010],
	[450, 1245]
]) {
	bone(x, y, between(9, 14), rand() * Math.PI);
}

save('maps/crypt');
