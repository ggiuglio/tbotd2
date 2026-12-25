// Draws the pencil sketches of Darkhold: the town with its castle, market square and graveyard, and the inside of
// the coach office. Run: node scripts/draw-darkhold-town.mjs
// They line up with the walls, doors and objects in src/lib/mockSources/campaign/ub/darkhold/town.ts and
// coach-office.ts: when those move, move them here too
import {
	PAPER,
	PENCIL,
	begin,
	between,
	circle,
	circleShape,
	crate,
	disc,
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
	stain,
	straw,
	stroke
} from './pencil.mjs';

const TAU = Math.PI * 2;

// A box filled with paper and a tone of graphite, and outlined
function slab(x, y, width, height, tone = 0.1, options = {}) {
	fill(rectShape(x, y, width, height), PAPER);
	if (tone) fill(rectShape(x, y, width, height), PENCIL, tone);
	rect(x, y, width, height, { w: 1.8, o: 0.9, j: 0.6, passes: 2, ...options });
}

// A barrel on its end
function barrel(x, y, r) {
	disc(x, y, r, 0.1, { w: 1.4, passes: 2 });
	circle(x, y, r - 3.5, { w: 0.8, o: 0.6, j: 0.4, passes: 1 });
}

// ============================================================================================
// The town

{
	const MAP = { x: 60, y: 280, width: 3460, height: 2040 };
	// The same blocks as in town.ts: [west, north, east, south]
	const BLOCKS = [
		[1090, 420, 1500, 820],
		[1590, 420, 2100, 820],
		[2190, 420, 2600, 820],
		[2190, 900, 2600, 1250],
		[2190, 1340, 2600, 1700],
		[2690, 1090, 3400, 1400],
		[2690, 1490, 3400, 1700],
		[1090, 1790, 1500, 2200],
		[1590, 1790, 2100, 2200],
		[2190, 1790, 2600, 2200],
		[2690, 1790, 3400, 2200]
	];
	begin(MAP, 401);

	// --- The ground: trodden earth and cobbles in the streets, paving in the square
	fill(rectShape(1000, 300, 2500, 2000), PENCIL, 0.05);
	for (let i = 0; i < 3200; i++) {
		const x = between(1004, 3496);
		const y = between(304, 2296);
		if (x < 2100 && y > 900 && y < 1700) continue;
		circle(x, y, between(4, 8), { w: 0.6, o: 0.3, j: 0.5, passes: 1, from: rand() * TAU, sweep: between(2, 4.5) });
	}
	for (let i = 0; i < 60; i++) stain(between(1020, 3480), between(320, 2280), between(18, 44), between(8, 16), 0.07);
	flagstones(1000, 900, 1100, 800);
	pebbles(1000, 900, 1100, 800, 120);
	// The ruts of the coach, from its stop out by the east road to the gate
	for (const dy of [-14, 14]) {
		stroke(
			[
				[1990, 1530 + dy],
				[2100, 1535 + dy],
				[2145 - dy, 1600],
				[2145 - dy, 2296]
			],
			{ w: 2.4, o: 0.3, j: 2, passes: 2, step: 40 }
		);
	}

	// --- The blocks: rows of houses back to back, each its own roof, ridge along the street
	function house(x, y, width, height, far) {
		const tone = between(0.05, 0.16);
		fill(rectShape(x, y, width, height), PAPER);
		fill(rectShape(x, y, width, height), PENCIL, tone);
		// The slope away from the street lies in shadow
		fill(rectShape(x, far < 0 ? y : y + height / 2, width, height / 2), PENCIL, 0.07);
		const row = between(11, 15);
		for (let ty = y + row; ty < y + height - 2; ty += row) {
			line(x + 2, ty, x + width - 2, ty, { w: 0.6, o: 0.32, j: 0.6, passes: 1, over: 0 });
			for (let tx = x + between(4, 20); tx < x + width - 3; tx += between(18, 40)) {
				line(tx, ty - row + 1, tx, ty - 1, { w: 0.5, o: 0.22, j: 0.3, passes: 1, over: 0 });
			}
		}
		line(x, y + height / 2, x + width, y + height / 2, { w: 1.8, o: 0.8, j: 0.6 });
		rect(x, y, width, height, { w: 1.6, o: 0.85, j: 0.6, passes: 2 });
		// A chimney on the far slope, sometimes smoking
		const cx = x + width * between(0.25, 0.75);
		const cy = y + height / 2 + far * between(height * 0.15, height * 0.3);
		slab(cx - 9, cy - 8, 18, 16, 0.2, { w: 1.2 });
		fill(rectShape(cx - 5, cy - 4, 10, 8), PENCIL, 0.55);
		if (rand() < 0.4) for (let k = 0; k < 3; k++) stain(cx + 10 + k * 14, cy - 8 - k * 9, 9 + k * 4, 6 + k * 2, 0.05);
		// A dormer on the street side
		if (width > 90) {
			const dx = x + width * between(0.3, 0.7);
			const dy = y + height / 2 - far * height * 0.28;
			slab(dx - 10, dy - 11, 20, 22, 0.02, { w: 1 });
			line(dx, dy - 11, dx, dy + 11, { w: 0.8, o: 0.6, passes: 1, over: 0 });
		}
	}
	for (const [x1, y1, x2, y2] of BLOCKS) {
		const rows = y2 - y1 >= 300 ? 2 : 1;
		const depth = (y2 - y1) / rows;
		for (let r = 0; r < rows; r++) {
			// The north row fronts north, the south row south; a single row fronts north
			const far = rows === 2 && r === 1 ? -1 : 1;
			let x = x1;
			while (x < x2) {
				let width = between(85, 150);
				if (x2 - (x + width) < 70) width = x2 - x;
				house(x, y1 + r * depth, width, depth, far);
				x += width;
			}
		}
		rect(x1, y1, x2 - x1, y2 - y1, { w: 2.6, o: 0.9, j: 0.8, passes: 2 });
	}

	// --- The town wall, and the gate the coach leaves by
	for (const [x, y, width, height] of [
		[1000, 284, 2516, 16],
		[3500, 284, 16, 2032],
		[1000, 2300, 2516, 16]
	]) {
		fill(rectShape(x, y, width, height), PENCIL, 0.35);
		rect(x, y, width, height, { w: 2, o: 0.9, j: 0.6, passes: 2 });
		const along = width > height;
		for (let t = 12; t < (along ? width : height); t += 26) {
			if (along) line(x + t, y, x + t, y + height, { w: 1, o: 0.6, passes: 1, over: 0 });
			else line(x, y + t, x + width, y + t, { w: 1, o: 0.6, passes: 1, over: 0 });
		}
	}
	slab(2100, 2296, 90, 20, 0.5);
	for (let x = 2108; x < 2190; x += 10) line(x, 2297, x, 2315, { w: 1.6, o: 0.85, passes: 1, over: 0 });
	for (const x of [2092, 2198]) disc(x, 2306, 16, 0.3, { w: 2 });

	// --- The castle: only its outside matters. A curtain wall with a walk along its top, towers, the gatehouse
	// standing out into the square, and inside the roofs of what nobody is asked into
	{
		const X1 = 80;
		const Y1 = 300;
		const X2 = 1000;
		const Y2 = 2300;
		const THICK = 44;
		fill(rectShape(X1, Y1, X2 - X1, Y2 - Y1), PAPER);
		fill(rectShape(X1, Y1, X2 - X1, Y2 - Y1), PENCIL, 0.3);
		// The ward inside the wall
		const ward = [X1 + THICK, Y1 + THICK, X2 - X1 - 2 * THICK, Y2 - Y1 - 2 * THICK];
		fill(rectShape(...ward), PAPER);
		fill(rectShape(...ward), PENCIL, 0.07);
		flagstones(...ward);
		hatch(ward[0], ward[1], ward[2], 26, { angle: 45, gap: 5, o: 0.4 });
		hatch(ward[0], ward[1], 26, ward[3], { angle: 45, gap: 5, o: 0.4 });
		rect(...ward, { w: 2, o: 0.85, j: 0.8, passes: 2 });
		rect(X1, Y1, X2 - X1, Y2 - Y1, { w: 3.4, o: 0.95, j: 0.9, passes: 3 });
		// Battlements: a merlon every few steps, both sides of the walk
		for (let y = Y1 + 14; y < Y2 - 10; y += 30) {
			for (const x of [X1 + 2, X2 - 12]) fill(rectShape(x, y, 10, 14), PENCIL, 0.55);
		}
		for (let x = X1 + 14; x < X2 - 10; x += 30) {
			for (const y of [Y1 + 2, Y2 - 12]) fill(rectShape(x, y, 14, 10), PENCIL, 0.55);
		}
		// The keep, the great hall, the chapel and the stables
		const roofs = [
			[300, 950, 420, 700, 0.3],
			[150, 380, 560, 260, 0.2],
			[720, 420, 190, 330, 0.18],
			[150, 1920, 600, 300, 0.16],
			[760, 1560, 160, 420, 0.14],
			[150, 760, 110, 1000, 0.14]
		];
		for (const [x, y, width, height, tone] of roofs) {
			slab(x, y, width, height, tone, { w: 2.4, passes: 3 });
			const upright = height > width;
			for (let t = 14; t < (upright ? width : height); t += 14) {
				if (upright) line(x + t, y + 2, x + t, y + height - 2, { w: 0.6, o: 0.35, j: 0.7, passes: 1, over: 0 });
				else line(x + 2, y + t, x + width - 2, y + t, { w: 0.6, o: 0.35, j: 0.7, passes: 1, over: 0 });
			}
			if (upright) line(x + width / 2, y, x + width / 2, y + height, { w: 2.2, o: 0.85, j: 0.7 });
			else line(x, y + height / 2, x + width, y + height / 2, { w: 2.2, o: 0.85, j: 0.7 });
		}
		// The keep's turrets and its banner
		for (const [x, y] of [
			[300, 950],
			[720, 950],
			[300, 1650],
			[720, 1650]
		]) {
			disc(x, y, 46, 0.34, { w: 2.6 });
			circle(x, y, 32, { w: 1.2, o: 0.7, j: 0.6, passes: 1 });
			for (let k = 0; k < 10; k++) {
				const a = (k / 10) * TAU;
				fill(rectShape(x + Math.cos(a) * 39 - 4, y + Math.sin(a) * 39 - 4, 8, 8), PENCIL, 0.55);
			}
		}
		line(510, 1300, 510, 1210, { w: 2.4, o: 0.9, passes: 2 });
		stroke(
			[
				[510, 1212],
				[560, 1222],
				[600, 1214],
				[596, 1250],
				[556, 1256],
				[510, 1246]
			],
			{ w: 1.6, o: 0.85, j: 1, closed: true }
		);
		fill(rectShape(512, 1216, 84, 34), PENCIL, 0.6);
		// The well of the ward
		disc(820, 1250, 26, 0.12, { w: 2 });
		fill(circleShape(820, 1250, 15), PENCIL, 0.6);
		// Towers at the corners: round to the west, square where they stand out into the town
		for (const [x, y] of [
			[X1, Y1],
			[X1, Y2],
			[X1, (Y1 + Y2) / 2]
		]) {
			disc(x + 10, y, 70, 0.32, { w: 3 });
			circle(x + 10, y, 50, { w: 1.2, o: 0.7, j: 0.6, passes: 1 });
		}
		for (const y of [300, 2230]) {
			slab(930, y, 140, 70, 0.34, { w: 3, passes: 3 });
			rect(944, y + 12, 112, 46, { w: 1.2, o: 0.7, j: 0.6, passes: 1 });
			for (let x = 934; x < 1066; x += 22) fill(rectShape(x, y + (y < 1000 ? 58 : 2), 12, 10), PENCIL, 0.55);
		}
		// The gatehouse: two turrets, the portcullis down between them, the gate shut behind it
		slab(920, 1180, 150, 240, 0.34, { w: 3, passes: 3 });
		fill(rectShape(1040, 1262, 30, 76), PENCIL, 0.75);
		for (let y = 1266; y < 1338; y += 9) line(1042, y, 1070, y, { w: 1.4, o: 0.9, passes: 1, over: 0 });
		for (let x = 1046; x < 1070; x += 9) line(x, 1262, x, 1338, { w: 1.4, o: 0.9, passes: 1, over: 0 });
		for (const y of [1218, 1382]) {
			disc(1030, y, 34, 0.3, { w: 2.6 });
			circle(1030, y, 22, { w: 1.2, o: 0.7, j: 0.5, passes: 1 });
		}
		line(920, 1300, 1040, 1300, { w: 1.4, o: 0.6, j: 0.8 });
		// The worn way from the gate into the square
		stain(1150, 1300, 80, 50, 0.07);
	}

	// --- The market square
	{
		// The gallows, an object at (1450, 1300), 180 by 130: planks, the beam on its two posts, three nooses, steps
		const x = 1450 - 90;
		const y = 1300 - 65;
		stain(1456, 1308, 110, 82, 0.1);
		slab(x, y, 180, 130, 0.12, { w: 2.4, passes: 3 });
		for (let px = x + 15; px < x + 180; px += 15) line(px, y + 2, px, y + 128, { w: 0.6, o: 0.4, j: 0.6, passes: 1, over: 0 });
		fill(rectShape(x + 30, y + 44, 120, 44), PENCIL, 0.16);
		rect(x + 30, y + 44, 120, 44, { w: 1, o: 0.7, j: 0.4, passes: 1 });
		for (const px of [x + 12, x + 168]) slab(px - 8, y + 20, 16, 16, 0.5, { w: 1.6 });
		line(x + 12, y + 28, x + 168, y + 28, { w: 6, o: 0.85, j: 0.6, passes: 2 });
		for (const px of [x + 50, x + 90, x + 130]) {
			line(px, y + 28, px + jit(2), y + 58, { w: 1.4, o: 0.85, passes: 1 });
			circle(px, y + 66, 8, { w: 1.6, o: 0.9, j: 0.4, passes: 2 });
		}
		for (let k = 0; k < 4; k++) slab(x + 180 + k * 9, y + 40, 9, 50, 0.06 + k * 0.03, { w: 1, passes: 1 });
	}
	{
		// The well, an object at (1750, 1150) with radius 32
		const cx = 1750;
		const cy = 1150;
		stain(cx + 4, cy + 5, 42, 40, 0.08);
		disc(cx, cy, 32, 0.1, { w: 2, passes: 3 });
		fill(circleShape(cx, cy, 20), PENCIL, 0.6);
		circle(cx, cy, 20, { w: 1.5, o: 0.85, j: 0.6 });
		for (let i = 0; i < 12; i++) {
			const a = (i / 12) * TAU + jit(0.08);
			line(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, cx + Math.cos(a) * 32, cy + Math.sin(a) * 32, { w: 0.9, o: 0.7, passes: 1, over: 0 });
		}
		line(cx - 36, cy - 6, cx + 36, cy + 6, { w: 3.2, o: 0.85, j: 0.4 });
	}
	// The market stalls, objects 130 by 60: a striped awning, and what is sold spilling out in front
	function stall(cx, cy, goods) {
		const x = cx - 65;
		const y = cy - 30;
		stain(cx + 4, cy + 6, 74, 38, 0.08);
		slab(x, y, 130, 60, 0.04, { w: 2, passes: 2 });
		for (let sx = x; sx < x + 130; sx += 26) fill(rectShape(sx, y, 13, 60), PENCIL, 0.22);
		line(x, cy, x + 130, cy, { w: 1, o: 0.6, j: 0.5, passes: 1 });
		for (const [px, py] of [
			[x, y],
			[x + 130, y],
			[x, y + 60],
			[x + 130, y + 60]
		]) dot(px, py, 3, 0.9);
		if (goods === 'crates') for (let k = 0; k < 3; k++) crate(x + 20 + k * 44 + jit(6), y + 76 + jit(4), between(8, 11), between(0, 30));
		if (goods === 'baskets') for (let k = 0; k < 4; k++) disc(x + 16 + k * 33 + jit(4), y + 74 + jit(4), between(8, 11), 0.12, { w: 1.2, passes: 1 });
		if (goods === 'bolts') for (let k = 0; k < 5; k++) slab(x + 8 + k * 24, y + 66, 18, 8, 0.4, { w: 1, passes: 1 });
	}
	stall(1300, 1050, 'baskets');
	stall(1560, 1010, 'crates');
	stall(1260, 1560, 'bolts');
	stall(1560, 1590);
	slab(1530, 1578, 60, 24, 0, { w: 1.2 });
	for (const y of [1585, 1590, 1595]) line(1536, y, 1584, y, { w: 0.8, o: 0.7, passes: 1 });

	// --- The coach stop
	{
		// The coach, an object at (1900, 1530), 170 by 76, heading east: the body, the box seat, the wheels, the pole
		const x = 1900 - 85;
		const y = 1530 - 38;
		stain(1906, 1540, 100, 52, 0.12);
		for (const [wx, wy] of [
			[x + 18, y - 7],
			[x + 118, y - 7],
			[x + 18, y + 71],
			[x + 118, y + 71]
		]) slab(wx, wy, 36, 12, 0.6, { w: 1.4 });
		slab(x, y, 170, 76, 0.38, { w: 2.6, passes: 3 });
		slab(x + 10, y + 8, 112, 60, 0.26, { w: 1.4 });
		for (let lx = x + 22; lx < x + 120; lx += 16) line(lx, y + 10, lx, y + 66, { w: 0.8, o: 0.5, passes: 1, over: 0 });
		// Trunks on the roof, the box seat in front
		slab(x + 30, y + 20, 34, 24, 0.12, { w: 1.2 });
		slab(x + 70, y + 30, 30, 26, 0.16, { w: 1.2 });
		slab(x + 130, y + 12, 30, 52, 0.18, { w: 1.6 });
		// The door, on the north side, its step let down
		slab(x + 55, y - 12, 60, 12, 0.1, { w: 1.4 });
		line(x + 170, y + 38, x + 240, y + 38, { w: 3, o: 0.85, j: 0.5 });
		// The horses, an object at (2022, 1530), 66 by 70: two, side by side
		for (const hy of [1512, 1548]) {
			fill(ellipseShape(2020, hy, 30, 12), PAPER);
			fill(ellipseShape(2020, hy, 30, 12), PENCIL, 0.34);
			stroke(
				Array.from({ length: 14 }, (_, k) => [2020 + Math.cos((k / 14) * TAU) * 30, hy + Math.sin((k / 14) * TAU) * 12]),
				{ w: 1.8, o: 0.9, j: 0.6, closed: true }
			);
			fill(ellipseShape(2054, hy, 11, 6), PENCIL, 0.5);
			line(1996, hy, 2040, hy, { w: 1, o: 0.6, passes: 1 });
		}
		// The signpost, an object at (1800, 1440) with radius 8, and its board
		dot(1800, 1440, 6, 0.9);
		slab(1808, 1428, 46, 20, 0.04, { w: 1.4 });
		for (const sy of [1434, 1439, 1444]) line(1813, sy, 1849, sy, { w: 0.8, o: 0.7, passes: 1 });
		// The bench, an object at (1760, 1540), 28 by 100
		slab(1746, 1490, 28, 100, 0.12, { w: 1.6 });
		for (const bx of [1755, 1765]) line(bx, 1492, bx, 1588, { w: 0.7, o: 0.5, passes: 1, over: 0 });
		// The luggage, an object at (1845, 1612), 60 by 40
		slab(1817, 1594, 34, 22, 0.16, { w: 1.4 });
		slab(1846, 1606, 28, 24, 0.24, { w: 1.4 });
		crate(1828, 1624, 8, 12);
	}

	// --- The shops open onto the square: an awning from the house wall out over the counter, crates and barrels
	// closing the ends, and a sign hung out over it
	function shopfront(side, wall, from, to) {
		const sign = side === 'south' ? 1 : -1;
		const place = (along, out, alongSize, outSize) =>
			side === 'west' ? [wall + sign * out - outSize / 2, along - alongSize / 2, outSize, alongSize] : [along - alongSize / 2, wall + sign * out - outSize / 2, alongSize, outSize];
		const middle = (from + to) / 2;
		const length = to - from;
		// The awning: stripes from the wall to past the counter
		const [ax, ay, aw, ah] = place(middle, 45, length + 12, 90);
		fill(rectShape(ax, ay, aw, ah), PENCIL, 0.05);
		for (let t = 0; t < length + 12; t += 24) {
			const [sx, sy, sw, sh] = place(from - 6 + t + 6, 45, 12, 90);
			fill(rectShape(sx, sy, sw, sh), PENCIL, 0.1);
		}
		rect(ax, ay, aw, ah, { w: 1.2, o: 0.6, j: 0.8, passes: 1 });
		const [cx, cy, cw, ch] = place(middle, 73, length, 26);
		slab(cx, cy, cw, ch, 0.16, { w: 2.2, passes: 3 });
		for (let t = 14; t < length; t += between(14, 26)) {
			const [gx, gy] = place(from + t, 73, 0, 0);
			disc(gx + jit(2), gy + jit(5), between(3, 5), 0.2, { w: 0.9, passes: 1 });
		}
		const [e1x, e1y, e1w, e1h] = place(from + 13, 30, 26, 60);
		crate(e1x + e1w / 2, e1y + e1h * 0.28, 11, 4);
		crate(e1x + e1w / 2, e1y + e1h * 0.72, 11, -6);
		const [e2x, e2y, e2w, e2h] = place(to - 13, 30, 26, 60);
		barrel(e2x + e2w / 2, e2y + e2h * 0.28, 12);
		barrel(e2x + e2w / 2, e2y + e2h * 0.72, 12);
		// The sign, hung from the wall beside the awning
		const [hx, hy] = place(to + 26, 14, 0, 0);
		slab(hx - 11, hy - 8, 22, 16, 0.02, { w: 1.2 });
	}
	shopfront('south', 820, 1230, 1370);
	shopfront('south', 820, 1780, 1920);
	shopfront('west', 2190, 1010, 1150);
	shopfront('north', 1790, 1230, 1370);

	// The door of the coach office, in the west front of its block from y 1480 to 1560: a step, and a board over it
	slab(2176, 1476, 14, 88, 0.08, { w: 1.4 });
	stain(2150, 1520, 26, 40, 0.07);
	slab(2192, 1496, 20, 48, 0.02, { w: 1.2 });
	circle(2202, 1512, 5, { w: 1, o: 0.8, j: 0.3, passes: 1 });
	circle(2202, 1528, 5, { w: 1, o: 0.8, j: 0.3, passes: 1 });

	// --- The graveyard: grass, a path up the middle from the gate, rows of headstones, the mausoleum
	{
		const X1 = 2690;
		const Y1 = 420;
		const X2 = 3400;
		const Y2 = 1000;
		fill(rectShape(X1, Y1, X2 - X1, Y2 - Y1), PAPER);
		fill(rectShape(X1, Y1, X2 - X1, Y2 - Y1), PENCIL, 0.03);
		for (let i = 0; i < 420; i++) {
			const x = between(X1 + 8, X2 - 8);
			const y = between(Y1 + 12, Y2 - 6);
			for (let k = -1; k <= 1; k++) line(x + k * 3, y, x + k * 5 + jit(2), y - between(6, 12), { w: 0.8, o: 0.4, passes: 1, over: 0 });
		}
		// The path
		fill(rectShape(3000, 470, 80, 530), PENCIL, 0.07);
		pebbles(3000, 470, 80, 530, 50);
		for (const x of [3000, 3080]) stroke([[x, 1000], [x + jit(3), 740], [x + jit(3), 470]], { w: 1, o: 0.45, j: 2, step: 30 });
		// The fence, a post every few steps, and the gate posts
		rect(X1, Y1, X2 - X1, Y2 - Y1, { w: 1.8, o: 0.85, j: 0.7, passes: 2 });
		for (let x = X1; x <= X2; x += 28) for (const y of [Y1, Y2]) if (y === Y1 || x < 2996 || x > 3084) dot(x, y, 2.4, 0.9);
		for (let y = Y1; y <= Y2; y += 28) for (const x of [X1, X2]) dot(x, y, 2.4, 0.9);
		fill(rectShape(3002, Y2 - 3, 76, 6), PAPER);
		for (const x of [3000, 3080]) slab(x - 8, Y2 - 8, 16, 16, 0.4, { w: 1.6 });
		// The headstones, objects 30 by 14, laid out as in town.ts, each with its grave in front of it
		for (let y = 500; y <= 900; y += 100) {
			for (let x = 2760; x <= 3340; x += 96) {
				if (x > 2960 && x < 3120) continue;
				if (x > 3130 && y < 640) continue;
				fill(ellipseShape(x, y + 34, 15, 24), PENCIL, 0.06);
				hatch(x - 15, y + 10, 30, 48, { shape: ellipseShape(x, y + 34, 15, 24), angle: 90, gap: 5, o: 0.25 });
				slab(x - 15, y - 7, 30, 14, 0.24, { w: 1.6 });
				if (rand() < 0.3) for (let k = 0; k < 4; k++) dot(x + jit(8), y + 18 + jit(4), 1.4, 0.6);
			}
		}
		// The mausoleum, an object at (3270, 520), 170 by 120: a slate roof, a bronze door on the south side
		slab(3185, 460, 170, 120, 0.22, { w: 2.6, passes: 3 });
		for (let y = 474; y < 580; y += 14) line(3187, y, 3353, y, { w: 0.6, o: 0.4, j: 0.6, passes: 1, over: 0 });
		line(3185, 520, 3355, 520, { w: 2, o: 0.85, j: 0.6 });
		slab(3255, 574, 30, 12, 0.5, { w: 1.4 });
		for (const x of [3200, 3340]) disc(x, 590, 7, 0.2, { w: 1.2 });
		// The open grave, an object at (2830, 750), 40 by 80, and the earth thrown up beside it
		fill(rectShape(2810, 710, 40, 80), PENCIL, 0.7);
		rect(2810, 710, 40, 80, { w: 1.8, o: 0.9, j: 0.8, passes: 2 });
		stain(2780, 752, 22, 44, 0.2);
		pebbles(2760, 712, 44, 80, 26);
		line(2858, 716, 2866, 778, { w: 2, o: 0.85, passes: 1 });
		// The yews, objects as in town.ts
		for (const [x, y, r] of [
			[2740, 470, 30],
			[3350, 950, 28],
			[2745, 950, 26],
			[3150, 700, 24]
		]) {
			stain(x + 6, y + 8, r + 8, r + 4, 0.1);
			disc(x, y, r, 0.4, { w: 2, j: 2, passes: 3 });
			for (let k = 0; k < 16; k++) {
				const a = rand() * TAU;
				const d = between(0, r - 6);
				circle(x + Math.cos(a) * d, y + Math.sin(a) * d, between(4, 8), { w: 0.9, o: 0.6, j: 0.8, passes: 1, from: rand() * TAU, sweep: 3.5 });
			}
		}
	}
	// Rubbish in the back streets
	for (const [x, y] of [
		[1545, 600],
		[2645, 1500],
		[2400, 1295],
		[3050, 1445],
		[1545, 2000],
		[2645, 2050],
		[3450, 700],
		[2000, 2250]
	]) {
		crate(x + jit(14), y + jit(10), between(7, 10), between(0, 90));
		straw(x + 10, y + 12, 22, 10, 14);
	}

	save('maps/darkhold/town');
}

// ============================================================================================
// The coach office: one room from (100, 100) to (600, 420)

{
	begin({ x: 90, y: 90, width: 520, height: 340 }, 402, [{ x: 100, y: 100, width: 500, height: 320 }]);
	fill(rectShape(100, 100, 500, 320), PENCIL, 0.05);
	// Floorboards, worn pale from the door to the counter
	for (let y = 100; y < 420; y += 22) {
		line(100, y, 600, y, { w: 0.8, o: 0.45, j: 0.7, passes: 1 });
		for (let x = 100 + between(20, 120); x < 600; x += between(90, 170)) line(x, y, x, y + 22, { w: 0.6, o: 0.35, passes: 1, over: 0 });
	}
	fill(rectShape(100, 222, 285, 76), PAPER, 0.5);
	hatch(100, 100, 500, 10, { angle: 45, gap: 4, o: 0.45 });
	hatch(100, 410, 500, 10, { angle: 45, gap: 4, o: 0.45 });
	hatch(590, 100, 10, 320, { angle: 45, gap: 4, o: 0.45 });
	hatch(100, 100, 10, 120, { angle: 45, gap: 4, o: 0.45 });
	hatch(100, 300, 10, 120, { angle: 45, gap: 4, o: 0.45 });
	// The clerk's side, behind the counter: darker boards, a mat
	fill(rectShape(415, 100, 185, 320), PENCIL, 0.06);
	slab(445, 215, 80, 90, 0.1, { w: 1.2 });
	// The counter, an object at (400, 260), 30 by 320: the brass grille along it, the slot in the middle
	slab(385, 100, 30, 320, 0.24, { w: 2.6, passes: 3 });
	for (let y = 108; y < 416; y += 8) line(392, y, 408, y, { w: 0.9, o: 0.7, passes: 1, over: 0 });
	line(400, 102, 400, 418, { w: 1.2, o: 0.7, j: 0.4, passes: 1 });
	slab(388, 248, 24, 24, 0.04, { w: 1.4 });
	line(394, 260, 406, 260, { w: 2, o: 0.9, passes: 1 });
	// The timetable board, an object at (240, 112), 150 by 18
	slab(165, 103, 150, 18, 0.04, { w: 1.6 });
	for (let x = 172; x < 310; x += 14) line(x, 108, x + 8, 108, { w: 0.9, o: 0.7, passes: 1 });
	for (let x = 172; x < 310; x += 20) line(x, 115, x + 12, 115, { w: 2.4, o: 0.8, passes: 1 });
	// The bench, an object at (220, 392), 150 by 28
	slab(145, 378, 150, 28, 0.14, { w: 1.8 });
	for (const y of [387, 397]) line(147, y, 293, y, { w: 0.7, o: 0.5, passes: 1, over: 0 });
	// The luggage scales, an object at (340, 150) with radius 18
	disc(340, 150, 18, 0.12, { w: 1.8 });
	circle(340, 150, 11, { w: 1, o: 0.7, j: 0.4, passes: 1 });
	line(340, 150, 348, 142, { w: 1.4, o: 0.9, passes: 1 });
	for (const [x, y, r] of [
		[366, 168, 4],
		[372, 158, 3],
		[362, 178, 5]
	]) disc(x, y, r, 0.5, { w: 1, passes: 1 });
	// The strongbox, an object at (560, 380), 50 by 40
	slab(535, 360, 50, 40, 0.34, { w: 2.2, passes: 3 });
	for (const x of [547, 573]) line(x, 361, x, 399, { w: 1.6, o: 0.8, passes: 1, over: 0 });
	disc(560, 380, 5, 0.6, { w: 1.2 });
	// The stove, an object at (555, 145) with radius 22, its pipe to the wall and the wood beside it
	stain(555, 148, 36, 32, 0.1);
	disc(555, 145, 22, 0.5, { w: 2.2 });
	circle(555, 145, 12, { w: 1.2, o: 0.8, j: 0.4, passes: 1 });
	line(555, 123, 555, 101, { w: 5, o: 0.8, passes: 1, over: 0 });
	for (let k = 0; k < 3; k++) slab(505 + k * 4, 118 + k * 9, 30, 7, 0.2, { w: 1, passes: 1 });
	// The clerk's stool and his ledger, kept closed
	disc(480, 300, 10, 0.1, { w: 1.2 });
	slab(425, 180, 22, 30, 0.3, { w: 1.2 });
	// The threshold of the door, in the west wall from y 220 to 300
	fill(rectShape(100, 220, 8, 80), PENCIL, 0.12);

	save('maps/darkhold/coach-office');
}
