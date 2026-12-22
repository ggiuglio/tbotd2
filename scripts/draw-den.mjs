// Draws the pencil sketch of the ogre's den: node scripts/draw-den.mjs
// It lines up with the walls, doors and objects of the den in src/lib/mockSources/level/crypt/map.ts:
// when those move, move them here too
import {
	PENCIL,
	begin,
	between,
	bone,
	caveFloor,
	circle,
	dot,
	ellipseShape,
	fill,
	jit,
	line,
	piledRocks,
	rand,
	rockRim,
	save,
	skull,
	stain,
	straw,
	stroke,
	turned
} from './pencil.mjs';

const ROOM = { x: 1640, y: 700, width: 300, height: 650 };
const RIGHT = ROOM.x + ROOM.width;
const BOTTOM = ROOM.y + ROOM.height;

// The short way through the rock from the plank door, which is in the lair's wall
const PASSAGE = { x: 1600, y: 960, width: 40, height: 120 };

begin({ x: PASSAGE.x, y: ROOM.y, width: PASSAGE.width + ROOM.width, height: ROOM.height }, 53, [PASSAGE, ROOM]);

caveFloor(PASSAGE.x, PASSAGE.y, PASSAGE.width, PASSAGE.height);
caveFloor(ROOM.x, ROOM.y, ROOM.width, ROOM.height);

// --- Old blood on the east wall and the floor under it

for (const [x, y, rx, ry] of [
	[1920, 900, 16, 34],
	[1912, 1010, 22, 18],
	[1926, 1130, 12, 40],
	[1908, 1215, 14, 10]
]) {
	fill(ellipseShape(x, y, rx, ry), PENCIL, 0.2);
	stain(x - 4, y + 3, rx * 0.7, ry * 0.7, 0.14);
	for (let i = 0; i < 12; i++) dot(x - rx - rand() * 26, y + jit(ry), between(0.8, 2.2), 0.45);
}

// --- The walls: rough rock north, east and south, piled rocks west, left open at the plank door

rockRim(ROOM.x, ROOM.y, RIGHT, ROOM.y, 0, 1);
rockRim(ROOM.x, BOTTOM, RIGHT, BOTTOM, 0, -1);
rockRim(RIGHT, ROOM.y, RIGHT, BOTTOM, -1, 0);
rockRim(PASSAGE.x, PASSAGE.y, ROOM.x, PASSAGE.y, 0, 1);
rockRim(PASSAGE.x, PASSAGE.y + PASSAGE.height, ROOM.x, PASSAGE.y + PASSAGE.height, 0, -1);
piledRocks(ROOM.x, ROOM.y, ROOM.x, 960, 1, 0);
piledRocks(ROOM.x, 1080, ROOM.x, BOTTOM, 1, 0);
// The low roof gouged by something huge: the marks carry on down to the floor by the north wall
for (const [x, lean] of [
	[1712, 0.3],
	[1728, 0.25],
	[1744, 0.32]
]) {
	stroke(
		[
			[x, 718],
			[x + lean * 30, 748],
			[x + lean * 62 + jit(3), 780]
		],
		{ w: 2, o: 0.6, j: 0.8, step: 40 }
	);
}

// --- Where the ogre drags its club: two grooves from the door, through the passage, to its bed

for (const offset of [0, 9]) {
	stroke(
		[
			[1604, 1008 + offset],
			[1652, 1012 + offset],
			[1720, 1030 + offset],
			[1780, 1085 + offset],
			[1785, 1150 + offset * 0.5],
			[1770 + offset, 1200]
		],
		{ w: 1.3, o: 0.5, j: 1.5, step: 12 }
	);
}

// --- Its footprints, from the door to the pile of bones

{
	const path = [
		[1670, 1005],
		[1708, 975],
		[1742, 940],
		[1768, 898],
		[1792, 858],
		[1812, 818]
	];
	path.forEach(([x, y], i) => {
		const [nx, ny] = path[Math.min(i + 1, path.length - 1)];
		const [px, py] = path[Math.max(i - 1, 0)];
		const heading = Math.atan2(ny - py, nx - px);
		const side = i % 2 === 0 ? -1 : 1;
		const cx = x - Math.sin(heading) * 11 * side;
		const cy = y + Math.cos(heading) * 11 * side;
		const at = turned(cx, cy, (heading * 180) / Math.PI);
		fill(`<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="11" ry="6.5" transform="rotate(${((heading * 180) / Math.PI).toFixed(0)} ${cx.toFixed(1)} ${cy.toFixed(1)})"/>`, PENCIL, 0.09);
		stroke([at(-11, 0), at(-6, -5.5), at(6, -6.5), at(10, -3), at(10, 3), at(6, 6.5), at(-6, 5.5)], { w: 0.8, o: 0.5, j: 0.6, closed: true, step: 40 });
		for (const toe of [-5.5, -2, 1.5, 5]) dot(...at(14.5, toe), 1.6, 0.4);
	});
}

// --- The ogre's bed: a great hide on a heap of straw, flat on the floor

{
	const cx = 1805;
	const cy = 1255;
	straw(cx, cy, 74, 52, 110);
	const outline = [];
	for (let i = 0; i < 22; i++) {
		const angle = (i / 22) * Math.PI * 2;
		// Four legs and a neck stick out of the hide
		const leg = Math.max(0, Math.cos(angle * 4 + 0.6)) ** 3;
		outline.push([cx + Math.cos(angle) * (44 + leg * 20 + jit(3)), cy + Math.sin(angle) * (30 + leg * 14 + jit(3))]);
	}
	fill(`<polygon points="${outline.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`, PENCIL, 0.1);
	stroke(outline, { w: 1.2, o: 0.8, j: 0.8, closed: true, step: 8 });
	for (let i = 0; i < 90; i++) {
		const angle = rand() * Math.PI * 2;
		const far = Math.sqrt(rand()) * 0.85;
		const x = cx + Math.cos(angle) * 44 * far;
		const y = cy + Math.sin(angle) * 30 * far;
		line(x, y, x + between(2, 5), y + between(3, 6), { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
}

// --- The pile of gnawed bones, an object at (1860, 780) with radius 35

{
	const cx = 1860;
	const cy = 780;
	stain(cx, cy, 36, 33, 0.11);
	for (let i = 0; i < 26; i++) {
		const angle = rand() * Math.PI * 2;
		const far = Math.sqrt(rand()) * 22;
		bone(cx + Math.cos(angle) * far, cy + Math.sin(angle) * far, between(12, 22), rand() * Math.PI);
	}
	// A rib cage on top
	line(cx - 14, cy + 8, cx + 8, cy + 14, { w: 1.6, o: 0.85, j: 0.4 });
	for (let i = 0; i < 5; i++) {
		const x = cx - 11 + i * 4.6;
		const y = cy + 9 + i * 1.25;
		circle(x + 1.5, y - 6, 6, { w: 1, o: 0.85, j: 0.3, passes: 1, from: Math.PI * 0.75, sweep: Math.PI * 0.9 });
	}
	skull(cx + 12, cy - 10, 6, 0.6);
	skull(cx - 13, cy - 12, 4.2, 2.6);
	skull(cx + 16, cy + 12, 4, 1.2);
	skull(cx - 6, cy + 20, 4.4, 3.6);
	// The cracked one with a gem stuck in it
	stroke(
		[
			[cx + 9, cy - 15],
			[cx + 12, cy - 11],
			[cx + 10, cy - 8],
			[cx + 14, cy - 5]
		],
		{ w: 0.8, o: 0.9, j: 0.2, passes: 1, step: 40 }
	);
	const gem = turned(cx + 10, cy - 12, 45);
	stroke([gem(-1.8, -1.8), gem(1.8, -1.8), gem(1.8, 1.8), gem(-1.8, 1.8)], { w: 0.8, o: 0.95, j: 0.1, closed: true });
}

// Bones scattered about the den
for (const [x, y] of [
	[1720, 830],
	[1785, 760],
	[1890, 880],
	[1700, 1150],
	[1870, 1090],
	[1740, 1300],
	[1900, 1300],
	[1830, 950],
	[1690, 900]
]) {
	bone(x, y, between(10, 18), rand() * Math.PI);
}
skull(1882, 1168, 4, 2);
skull(1708, 1228, 3.6, 5);

save('maps/den');
