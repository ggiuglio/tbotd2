// Draws the pencil sketch of the goblin lair and the stairs down to it: node scripts/draw-lair.mjs
// It lines up with the walls, doors and objects of the lair in src/lib/mockSources/level/crypt/map.ts:
// when those move, move them here too
import {
	PAPER,
	PENCIL,
	begin,
	between,
	bone,
	caveFloor,
	circle,
	circleShape,
	crate,
	dot,
	ellipseShape,
	fill,
	hatch,
	jit,
	line,
	piledRocks,
	rand,
	rectShape,
	rock,
	rockRim,
	save,
	stain,
	steps,
	straw,
	stroke,
	turned
} from './pencil.mjs';

const STAIRS = { x: 1000, y: 1040, width: 150, height: 80 };
const ROOM = { x: 1150, y: 700, width: 450, height: 650 };
const RIGHT = ROOM.x + ROOM.width;
const BOTTOM = ROOM.y + ROOM.height;

begin({ x: 1000, y: 700, width: 600, height: 650 }, 37, [STAIRS, ROOM]);

// --- The stairs down from the iron door, slick with something dark

steps(STAIRS.x, STAIRS.y, STAIRS.width, STAIRS.height, 'east');
hatch(STAIRS.x, STAIRS.y, STAIRS.width, 7, { angle: -45, gap: 3, o: 0.45 });
hatch(STAIRS.x, STAIRS.y + STAIRS.height - 7, STAIRS.width, 7, { angle: -45, gap: 3, o: 0.45 });
for (let x = STAIRS.x + 14; x < STAIRS.x + STAIRS.width + 40; x += between(14, 24)) {
	stain(x, 1080 + jit(9), between(7, 13), between(4, 8), 0.16);
}

// --- The floor, and the soot on the west wall

caveFloor(ROOM.x, ROOM.y, ROOM.width, ROOM.height);
for (let y = ROOM.y + 30; y < BOTTOM - 20; y += between(40, 70)) {
	if (y > 1020 && y < 1140) continue;
	fill(ellipseShape(ROOM.x + 8, y, between(16, 26), between(24, 38)), PENCIL, 0.13);
	hatch(ROOM.x, y - 20, 18, 40, { angle: -45, gap: 3, o: 0.35 });
}

// --- The walls: rough rock north, west and south, piled rocks east, left open at the stairs and the plank door

rockRim(ROOM.x, ROOM.y, RIGHT, ROOM.y, 0, 1);
rockRim(ROOM.x, BOTTOM, RIGHT, BOTTOM, 0, -1);
rockRim(ROOM.x, ROOM.y, ROOM.x, 1040, 1, 0);
rockRim(ROOM.x, 1120, ROOM.x, BOTTOM, 1, 0);
piledRocks(RIGHT, ROOM.y, RIGHT, 960, -1, 0);
piledRocks(RIGHT, 1080, RIGHT, BOTTOM, -1, 0);

// Crude goblin paintings under the north wall: a goblin with a spear, the ogre, a sun and a pig
{
	const paint = { w: 1.5, o: 0.6, j: 0.8 };
	// The goblin
	circle(1290, 728, 4, paint);
	line(1290, 732, 1290, 746, paint);
	line(1290, 746, 1284, 756, paint);
	line(1290, 746, 1296, 756, paint);
	line(1283, 737, 1299, 735, paint);
	line(1301, 722, 1300, 756, paint);
	line(1286, 724, 1281, 720, paint);
	line(1294, 724, 1299, 720, paint);
	// The ogre, much bigger, with its club
	circle(1352, 730, 7, paint);
	line(1352, 737, 1352, 760, paint);
	line(1352, 760, 1343, 774, paint);
	line(1352, 760, 1361, 774, paint);
	line(1338, 746, 1368, 742, paint);
	line(1368, 742, 1378, 722, { ...paint, w: 3 });
	dot(1349, 729, 1, 0.7);
	dot(1355, 729, 1, 0.7);
	// The sun
	circle(1425, 740, 3, { ...paint, passes: 1 });
	circle(1425, 740, 7, { ...paint, from: 0.5, sweep: 9 });
	for (let i = 0; i < 9; i++) {
		const angle = (i / 9) * Math.PI * 2;
		line(1425 + Math.cos(angle) * 11, 740 + Math.sin(angle) * 11, 1425 + Math.cos(angle) * 16, 740 + Math.sin(angle) * 16, { ...paint, passes: 1 });
	}
	// The pig
	circle(1486, 742, 8, { ...paint, j: 1.2 });
	circle(1497, 739, 4, paint);
	for (const x of [1481, 1485, 1489, 1493]) line(x, 749, x - 1, 757, { ...paint, passes: 1 });
	circle(1476, 738, 3, { ...paint, passes: 1, from: 2, sweep: 5 });
}

// Stolen pots and pans under the south wall
for (const [x, r, handle] of [
	[1230, 7, -0.6],
	[1262, 5, -2.4],
	[1318, 8, -1.2],
	[1352, 5.5, -0.3],
	[1475, 7, -2],
	[1508, 6, -1]
]) {
	const y = BOTTOM - 22 - r;
	line(x + Math.cos(handle) * r, y + Math.sin(handle) * r, x + Math.cos(handle) * (r + 9), y + Math.sin(handle) * (r + 9), { w: 2, o: 0.8, j: 0.3 });
	fill(circleShape(x, y, r), PAPER);
	fill(circleShape(x, y, r), PENCIL, 0.1);
	circle(x, y, r, { w: 1.1, o: 0.85, j: 0.4 });
	circle(x, y, r - 2, { w: 0.6, o: 0.6, j: 0.3, passes: 1 });
	hatch(x - r, y, 2 * r, r, { shape: circleShape(x, y, r - 2), gap: 2.2, o: 0.4 });
}

// --- Goblin nests of straw and rags, and what they left of their meals

straw(1215, 1265, 34, 24, 70);
straw(1530, 790, 30, 26, 65);
straw(1525, 1275, 32, 22, 65);
straw(1215, 930, 26, 30, 55);
for (const [x, y] of [
	[1260, 1010],
	[1350, 1130],
	[1245, 1120],
	[1480, 1060],
	[1340, 880],
	[1500, 1150],
	[1380, 1290],
	[1290, 830]
]) {
	bone(x, y, between(8, 13), rand() * Math.PI);
}

// --- The stack of stolen crates, an object at (1420, 940) with radius 28

hatch(1395, 918, 62, 58, { shape: circleShape(1427, 948, 25), gap: 2.4, o: 0.5 });
crate(1411, 932, 11, 5);
crate(1430, 936, 11, -12);
crate(1418, 951, 11, 20);

// --- The barrel of stolen ale on its side, an object at (1420, 1200) with radius 28

{
	const cx = 1420;
	const cy = 1200;
	const at = turned(cx, cy, 15);
	const shape = [at(-22, -11), at(-8, -15), at(8, -15), at(22, -11), at(22, 11), at(8, 15), at(-8, 15), at(-22, 11)];
	const polygon = (dx, dy) => `<polygon points="${shape.map(([x, y]) => `${(x + dx).toFixed(1)},${(y + dy).toFixed(1)}`).join(' ')}"/>`;
	// The ale that ran out of it
	stain(cx + 32, cy + 14, 16, 9, 0.16);
	stain(cx + 46, cy + 22, 7, 4, 0.14);
	hatch(cx - 24, cy - 14, 58, 42, { shape: polygon(6, 7), gap: 2.4, o: 0.55 });
	fill(polygon(0, 0), PAPER);
	fill(polygon(0, 0), PENCIL, 0.08);
	stroke(shape, { w: 1.4, o: 0.9, j: 0.5, passes: 3, closed: true, step: 6 });
	for (const y of [-7.5, 0, 7.5]) stroke([at(-22, y * 0.75), at(-8, y), at(8, y), at(22, y * 0.75)], { w: 0.6, o: 0.5, j: 0.3, passes: 1, step: 40 });
	for (const [x, half] of [
		[-16, 12.7],
		[-6, 14.6],
		[6, 14.6],
		[16, 12.7]
	]) {
		stroke([at(x, -half), at(x, half)], { w: 2.2, o: 0.75, j: 0.3 });
	}
	dot(...at(0, -4), 1.6, 0.85);
}

// --- The sack bulging with goblin loot, an object at (1210, 760) with radius 25

{
	const cx = 1208;
	const cy = 763;
	hatch(cx - 14, cy - 10, 40, 36, { shape: circleShape(cx + 5, cy + 6, 17), gap: 2.4, o: 0.5 });
	fill(circleShape(cx, cy, 17), PAPER);
	fill(circleShape(cx, cy, 17), PENCIL, 0.07);
	circle(cx, cy, 17, { w: 1.4, o: 0.9, j: 1.6, passes: 3 });
	// The tied neck, and the folds running down from it
	const nx = cx + 13;
	const ny = cy - 13;
	for (const angle of [-1.5, -1.1, -0.7, -0.3, 0.1]) line(nx, ny, nx + Math.cos(angle) * 8, ny + Math.sin(angle) * 8, { w: 0.9, o: 0.8, passes: 1, over: 0 });
	circle(nx, ny, 2.4, { w: 1.2, o: 0.9, j: 0.3 });
	for (const [ex, ey] of [
		[cx - 10, cy - 2],
		[cx - 3, cy + 9],
		[cx + 8, cy + 5]
	]) {
		stroke(
			[
				[nx - 3, ny + 3],
				[(nx + ex) / 2 - 3, (ny + ey) / 2 - 2],
				[ex, ey]
			],
			{ w: 0.6, o: 0.5, j: 0.5, passes: 1, step: 40 }
		);
	}
	// A patch, and the coins that spilled
	const at = turned(cx - 5, cy + 3, -20);
	stroke([at(-4, -3), at(4, -3), at(4, 3), at(-4, 3)], { w: 0.7, o: 0.7, j: 0.3, closed: true });
	for (const [x, y] of [
		[cx + 17, cy + 13],
		[cx + 12, cy + 18],
		[cx + 21, cy + 6],
		[cx + 6, cy + 20],
		[cx + 19, cy + 17],
		[cx - 3, cy + 20]
	]) {
		circle(x, y, 1.9, { w: 0.8, o: 0.85, j: 0.15, passes: 1 });
	}
}

// --- The fire pit with a rat on a spit, an object at (1300, 1075) with radius 22

{
	const cx = 1300;
	const cy = 1075;
	fill(circleShape(cx, cy, 30), PENCIL, 0.07);
	fill(circleShape(cx, cy, 21), PAPER);
	fill(circleShape(cx, cy, 21), PENCIL, 0.16);
	hatch(cx - 13, cy - 13, 26, 26, { shape: circleShape(cx, cy, 13), gap: 2.4, o: 0.5 });
	hatch(cx - 13, cy - 13, 26, 26, { shape: circleShape(cx, cy, 13), angle: -45, gap: 3, o: 0.4 });
	for (let i = 0; i < 11; i++) {
		const angle = (i / 11) * Math.PI * 2 + 0.15;
		rock(cx + Math.cos(angle) * 16.8, cy + Math.sin(angle) * 16.8, between(3.6, 4.6));
	}
	line(cx - 8, cy + 6, cx + 7, cy - 5, { w: 3, o: 0.8, j: 0.4 });
	line(cx - 6, cy - 7, cx + 8, cy + 6, { w: 2.6, o: 0.75, j: 0.4 });
	// The spit north to south over the fire, the rat in the middle of it
	line(cx + 1, cy - 20, cx + 1, cy + 20, { w: 1.2, o: 0.9, j: 0.3 });
	for (const y of [cy - 19, cy + 19]) line(cx - 3, y, cx + 5, y, { w: 1.6, o: 0.9, passes: 1, over: 0 });
	fill(ellipseShape(cx + 1, cy, 3.4, 6.5), PAPER);
	fill(ellipseShape(cx + 1, cy, 3.4, 6.5), PENCIL, 0.25);
	stroke(
		[
			[cx + 1, cy - 7],
			[cx + 4.5, cy - 2],
			[cx + 4, cy + 4],
			[cx + 1, cy + 6.5],
			[cx - 2, cy + 4],
			[cx - 2.5, cy - 2]
		],
		{ w: 0.9, o: 0.9, j: 0.3, closed: true, step: 40 }
	);
	stroke(
		[
			[cx + 1, cy + 6.5],
			[cx + 4, cy + 10],
			[cx + 2, cy + 13]
		],
		{ w: 0.7, o: 0.85, j: 0.3, passes: 1, step: 40 }
	);
	dot(cx - 0.5, cy - 7.5, 0.9, 0.9);
	dot(cx + 2.5, cy - 7.5, 0.9, 0.9);
}

save('maps/lair');
