// Draws the pencil sketches of the Hall of Justice, in Darkhold: node scripts/draw-hall-of-justice.mjs
// The floor above (Tzel's office, the corridor, the offices and the guardroom), then the prison under it. They line up
// with the walls, doors and objects in src/lib/mockSources/campaign/ub/darkhold/hall-of-justice.ts: when those move,
// move them here too
import {
	PAPER,
	PENCIL,
	begin,
	between,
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
	raw,
	rect,
	rectShape,
	save,
	stain,
	steps,
	straw,
	stroke
} from './pencil.mjs';

const TAU = Math.PI * 2;
const room = (x, y, width, height) => ({ x, y, width, height });

// A box seen from above, filled and outlined
function box(cx, cy, width, height, tone = 0.06, options = {}) {
	const x = cx - width / 2;
	const y = cy - height / 2;
	fill(rectShape(x, y, width, height), PAPER);
	if (tone) fill(rectShape(x, y, width, height), PENCIL, tone);
	rect(x, y, width, height, { w: 1.5, o: 0.9, j: 0.5, passes: 3, ...options });
	return { x, y };
}

function disc(cx, cy, r, tone = 0.06, options = {}) {
	fill(circleShape(cx, cy, r), PAPER);
	if (tone) fill(circleShape(cx, cy, r), PENCIL, tone);
	circle(cx, cy, r, { w: 1.5, o: 0.9, j: 0.4, passes: 3, ...options });
}

// Shading all along the inside of the walls of a room
function edges({ x, y, width, height }, o = 0.42) {
	const EDGE = 9;
	hatch(x, y, width, EDGE, { o });
	hatch(x, y + height - EDGE, width, EDGE, { o });
	hatch(x, y, EDGE, height, { o });
	hatch(x + width - EDGE, y, EDGE, height, { o });
}

// A floor of boards running east to west, with their joints and grain
function boards({ x, y, width, height }) {
	const right = x + width;
	const bottom = y + height;
	for (let by = y; by < bottom; ) {
		const tall = between(22, 30);
		if (by > y) line(x, by, right, by, { w: 0.9, o: 0.5, j: 0.6 });
		const end = Math.min(by + tall, bottom);
		for (let bx = x + between(30, 200); bx < right - 20; bx += between(120, 300)) {
			line(bx, by, bx, end, { w: 0.9, o: 0.5, passes: 1, over: 0 });
		}
		for (let i = 0; i < width / 110; i++) {
			const gx = between(x, right - 60);
			const gy = between(by + 4, end - 4);
			line(gx, gy, Math.min(gx + between(30, 140), right), gy + jit(1.5), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
		}
		by += tall;
	}
}

// A rug with a border
function rug(cx, cy, width, height) {
	const x = cx - width / 2;
	const y = cy - height / 2;
	fill(rectShape(x, y, width, height), PAPER);
	fill(rectShape(x, y, width, height), PENCIL, 0.1);
	rect(x, y, width, height, { w: 1.2, o: 0.8, j: 0.5 });
	rect(x + 10, y + 10, width - 20, height - 20, { w: 0.8, o: 0.55, j: 0.4, passes: 1 });
	for (let fx = x + 2; fx < x + width; fx += 6) {
		line(fx, y, fx, y - 6, { w: 0.5, o: 0.4, passes: 1, over: 0 });
		line(fx, y + height, fx, y + height + 6, { w: 0.5, o: 0.4, passes: 1, over: 0 });
	}
}

// Sheets of paper lying about, each with a few lines of writing
function papers(x, y, width, height, count) {
	for (let i = 0; i < count; i++) {
		const px = between(x + 10, x + width - 10);
		const py = between(y + 8, y + height - 8);
		const turn = between(-40, 40);
		fill(rectShape(px - 9, py - 6, 18, 12, turn), PAPER);
		raw(
			`<rect x="${(px - 9).toFixed(1)}" y="${(py - 6).toFixed(1)}" width="18" height="12" transform="rotate(${turn.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" stroke-width="0.8" stroke-opacity="0.8"/>`
		);
	}
}

// A desk: its top, a blotter, and papers on it, neat or not
function desk(cx, cy, width, height, sheets, tone = 0.14) {
	const { x, y } = box(cx, cy, width, height, tone);
	rect(x + 5, y + 5, width - 10, height - 10, { w: 0.6, o: 0.4, j: 0.3, passes: 1 });
	papers(x, y, width, height, sheets);
	return { x, y };
}

// A bookcase against a wall, seen from above: the spines of its books
function bookcase(cx, cy, width, height) {
	const { x, y } = box(cx, cy, width, height, 0.2);
	for (let by = y + 4; by < y + height - 4; by += between(4, 7)) {
		line(x + 4, by, x + width - 4 - between(0, 6), by, { w: 0.8, o: 0.7, passes: 1, over: 0 });
	}
}

// A doorway through the thickness of a wall: a worn threshold
function doorway({ x, y, width, height }) {
	fill(rectShape(x, y, width, height), PENCIL, 0.08);
	if (width > height) {
		hatch(x, y, 6, height, { angle: -45, gap: 3, o: 0.4 });
		hatch(x + width - 6, y, 6, height, { angle: -45, gap: 3, o: 0.4 });
	} else {
		hatch(x, y, width, 6, { angle: -45, gap: 3, o: 0.4 });
		hatch(x, y + height - 6, width, 6, { angle: -45, gap: 3, o: 0.4 });
	}
}

// ============================================================================================
// The floor above

{
	const OFFICE = room(200, 140, 400, 320);
	const OFFICE_WAY = room(360, 460, 80, 40);
	const CORRIDOR = room(200, 500, 1100, 140);
	const GUARDROOM = room(980, 140, 280, 190);
	const SIDE = room(980, 330, 100, 170);
	const OFFICE_A = room(200, 680, 260, 240);
	const WAY_A = room(300, 640, 80, 40);
	const OFFICE_B = room(520, 680, 280, 240);
	const WAY_B = room(620, 640, 80, 40);
	const OFFICE_C = room(660, 200, 280, 260);
	const WAY_C = room(760, 460, 80, 40);
	begin({ x: 190, y: 130, width: 1120, height: 800 }, 311, [
		OFFICE,
		OFFICE_WAY,
		CORRIDOR,
		GUARDROOM,
		SIDE,
		OFFICE_A,
		WAY_A,
		OFFICE_B,
		WAY_B,
		OFFICE_C,
		WAY_C
	]);

	// --- Tzel's office: polished boards, a rug in front of the desk, the window behind it
	boards(OFFICE);
	rug(400, 330, 200, 110);
	edges(OFFICE);
	// The barred window in the north wall: light falling in stripes across the floor
	for (let x = 330; x <= 470; x += 20) {
		fill(rectShape(x, 140, 9, 46), PAPER, 0.7);
		line(x + 10, 141, x + 10, 150, { w: 2, o: 0.8, passes: 1, over: 0 });
	}
	line(326, 143, 480, 143, { w: 2.2, o: 0.85, j: 0.3 });
	{
		// The desk, an object at (400, 230), 140 by 60: files squared to its edge, an inkstand, the seal
		const { x, y } = box(400, 230, 140, 60, 0.16);
		rect(x + 5, y + 5, 130, 50, { w: 0.6, o: 0.4, j: 0.3, passes: 1 });
		for (const [fx, fy] of [
			[x + 14, y + 12],
			[x + 40, y + 12],
			[x + 96, y + 30]
		]) {
			for (let k = 0; k < 3; k++) {
				fill(rectShape(fx + k, fy - k, 22, 30), PAPER);
				rect(fx + k, fy - k, 22, 30, { w: 0.7, o: 0.75, j: 0.2, passes: 1 });
			}
		}
		disc(x + 80, y + 18, 5, 0.6, { w: 1, passes: 1 });
		line(x + 80, y + 18, x + 90, y + 8, { w: 0.8, o: 0.8, passes: 1 });
		disc(x + 76, y + 42, 6, 0.3, { w: 1.2, passes: 2 });
		// His chair, behind it
		disc(400, 176, 13, 0.1, { w: 1.2, passes: 2 });
		line(388, 165, 412, 165, { w: 3, o: 0.85, j: 0.4 });
	}
	bookcase(222, 250, 30, 120);
	bookcase(222, 390, 30, 100);
	bookcase(578, 250, 30, 120);
	bookcase(578, 390, 30, 100);
	// The glass door of the east bookcase by the door, and the bottle behind it
	disc(578, 372, 4, 0.5, { w: 0.8, passes: 1 });
	// The chair for visitors, an object at (490, 300) with radius 14
	disc(490, 300, 14, 0.08, { w: 1.3, passes: 2 });
	line(500, 290, 504, 310, { w: 2.6, o: 0.85, j: 0.4 });
	// Commendations on the west wall, a coat stand in the corner
	disc(566, 166, 6, 0.3, { w: 1.1, passes: 2 });
	for (let k = 0; k < 5; k++) line(566, 166, 566 + Math.cos(k * 1.26) * 12, 166 + Math.sin(k * 1.26) * 12, { w: 1, o: 0.7, passes: 1, over: 0 });
	doorway(OFFICE_WAY);

	// --- The corridor: flagstones, a runner worn thin down the middle, the bench of the witnesses
	flagstones(CORRIDOR.x, CORRIDOR.y, CORRIDOR.width, CORRIDOR.height);
	{
		const shape = rectShape(230, 545, 1040, 50);
		fill(shape, PAPER);
		fill(shape, PENCIL, 0.09);
		rect(230, 545, 1040, 50, { w: 1, o: 0.7, j: 0.6 });
		for (const y of [551, 589]) line(232, y, 1268, y, { w: 0.6, o: 0.45, j: 0.5, passes: 1 });
		for (const x of [420, 640, 1010, 1150]) stain(x + jit(20), 570, between(24, 40), 16, 0.06);
	}
	edges(CORRIDOR, 0.4);
	// The notice board on the north wall, proclamations nailed over one another
	{
		fill(rectShape(520, 502, 150, 9), PENCIL, 0.3);
		rect(520, 502, 150, 9, { w: 1, o: 0.8, j: 0.3 });
		for (let x = 526; x < 664; x += between(12, 20)) {
			fill(rectShape(x, 503, 10, 12, between(-12, 12)), PAPER);
			rect(x, 503, 10, 12, { w: 0.6, o: 0.7, j: 0.3, passes: 1 });
		}
	}
	{
		// The bench, an object at (850, 623), 120 by 24
		const { x, y } = box(850, 623, 120, 24, 0.12);
		for (const bx of [x + 40, x + 80]) line(bx, y, bx, y + 24, { w: 0.7, o: 0.5, passes: 1, over: 0 });
	}
	// The main door at the east end: its threshold, and the mat in front of it
	fill(rectShape(1282, 530, 18, 80), PENCIL, 0.12);
	hatch(1282, 530, 18, 80, { gap: 3, o: 0.35 });
	// A portrait turned to the wall at the west end
	fill(rectShape(201, 545, 7, 50), PENCIL, 0.35);
	rect(201, 545, 7, 50, { w: 1, o: 0.8, j: 0.3 });

	// --- The side corridor and the guardroom: bare flagstones, straw by the wall, the table and the rack
	flagstones(SIDE.x, SIDE.y, SIDE.width, SIDE.height);
	flagstones(GUARDROOM.x, GUARDROOM.y, GUARDROOM.width, GUARDROOM.height);
	hatch(SIDE.x, SIDE.y, 9, SIDE.height, { o: 0.42 });
	hatch(SIDE.x + SIDE.width - 9, SIDE.y, 9, SIDE.height, { o: 0.42 });
	hatch(GUARDROOM.x, GUARDROOM.y, GUARDROOM.width, 9, { o: 0.42 });
	hatch(GUARDROOM.x, GUARDROOM.y, 9, GUARDROOM.height, { o: 0.42 });
	hatch(GUARDROOM.x + GUARDROOM.width - 9, GUARDROOM.y, 9, GUARDROOM.height, { o: 0.42 });
	hatch(1080, 321, 180, 9, { o: 0.42 });
	{
		// The table, an object at (1170, 252) with radius 30: dice, mugs, a few coins
		disc(1170, 252, 30, 0.12, { w: 1.8 });
		circle(1170, 252, 24, { w: 0.6, o: 0.4, j: 0.4, passes: 1 });
		for (const [dx, dy] of [
			[-6, -4],
			[3, 5]
		]) {
			fill(rectShape(1170 + dx - 3, 252 + dy - 3, 6, 6, between(0, 45)), PAPER);
			rect(1170 + dx - 3, 252 + dy - 3, 6, 6, { w: 0.8, o: 0.85, j: 0.2, passes: 1 });
		}
		for (const [mx, my] of [
			[1154, 238],
			[1188, 262],
			[1178, 232]
		]) {
			disc(mx, my, 5, 0.25, { w: 1, passes: 1 });
		}
		for (let i = 0; i < 5; i++) circle(1160 + jit(8), 266 + jit(5), 1.8, { w: 0.7, o: 0.7, j: 0.2, passes: 1 });
		// Stools round it
		for (const angle of [0.4, 2.2, 3.9, 5.4]) disc(1170 + Math.cos(angle) * 46, 252 + Math.sin(angle) * 46, 9, 0.08, { w: 1.1, passes: 2 });
	}
	{
		// The weapon rack, an object at (1170, 160), 110 by 22: pegs, most of them empty
		const { x, y } = box(1170, 160, 110, 22, 0.18);
		for (let px = x + 10; px < x + 104; px += 12) dot(px, y + 6, 1.4, 0.85);
		line(x + 20, y + 4, x + 22, y + 20, { w: 2, o: 0.85, passes: 1 });
		line(x + 16, y + 9, x + 26, y + 8, { w: 1.4, o: 0.8, passes: 1 });
		disc(x + 84, y + 12, 8, 0.1, { w: 1.2, passes: 2 });
	}
	straw(1020, 170, 28, 16, 26);
	for (const y of [175, 215, 255]) line(1252, y, 1259, y + 6, { w: 1.6, o: 0.75, passes: 1 });

	// --- The office south-west: ransacked, drawers and papers all over the floor
	boards(OFFICE_A);
	edges(OFFICE_A);
	papers(OFFICE_A.x + 20, OFFICE_A.y + 30, 180, 190, 22);
	desk(330, 830, 120, 50, 2);
	for (const [dx, dy, turn] of [
		[262, 770, 20],
		[390, 890, -35],
		[250, 880, 70]
	]) {
		fill(rectShape(dx - 16, dy - 11, 32, 22, turn), PAPER);
		fill(rectShape(dx - 16, dy - 11, 32, 22, turn), PENCIL, 0.1);
		raw(`<rect x="${dx - 16}" y="${dy - 11}" width="32" height="22" transform="rotate(${turn} ${dx} ${dy})" stroke-width="1.2" stroke-opacity="0.85"/>`);
	}
	{
		// The cabinet, an object at (438, 750), 30 by 90, forced open
		const { x, y } = box(438, 750, 30, 90, 0.2);
		for (const dy of [22, 45, 68]) line(x, y + dy, x + 30, y + dy, { w: 0.8, o: 0.6, passes: 1, over: 0 });
		crack(x + 6, y + 30, 16, 0.4);
	}
	doorway(WAY_A);

	// --- The office south: tidy, a letter on the desk, the jerkin on its stand
	boards(OFFICE_B);
	rug(660, 760, 150, 70);
	edges(OFFICE_B);
	{
		const { x, y } = desk(660, 830, 120, 50, 0);
		fill(rectShape(x + 48, y + 12, 24, 30), PAPER);
		rect(x + 48, y + 12, 24, 30, { w: 0.8, o: 0.8, j: 0.2, passes: 1 });
		for (const dy of [18, 22, 26]) line(x + 52, y + dy, x + 68, y + dy, { w: 0.4, o: 0.5, passes: 1, over: 0 });
		disc(x + 90, y + 16, 4, 0.6, { w: 0.9, passes: 1 });
		disc(660, 878, 12, 0.08, { w: 1.2, passes: 2 });
	}
	{
		// The stand, an object at (770, 730) with radius 16: the jerkin hung on its crossbar
		disc(770, 730, 16, 0.1, { w: 1.3, passes: 2 });
		fill(ellipseShape(770, 730, 12, 7), PENCIL, 0.3);
		line(756, 730, 784, 730, { w: 2.2, o: 0.85, j: 0.3 });
		dot(770, 730, 2, 0.9);
	}
	doorway(WAY_B);

	// --- The chief prosecutor's office: a fine carpet, the desk bare, the walnut cabinet
	boards(OFFICE_C);
	rug(790, 360, 190, 120);
	{
		const star = [];
		for (let i = 0; i <= 16; i++) {
			const r = i % 2 ? 14 : 34;
			star.push([790 + Math.cos((i / 16) * TAU) * r, 360 + Math.sin((i / 16) * TAU) * r]);
		}
		stroke(star, { w: 0.9, o: 0.6, j: 0.4, step: 40 });
	}
	edges(OFFICE_C);
	{
		const { x, y } = box(800, 300, 120, 50, 0.18);
		rect(x + 5, y + 5, 110, 40, { w: 0.6, o: 0.4, j: 0.3, passes: 1 });
		circle(x + 86, y + 24, 6, { w: 0.9, o: 0.55, j: 0.4, passes: 1 });
		disc(800, 252, 13, 0.1, { w: 1.2, passes: 2 });
	}
	{
		// The cabinet, an object at (916, 330), 30 by 100
		const { x, y } = box(916, 330, 30, 100, 0.26);
		line(x, y + 50, x + 30, y + 50, { w: 0.9, o: 0.7, passes: 1, over: 0 });
		for (const dy of [44, 56]) dot(x + 6, y + dy, 1.5, 0.9);
		hatch(x + 2, y + 2, 26, 96, { gap: 4, o: 0.25 });
	}
	// Lighter squares where the pictures hung
	for (const x of [690, 740]) {
		fill(rectShape(x, 201, 30, 7), PAPER, 0.8);
		rect(x, 201, 30, 7, { w: 0.6, o: 0.5, j: 0.3, passes: 1 });
	}
	doorway(WAY_C);

	save('maps/darkhold/hall-upper');
}

// ============================================================================================
// The prison

{
	const STAIRS = room(990, 640, 80, 400);
	const CORRIDOR = room(990, 1040, 810, 100);
	const CELL_N = room(1160, 800, 260, 200);
	const WAY_N = room(1250, 1000, 80, 40);
	const CELL_S = room(1380, 1180, 260, 220);
	const WAY_S = room(1470, 1140, 80, 40);
	const CHAMBER = room(1840, 920, 360, 360);
	const WAY_C = room(1800, 1050, 40, 80);
	begin({ x: 980, y: 640, width: 1230, height: 770 }, 312, [STAIRS, CORRIDOR, CELL_N, WAY_N, CELL_S, WAY_S, CHAMBER, WAY_C]);

	// --- The stairs down from the corridor above
	steps(STAIRS.x, STAIRS.y, STAIRS.width, STAIRS.height, 'south');
	hatch(STAIRS.x, STAIRS.y, 7, STAIRS.height, { angle: -45, gap: 3, o: 0.45 });
	hatch(STAIRS.x + STAIRS.width - 7, STAIRS.y, 7, STAIRS.height, { angle: -45, gap: 3, o: 0.45 });

	// --- The corridor: damp flagstones, puddles, a gutter along the south wall
	fill(rectShape(CORRIDOR.x, CORRIDOR.y, CORRIDOR.width, CORRIDOR.height), PENCIL, 0.06);
	flagstones(CORRIDOR.x, CORRIDOR.y, CORRIDOR.width, CORRIDOR.height);
	pebbles(CORRIDOR.x + 10, CORRIDOR.y + 10, CORRIDOR.width - 20, CORRIDOR.height - 20, 30);
	for (const x of [1100, 1380, 1620, 1740]) stain(x + jit(20), 1090 + jit(20), between(18, 34), between(10, 16), 0.1);
	edges(CORRIDOR, 0.5);
	// Iron rings in the north wall, and torches in their brackets
	for (const x of [1120, 1480, 1700]) circle(x, 1048, 4, { w: 1.4, o: 0.85, j: 0.2, passes: 2 });
	for (const x of [1200, 1400, 1640]) {
		line(x, 1041, x, 1052, { w: 2.2, o: 0.85, passes: 1, over: 0 });
		fill(circleShape(x, 1055, 4), PENCIL, 0.6);
		stain(x, 1062, 16, 12, 0.05);
	}
	// The jailer's stool, an object at (1130, 1122) with radius 11, and his bottle
	disc(1130, 1122, 11, 0.1, { w: 1.2, passes: 2 });
	disc(1112, 1128, 3.5, 0.4, { w: 0.8, passes: 1 });

	// --- The cells: bare stone, straw to sleep on, a bucket, tallies of days scratched in the walls
	for (const [cell, way, bucket] of [
		[CELL_N, WAY_N, [1185, 825]],
		[CELL_S, WAY_S, [1615, 1205]]
	]) {
		fill(rectShape(cell.x, cell.y, cell.width, cell.height), PENCIL, 0.08);
		flagstones(cell.x, cell.y, cell.width, cell.height);
		const bottom = cell.y + cell.height;
		straw(cell.x + 60, bottom - 34, 46, 22, 60);
		straw(cell.x + cell.width - 60, bottom - 40, 44, 24, 60);
		straw(cell.x + cell.width - 50, cell.y + 50, 36, 26, 40);
		for (let i = 0; i < 5; i++) stain(between(cell.x + 30, cell.x + cell.width - 30), between(cell.y + 30, bottom - 30), between(10, 22), between(8, 14), 0.07);
		edges(cell, 0.55);
		// Tallies along the wall away from the door
		const tallyY = way.y < cell.y ? bottom - 8 : cell.y + 3;
		for (let x = cell.x + 20; x < cell.x + cell.width - 20; x += between(8, 18)) {
			for (let k = 0; k < 4; k++) line(x + k * 1.6, tallyY, x + k * 1.6, tallyY + 5, { w: 0.5, o: 0.6, passes: 1, over: 0 });
		}
		// The bucket
		disc(bucket[0], bucket[1], 10, 0.2, { w: 1.4, passes: 2 });
		circle(bucket[0], bucket[1], 6, { w: 0.7, o: 0.6, j: 0.3, passes: 1 });
		doorway(way);
	}

	// --- The torture chamber: flagstones sloping to the drain, gutters cut to it from every corner, old stains
	fill(rectShape(CHAMBER.x, CHAMBER.y, CHAMBER.width, CHAMBER.height), PENCIL, 0.05);
	flagstones(CHAMBER.x, CHAMBER.y, CHAMBER.width, CHAMBER.height);
	const DRAIN = [2020, 1140];
	for (const [x, y] of [
		[1900, 990],
		[2140, 1000],
		[2130, 1250],
		[1900, 1255],
		[2020, 950],
		[1850, 1140],
		[2190, 1140]
	]) {
		const dx = DRAIN[0] - x;
		const dy = DRAIN[1] - y;
		const far = Math.hypot(dx, dy);
		const ex = DRAIN[0] - (dx / far) * 14;
		const ey = DRAIN[1] - (dy / far) * 14;
		const nx = (-dy / far) * 2.5;
		const ny = (dx / far) * 2.5;
		raw(`<path d="M${x + nx} ${y + ny}L${ex + nx} ${ey + ny}L${ex - nx} ${ey - ny}L${x - nx} ${y - ny}Z" fill="${PENCIL}" fill-opacity="0.16" stroke="none"/>`);
		line(x + nx, y + ny, ex + nx, ey + ny, { w: 0.8, o: 0.6, j: 0.5 });
		line(x - nx, y - ny, ex - nx, ey - ny, { w: 0.8, o: 0.6, j: 0.5 });
	}
	for (const [x, y, rx, ry, o] of [
		[1960, 1060, 60, 22, 0.1],
		[2020, 1140, 44, 36, 0.12],
		[1895, 1225, 34, 22, 0.1],
		[2100, 1090, 26, 16, 0.08]
	]) {
		stain(x, y, rx, ry, o);
	}
	edges(CHAMBER, 0.55);
	{
		// The drain, an object at (2020, 1140) with radius 14: an iron grate
		disc(DRAIN[0], DRAIN[1], 14, 0.5, { w: 2, passes: 3 });
		for (let d = -10; d <= 10; d += 5) {
			const half = Math.sqrt(13 * 13 - d * d);
			line(DRAIN[0] + d, DRAIN[1] - half, DRAIN[0] + d, DRAIN[1] + half, { w: 1.6, o: 0.9, passes: 1, over: 0 });
		}
		line(DRAIN[0] - 13, DRAIN[1], DRAIN[0] + 13, DRAIN[1], { w: 1.6, o: 0.9, passes: 1, over: 0 });
	}
	{
		// The rack, an object at (1960, 1010), 130 by 54: the bed, a roller at each end, the ropes
		const { x, y } = box(1960, 1010, 130, 54, 0.12);
		for (const rx of [x + 12, x + 118]) {
			fill(rectShape(rx - 6, y - 4, 12, 62), PAPER);
			fill(rectShape(rx - 6, y - 4, 12, 62), PENCIL, 0.3);
			rect(rx - 6, y - 4, 12, 62, { w: 1.3, o: 0.9, j: 0.3 });
		}
		for (const ry of [y + 16, y + 38]) {
			line(x + 18, ry, x + 46, ry + (ry < y + 27 ? 5 : -5), { w: 1, o: 0.75, j: 0.4 });
			line(x + 112, ry, x + 84, ry + (ry < y + 27 ? 5 : -5), { w: 1, o: 0.75, j: 0.4 });
		}
		for (let bx = x + 28; bx < x + 108; bx += 16) line(bx, y + 2, bx, y + 52, { w: 0.6, o: 0.4, passes: 1, over: 0 });
		line(x + 124, y + 27, x + 142, y + 20, { w: 2.2, o: 0.85, j: 0.3 });
	}
	{
		// The table of tools, an object at (2090, 943), 150 by 30: laid out by size on a cloth
		const { x, y } = box(2090, 943, 150, 30, 0.1);
		fill(rectShape(x + 6, y + 4, 138, 22), PAPER);
		rect(x + 6, y + 4, 138, 22, { w: 0.6, o: 0.5, j: 0.3, passes: 1 });
		for (let i = 0; i < 11; i++) {
			const tx = x + 14 + i * 12;
			const long = 6 + i * 1.2;
			line(tx, y + 15 - long / 2, tx, y + 15 + long / 2, { w: 1.3, o: 0.85, passes: 1, over: 0 });
			if (i % 3 === 0) line(tx - 3, y + 15 - long / 2, tx + 3, y + 15 - long / 2, { w: 1, o: 0.8, passes: 1, over: 0 });
			if (i % 3 === 1) circle(tx, y + 15 + long / 2, 2, { w: 0.8, o: 0.8, j: 0.2, passes: 1 });
		}
	}
	{
		// The brazier, an object at (2165, 1040) with radius 16, irons resting in the coals
		const [cx, cy] = [2165, 1040];
		stain(cx, cy + 4, 26, 20, 0.1);
		disc(cx, cy, 16, 0.22, { w: 2, passes: 3 });
		for (let i = 0; i < 10; i++) {
			const angle = rand() * TAU;
			const far = rand() * 10;
			fill(circleShape(cx + Math.cos(angle) * far, cy + Math.sin(angle) * far, between(1.5, 3)), PENCIL, 0.75);
		}
		for (const angle of [3.4, 3.9, 2.9]) line(cx, cy, cx + Math.cos(angle) * 30, cy + Math.sin(angle) * 30, { w: 1.8, o: 0.85, j: 0.3 });
	}
	{
		// The iron maiden, an object at (2160, 1235) with radius 24: standing open, its two doors swung out, spikes inside
		const [cx, cy] = [2160, 1235];
		disc(cx, cy, 24, 0.35, { w: 2.2, passes: 3 });
		fill(ellipseShape(cx, cy, 13, 18), PENCIL, 0.5);
		for (let i = 0; i < 9; i++) dot(cx + jit(9), cy + jit(13), 1, 0.95);
		line(cx - 20, cy - 13, cx - 38, cy - 26, { w: 2.4, o: 0.9, j: 0.3 });
		line(cx - 20, cy + 13, cx - 40, cy + 20, { w: 2.4, o: 0.9, j: 0.3 });
	}
	{
		// The chair with straps, an object at (1890, 1235) with radius 18
		const [cx, cy] = [1890, 1235];
		box(cx, cy, 30, 30, 0.14, { w: 1.6 });
		line(cx - 15, cy + 15, cx + 15, cy + 15, { w: 3.4, o: 0.9, j: 0.3 });
		for (const sx of [cx - 15, cx + 15]) {
			line(sx - 3, cy - 6, sx + 3, cy - 6, { w: 2.2, o: 0.85, passes: 1 });
			line(sx - 3, cy + 4, sx + 3, cy + 4, { w: 2.2, o: 0.85, passes: 1 });
		}
	}
	// Chains and hooks along the east wall
	for (const y of [960, 1100, 1180]) {
		for (let k = 0; k < 4; k++) circle(2192 - k * 5, y + k * 3, 2.6, { w: 1, o: 0.8, j: 0.2, passes: 1 });
	}
	doorway(WAY_C);

	save('maps/darkhold/hall-prison');
}
