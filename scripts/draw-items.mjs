// Draws the pencil sketches of the items, shown in the inventory: node scripts/draw-items.mjs
// One picture per item id, static/items/<id>.svg, in a box of 100 with nothing behind it. They are shown
// 30 to 40 pixels wide, so the lines are heavy and the shapes plain. Only what is magic has any colour: it glows gold
import { INK, PAPER, PENCIL, THIN, beginBare, between, blob, circle, circleShape, curve, disc, dot, ellipseShape, emit, f, fill, hatch, jit, pathShape, rand, raw, save, stroke, turned } from './pencil.mjs';

const BOX = { x: 0, y: 0, width: 100, height: 100 };
// The light of a magic item
const GOLD = '#eda91c';

function item(name, seed, draw) {
	beginBare(BOX, seed);
	draw();
	save(`items/${name}`);
}

// A frame turned around a point of the box: a thing is drawn upright in it, around 0 0, and comes out leaning.
// Turns a list of points, and one point with at()
function frame(degrees = 0, cx = 50, cy = 50) {
	const at = turned(cx, cy, degrees);
	const all = (points) => points.map(([x, y]) => at(x, y));
	all.at = at;
	return all;
}

// A solid shape with crisp corners: paper, a tone of graphite, a tint of gold when it is magic, and its outline.
// Returns the shape, to shade inside it
function solid(points, tone = 0, options = {}) {
	const step = options.step ?? 6;
	const shape = pathShape(points, step);
	fill(shape, PAPER);
	if (tone) fill(shape, PENCIL, tone);
	if (options.tint) fill(shape, GOLD, options.tint);
	stroke(points, { ...INK, w: 2.6, j: 0.45, step, closed: true, ...options });
	return shape;
}

// Hatching inside the outline, e.g. the side of a thing away from the light
function shadow(points, options = {}) {
	hatch(0, 0, 100, 100, { shape: pathShape(points, 6), gap: 3.5, w: 1, o: 0.45, j: 0.5, ...options });
}

function seg(from, to, options = {}) {
	stroke([from, to], { ...THIN, ...options });
}

// A ring seen flat, e.g. a finger ring or the bow of a key: the middle is left open
function band(cx, cy, r, wide, tone = 0) {
	raw(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" stroke="${PAPER}" stroke-width="${wide}"/>`);
	if (tone) raw(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" stroke-width="${wide}" stroke-opacity="${tone}"/>`);
	circle(cx, cy, r + wide / 2, { w: 2.3, o: 0.9, j: 0.4 });
	circle(cx, cy, r - wide / 2, { w: 2, o: 0.9, j: 0.3 });
}

function oval(cx, cy, rx, ry, { tone = 0, w = 2.4, o = 0.9, j = 0.4, passes = 2 } = {}) {
	fill(ellipseShape(cx, cy, rx, ry), PAPER);
	if (tone) fill(ellipseShape(cx, cy, rx, ry), PENCIL, tone);
	for (let pass = 0; pass < passes; pass++) {
		const start = rand() * Math.PI * 2;
		const points = [];
		for (let s = 0; s <= 26; s++) {
			const angle = start + (s / 24) * Math.PI * 2;
			points.push([cx + Math.cos(angle) * (rx + jit(j)), cy + Math.sin(angle) * (ry + jit(j))]);
		}
		emit(points, w, o);
	}
}

// A thick curved thing with an outline, e.g. the handle of a mug: an SVG path
function tube(d, wide, tone = 0) {
	raw(`<path d="${d}" stroke-width="${wide}" stroke-opacity="0.9"/>`);
	raw(`<path d="${d}" stroke="${PAPER}" stroke-width="${wide - 4}"/>`);
	if (tone) raw(`<path d="${d}" stroke-width="${wide - 4}" stroke-opacity="${tone}"/>`);
}

function flame(cx, cy, s) {
	const shape = (k, dy) =>
		[[0, -1], [0.35, -0.4], [0.6, 0.1], [0.45, 0.6], [0, 0.85], [-0.45, 0.6], [-0.6, 0.1], [-0.3, -0.2], [-0.15, -0.6]].map(([x, y]) => [cx + x * s * k, cy + dy + y * s * k]);
	blob(shape(1, 0), 0.05, { w: 2.4 });
	stroke(shape(0.45, s * 0.3), { ...THIN, w: 1.4, closed: true });
}

// Short lines around a point, as of something that gleams
function gleam(x, y, from, to, count = 3, start = -2.4, sweep = 1.2) {
	for (let i = 0; i < count; i++) {
		const angle = start + (i / Math.max(1, count - 1)) * sweep;
		seg([x + Math.cos(angle) * from, y + Math.sin(angle) * from], [x + Math.cos(angle) * to, y + Math.sin(angle) * to], { w: 1.5, j: 0.2 });
	}
}

// --- What shows an item is magic: a halo of golden light behind it, rays breaking from it, and sparks about it

function halo(cx, cy, r) {
	raw(
		`<defs><radialGradient id="halo"><stop offset="0" stop-color="${GOLD}" stop-opacity="0.85"/><stop offset="0.5" stop-color="${GOLD}" stop-opacity="0.38"/><stop offset="1" stop-color="${GOLD}" stop-opacity="0"/></radialGradient></defs>`
	);
	raw(`<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="url(#halo)" stroke="none"/>`);
}

// Golden rays around a point, every other one shorter; all the way around unless a start and a sweep are given
function rays(cx, cy, from, to, count, start = 0, sweep = Math.PI * 2) {
	for (let i = 0; i < count; i++) {
		const angle = start + (i / (sweep < Math.PI * 2 ? count - 1 : count)) * sweep;
		const far = i % 2 ? from + (to - from) * 0.6 : to;
		const a = [cx + Math.cos(angle) * from, cy + Math.sin(angle) * from];
		const b = [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far];
		raw(`<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${GOLD}" stroke-width="${i % 2 ? 2.2 : 2.8}" stroke-opacity="0.9"/>`);
		seg(a, b, { w: 1, o: 0.55, j: 0.3 });
	}
}

function spark(x, y, s) {
	const d = `M${f(x)} ${f(y - s)}Q${f(x)} ${f(y)} ${f(x + s)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y + s)}Q${f(x)} ${f(y)} ${f(x - s)} ${f(y)}Q${f(x)} ${f(y)} ${f(x)} ${f(y - s)}Z`;
	raw(`<path d="${d}" fill="${GOLD}" stroke-width="1.3" stroke-opacity="0.9" transform="rotate(${f(jit(8))} ${f(x)} ${f(y)})"/>`);
}

// --- Blades: the point up in their frame, the hilt down

function hilt(R, guardY, guard, grip, pommel = 5) {
	solid(R([[-3.2, guardY + 4], [3.2, guardY + 4], [3.2, guardY + grip], [-3.2, guardY + grip]]), 0.4, { w: 2 });
	for (let y = guardY + 8; y < guardY + grip - 1; y += 4.5) seg(R.at(-3.2, y + 1.5), R.at(3.2, y - 1.5), { w: 1.2, j: 0.2 });
	solid(R([[-guard, guardY - 1], [guard, guardY - 1], [guard + 1.5, guardY + 5], [-guard - 1.5, guardY + 5]]), 0.25);
	disc(...R.at(0, guardY + grip + pommel - 1), pommel, 0.3, { w: 2.4 });
}

function sword(R, { tip = -60, half = 5.5, guardY = 24, guard = 17, grip = 24, tone = 0.04, fuller = true } = {}) {
	solid(R([[-half, guardY], [-half, tip + 13], [0, tip], [half, tip + 13], [half, guardY]]), tone);
	shadow(R([[0.8, guardY], [0.8, tip + 5], [half, tip + 13], [half, guardY]]));
	if (fuller) seg(R.at(0, guardY - 3), R.at(0, tip + 16), { w: 1.3 });
	hilt(R, guardY, guard, grip);
}

item('longsword', 201, () => sword(frame(45)));

item('shortsword', 202, () => sword(frame(45), { tip: -52, half: 6.5, guardY: 18, guard: 13, grip: 20 }));

// A long thin blade for the point, and a ring to guard the hand
item('rapier', 268, () => {
	const R = frame(45);
	sword(R, { tip: -64, half: 2.4, guardY: 26, guard: 12, grip: 20, fuller: false });
	curve(R([[-12, 28], [-15, 40], [-6, 50], [0, 51]]), { w: 2.4, j: 0.3 });
});

item('dagger', 203, () => sword(frame(45), { tip: -48, half: 7.5, guardY: 8, guard: 13, grip: 24 }));

// Pitted and notched, its point broken off
item('rusty-dagger', 204, () => {
	const R = frame(45);
	const blade = R([[-7, 8], [-7.5, -12], [-4, -15], [-7, -19], [-6, -36], [-1, -45], [4, -41], [6.5, -30], [7, -10], [4.5, -6], [7.5, -2], [7, 8]]);
	solid(blade, 0.16, { step: 5 });
	shadow(blade, { gap: 3, o: 0.35 });
	for (let i = 0; i < 9; i++) {
		const [x, y] = R.at(between(-4.5, 4.5), between(-36, 4));
		if (i % 3 === 0) circle(x, y, between(1.4, 2.4), { w: 1, o: 0.7, j: 0.2, passes: 1 });
		else dot(x, y, between(0.8, 1.5), 0.6);
	}
	hilt(R, 8, 11, 24, 4.5);
});

// Slim and bright, the guard curled at the ends
item('silver-dagger', 205, () => {
	const R = frame(45);
	solid(R([[-5, 8], [-5.5, -34], [0, -50], [5.5, -34], [5, 8]]));
	shadow(R([[1.5, 8], [1.5, -40], [5.5, -34], [5, 8]]), { gap: 4.5, o: 0.3 });
	seg(R.at(0, 4), R.at(0, -38), { w: 1.2 });
	for (const y of [-20, -14]) seg(R.at(-5, y + 3), R.at(-0.5, y - 3), { w: 1.5, j: 0.2 });
	solid(R([[-3, 12], [3, 12], [3, 34], [-3, 34]]), 0.12, { w: 2 });
	for (let y = 16; y < 34; y += 4) seg(R.at(-3, y), R.at(3, y), { w: 1.1, j: 0.2 });
	curve(R([[-15, 3], [-9, 10], [0, 9], [9, 10], [15, 3]]), { w: 3.6, j: 0.3 });
	for (const side of [-1, 1]) disc(...R.at(side * 15, 2), 3, 0, { w: 1.8 });
	disc(...R.at(0, 38), 4.5, 0, { w: 2.2 });
	dot(...R.at(0, 38), 1.5, 0.8);
	gleam(...R.at(-12, -40), 4, 9, 3, -3.4, 1.4);
});

item('scimitar', 206, () => {
	const R = frame(40, 48, 52);
	const blade = R([[-5, 24], [-6, -6], [-3, -32], [6, -52], [18, -62], [14, -42], [9, -18], [7, 24]]);
	blob(blade, 0.05, { w: 2.6, j: 0.5 });
	shadow(R([[2, 24], [3, -18], [9, -44], [18, -62], [14, -42], [9, -18], [7, 24]]));
	curve(R([[-1.5, 20], [-2, -8], [1, -32], [8, -50]]), { ...THIN, w: 1.2 });
	solid(R([[-2.2, 28], [4.2, 28], [4.2, 48], [-2.2, 48]]), 0.4, { w: 2 });
	for (let y = 32; y < 47; y += 4.5) seg(R.at(-2.2, y + 1.5), R.at(4.2, y - 1.5), { w: 1.2, j: 0.2 });
	solid(R([[-12, 23], [14, 23], [14, 28.5], [-12, 28.5]]), 0.3);
	curve(R([[1, 48], [2, 54], [8, 55], [9, 50]]), { w: 3.4, j: 0.3 });
});

// --- Dawnbringer, the knight's blade that shines: a halo of light behind it, rays breaking from the blade,
// runes down its length, a sun on the guard and sparks about it

item('dawnbringer', 207, () => {
	const R = frame(45, 51, 49);
	const [gx, gy] = R.at(0, -14);
	halo(50, 50, 50);
	for (let i = 0; i < 16; i++) {
		const angle = (i / 16) * Math.PI * 2 + 0.2;
		const from = [gx + Math.cos(angle) * 13, gy + Math.sin(angle) * 13];
		const far = i % 2 ? 25 : 35;
		const to = [gx + Math.cos(angle) * far, gy + Math.sin(angle) * far];
		raw(`<line x1="${f(from[0])}" y1="${f(from[1])}" x2="${f(to[0])}" y2="${f(to[1])}" stroke="${GOLD}" stroke-width="${i % 2 ? 2.4 : 3.2}" stroke-opacity="0.9"/>`);
		seg(from, to, { w: 1, o: 0.55, j: 0.4 });
	}

	const blade = R([[-6.5, 22], [-6.5, -46], [0, -60], [6.5, -46], [6.5, 22]]);
	const shape = pathShape(blade, 6);
	fill(shape, PAPER);
	fill(shape, GOLD, 0.3);
	stroke(blade, { ...INK, w: 2.8, j: 0.4, step: 6, closed: true });
	shadow(R([[3.4, 22], [3.4, -52], [6.5, -46], [6.5, 22]]), { gap: 3, o: 0.4 });
	// The runes, cut down the middle of the blade
	const runes = [
		[[[-2.4, -3], [2.4, 0], [-2.4, 3]]],
		[[[0, -3.2], [0, 3.2]], [[-2.4, -1], [2.4, 1]]],
		[[[-2.4, 3], [0, -3.2], [2.4, 3]]],
		[[[-2.2, -3], [-2.2, 3]], [[-2.2, -3], [2.4, 0]], [[2.4, 0], [-2.2, 1]]],
		[[[-2.4, -3], [2.4, 3]], [[2.4, -3], [-2.4, 3]]],
		[[[0, -3.2], [0, 3.2]], [[0, -3.2], [2.6, -0.5]], [[0, 0], [2.6, 2.7]]]
	];
	runes.forEach((rune, i) => {
		for (const mark of rune) stroke(R(mark.map(([x, y]) => [x - 0.6, y - 40 + i * 10.5])), { w: 1.5, o: 0.95, j: 0.1, passes: 1, step: 40 });
	});

	solid(R([[-3.2, 27], [3.2, 27], [3.2, 46], [-3.2, 46]]), 0.45, { w: 2 });
	for (let y = 31; y < 45; y += 4.5) seg(R.at(-3.2, y + 1.5), R.at(3.2, y - 1.5), { w: 1.2, j: 0.2 });
	// The guard sweeps up to the blade, a sun at its heart
	solid(R([[-21, 16], [-13, 21], [13, 21], [21, 16], [20, 24], [12, 28], [-12, 28], [-20, 24]]), 0.2);
	const [sx, sy] = R.at(0, 24.5);
	for (let i = 0; i < 8; i++) {
		const angle = (i / 8) * Math.PI * 2;
		seg([sx + Math.cos(angle) * 5.5, sy + Math.sin(angle) * 5.5], [sx + Math.cos(angle) * 8.5, sy + Math.sin(angle) * 8.5], { w: 1.4, o: 0.9, j: 0.1 });
	}
	raw(`<circle cx="${f(sx)}" cy="${f(sy)}" r="4.6" fill="${GOLD}" stroke-width="1.8" stroke-opacity="0.9"/>`);
	const [px, py] = R.at(0, 50.5);
	raw(`<circle cx="${f(px)}" cy="${f(py)}" r="5.2" fill="${GOLD}" stroke-width="2.4" stroke-opacity="0.9"/>`);
	dot(px, py, 1.5, 0.85);

	spark(29, 24, 8);
	spark(85, 52, 6);
	spark(60, 10, 4.5);
	spark(70, 76, 4.5);
	spark(41, 48, 3.2);
});

// --- Hafted weapons

function haft(R, top, bottom, half = 2.8) {
	solid(R([[-half, top], [half, top], [half, bottom], [-half, bottom]]), 0.35, { w: 2 });
	for (let y = bottom - 20; y < bottom - 3; y += 4.5) seg(R.at(-half, y + 1.5), R.at(half, y - 1.5), { w: 1.2, j: 0.2 });
}

item('battleaxe', 211, () => {
	const R = frame(25, 43, 50);
	haft(R, -48, 50);
	const head = R([[2.8, -40], [16, -47], [30, -46], [37, -26], [30, -4], [16, -6], [2.8, -14]]);
	blob(head, 0.08, { w: 2.8, j: 0.5 });
	shadow(R([[18, -46], [30, -46], [37, -26], [30, -4], [18, -6], [23, -26]]), { gap: 3 });
	curve(R([[24, -44], [30, -26], [24, -7]]), { ...THIN, w: 1.3 });
	solid(R([[-2.8, -37], [-16, -27], [-2.8, -18]]), 0.3, { w: 2.2 });
	solid(R([[-4.5, -42], [4.5, -42], [4.5, -37], [-4.5, -37]]), 0.4, { w: 1.8 });
	solid(R([[-4.5, -17], [4.5, -17], [4.5, -12], [-4.5, -12]]), 0.4, { w: 1.8 });
});

item('warhammer', 212, () => {
	const R = frame(30, 45, 54);
	haft(R, -30, 46);
	const head = R([[-20, -46], [14, -46], [14, -28], [-20, -28]]);
	solid(head, 0.18);
	shadow(R([[-20, -36], [14, -36], [14, -28], [-20, -28]]), { gap: 3 });
	seg(R.at(-14, -46), R.at(-14, -28), { w: 1.6 });
	seg(R.at(8, -46), R.at(8, -28), { w: 1.6 });
	solid(R([[14, -44], [32, -37], [14, -30]]), 0.3, { w: 2.2 });
	solid(R([[-5, -28], [5, -28], [5, -22], [-5, -22]]), 0.4, { w: 1.8 });
	for (const y of [-42, -32]) dot(...R.at(-17, y), 1.1, 0.85);
});

// A length of wood, thick at one end
function club(R, points, tone) {
	const shape = blob(R(points), tone, { j: 0.7 });
	hatch(0, 0, 100, 100, { shape, gap: 4, w: 1, o: 0.35, angle: 20 });
}

item('club', 213, () => {
	const R = frame(40);
	club(R, [[-4, 54], [-7, 10], [-11, -30], [-9, -50], [0, -56], [9, -50], [11, -30], [7, 10], [4, 54]], 0.14);
	curve(R([[-4, -44], [-5, -20], [-2, 6]]), { ...THIN, w: 1.2 });
	curve(R([[4, -36], [3, -10], [2, 20]]), { ...THIN, w: 1.2 });
	circle(...R.at(1, -34), 2.6, { w: 1.2, o: 0.75, j: 0.3 });
	for (const y of [36, 41, 46]) seg(R.at(-5, y + 1), R.at(5, y - 1), { w: 1.6, j: 0.2 });
});

// Half a tree, studded with iron and bound with a strap
item('ogre-club', 214, () => {
	const R = frame(35);
	for (const [x, y, dx] of [[-16, -36, -8], [16, -40, 8], [-14, -14, -7], [15, -18, 7]]) {
		solid(R([[x, y - 4], [x + dx, y], [x, y + 4]]), 0.5, { w: 2 });
	}
	club(R, [[-5, 52], [-10, 10], [-17, -26], [-15, -48], [0, -56], [15, -48], [17, -26], [10, 10], [5, 52]], 0.2);
	for (const [x, y] of [[-6, -44], [7, -38], [-8, -26], [4, -22], [9, -8], [-3, -8]]) disc(...R.at(x, y), 3, 0.55, { w: 1.6 });
	solid(R([[-12.5, 2], [12.5, 2], [11, 9], [-11, 9]]), 0.45, { w: 2 });
	for (const y of [34, 39, 44]) seg(R.at(-6, y + 1), R.at(6, y - 1), { w: 1.6, j: 0.2 });
});

// A thighbone
item('femur-club', 215, () => {
	const R = frame(40);
	blob(R([[-4.5, -42], [4.5, -42], [3.2, 0], [4.5, 42], [-4.5, 42], [-3.2, 0]]), 0, { w: 2.6, j: 0.5 });
	for (const end of [-1, 1]) {
		for (const side of [-1, 1]) disc(...R.at(side * 5.5, end * 46), end < 0 ? 7.5 : 6.5, 0, { w: 2.6 });
		// Rub out the lines between the knobs and the shaft
		fill(circleShape(...R.at(0, end * 41), 3.4), PAPER);
	}
	shadow(R([[0.5, -40], [4, -40], [3, 0], [4, 40], [0.5, 40]]), { gap: 4, o: 0.35 });
	curve(R([[-1.5, -14], [-0.5, -4], [-1.5, 8]]), { ...THIN, w: 1.1 });
});

item('pike', 216, () => {
	const R = frame(45);
	solid(R([[-2.2, -46], [2.2, -46], [2.2, 63], [-2.2, 63]]), 0.4, { w: 2 });
	solid(R([[0, -66], [5.5, -55], [3.5, -45], [-3.5, -45], [-5.5, -55]]), 0.08, { w: 2.4 });
	seg(R.at(0, -62), R.at(0, -47), { w: 1.1, j: 0.2 });
	solid(R([[-4, -45], [4, -45], [4, -40], [-4, -40]]), 0.5, { w: 1.8 });
	// A rag tied under the head
	curve(R([[2.2, -38], [12, -34], [9, -24], [15, -18]]), { w: 2.4, j: 0.4 });
	curve(R([[2.2, -36], [8, -30], [5, -22]]), { ...THIN, w: 1.6 });
});

item('shortbow', 217, () => {
	const R = frame(15, 47, 50);
	seg(R.at(-11, -42), R.at(-11, 42), { w: 1.3, j: 0.2, step: 40 });
	curve(R([[-12, -43], [-4, -41], [12, -26], [17, 0], [12, 26], [-4, 41], [-12, 43]]), { w: 4.8, j: 0.4 });
	solid(R([[12.5, -9], [21, -9], [21, 9], [12.5, 9]]), 0.5, { w: 2 });
	for (const y of [-5, 0, 5]) seg(R.at(12.5, y), R.at(21, y), { w: 1.1, j: 0.2 });
	for (const end of [-1, 1]) dot(...R.at(-12, end * 43), 2, 0.9);
});

// Taller and slimmer than the shortbow, its tips curved back
item('longbow', 267, () => {
	const R = frame(15, 50, 50);
	seg(R.at(-9, -44), R.at(-9, 44), { w: 1.2, j: 0.2, step: 40 });
	curve(R([[-13, -46], [-8, -44], [5, -28], [11, 0], [5, 28], [-8, 44], [-13, 46]]), { w: 4, j: 0.4 });
	solid(R([[7.5, -8], [14.5, -8], [14.5, 8], [7.5, 8]]), 0.5, { w: 2 });
	for (const y of [-4, 0, 4]) seg(R.at(7.5, y), R.at(14.5, y), { w: 1.1, j: 0.2 });
	for (const end of [-1, 1]) dot(...R.at(-9.5, end * 44), 1.8, 0.9);
});

function arrow(R) {
	seg(R.at(0, -46), R.at(0, 52), { w: 2.6, o: 0.9, j: 0.3, passes: 2, step: 40 });
	solid(R([[0, -60], [6.5, -44], [0, -48], [-6.5, -44]]), 0.5, { w: 2 });
	for (const side of [-1, 1]) {
		solid(R([[0, 30], [side * 8, 37], [side * 8, 54], [0, 47]]), 0.08, { w: 1.8 });
		for (const y of [36, 41, 46]) seg(R.at(0, y), R.at(side * 8, y + 6), { w: 1, j: 0.2 });
	}
}

item('arrow', 218, () => {
	arrow(frame(-45));
	arrow(frame(45));
});

// --- Armor

item('shield', 221, () => {
	const R = frame();
	const outline = [[-34, -40], [-14, -36], [0, -42], [14, -36], [34, -40], [35, -4], [26, 24], [0, 46], [-26, 24], [-35, -4]];
	blob(R(outline), 0.08);
	shadow(R([[4, -40], [14, -36], [34, -40], [35, -4], [26, 24], [4, 44]]), { gap: 4, o: 0.35 });
	stroke(R(outline.map(([x, y]) => [x * 0.8, y * 0.8 + 1])), { ...THIN, closed: true });
	seg(R.at(0, -33), R.at(0, 37), { w: 2.2, o: 0.85 });
	seg(R.at(-28, -6), R.at(28, -6), { w: 2.2, o: 0.85 });
	disc(...R.at(0, -6), 8.5, 0.3);
	dot(...R.at(0, -6), 2, 0.85);
	for (const [x, y] of [[-24, -30], [24, -30], [-22, 14], [22, 14]]) dot(...R.at(x, y), 1.5, 0.85);
});

item('chain-mail', 222, () => {
	const R = frame();
	const shirt = R([[-16, -42], [-6, -37], [6, -37], [16, -42], [44, -28], [38, -4], [25, -12], [27, 42], [-27, 42], [-25, -12], [-38, -4], [-44, -28]]);
	const shape = solid(shirt, 0.1);
	hatch(0, 0, 100, 100, { shape, gap: 4.5, w: 1.1, o: 0.5 });
	hatch(0, 0, 100, 100, { shape, gap: 4.5, w: 1.1, o: 0.5, angle: -45 });
	curve(R([[-16, -42], [-8, -30], [0, -27], [8, -30], [16, -42]]), { w: 2.8, j: 0.4 });
	const hem = [];
	for (let x = -27; x <= 27; x += 4.5) hem.push([x, hem.length % 2 ? 47 : 42]);
	stroke(R(hem), { w: 2, o: 0.9, j: 0.3, passes: 1, step: 40 });
	seg(R.at(-27, 20), R.at(27, 20), { w: 3.4, o: 0.9, j: 0.4, passes: 2 });
});

item('plate-armor', 223, () => {
	const R = frame();
	const torso = R([[-20, -36], [-8, -40], [0, -33], [8, -40], [20, -36], [28, -12], [22, 16], [27, 44], [-27, 44], [-22, 16], [-28, -12]]);
	blob(torso, 0.05);
	shadow(R([[5, -36], [20, -36], [28, -12], [22, 16], [27, 44], [5, 44]]), { gap: 4, o: 0.35 });
	seg(R.at(0, -32), R.at(0, 16), { w: 2.2, o: 0.85 });
	curve(R([[-22, -12], [-12, -4], [0, -8], [12, -4], [22, -12]]), { ...THIN, w: 1.6 });
	for (const y of [18, 27, 36]) curve(R([[-23 - (y - 18) * 0.2, y], [0, y + 4], [23 + (y - 18) * 0.2, y]]), { w: 2.2, j: 0.4 });
	for (const side of [-1, 1]) {
		disc(...R.at(side * 30, -27), 13, 0.12);
		circle(...R.at(side * 30, -27), 8, { w: 1.4, o: 0.7, j: 0.4, passes: 1 });
		dot(...R.at(side * 30, -27), 1.6, 0.85);
		for (const y of [22, 31, 40]) dot(...R.at(side * 17, y), 1.2, 0.85);
	}
});

// A laced jerkin
item('leather-armor', 224, () => {
	const R = frame();
	const jerkin = R([[-24, -40], [-10, -44], [0, -30], [10, -44], [24, -40], [31, -18], [24, -10], [27, 44], [-27, 44], [-24, -10], [-31, -18]]);
	const shape = blob(jerkin, 0.2);
	hatch(54, 0, 46, 100, { shape, gap: 3.5, w: 1.1, o: 0.4 });
	seg(R.at(0, -30), R.at(0, 14), { w: 1.6, o: 0.8 });
	for (let y = -24; y < 12; y += 9) {
		seg(R.at(-5, y), R.at(5, y + 6), { w: 1.6, j: 0.2 });
		seg(R.at(5, y), R.at(-5, y + 6), { w: 1.6, j: 0.2 });
	}
	solid(R([[-26.5, 16], [26.5, 16], [27, 24], [-27, 24]]), 0.5, { w: 2 });
	solid(R([[-5, 14.5], [5, 14.5], [5, 25.5], [-5, 25.5]]), 0, { w: 2 });
	for (const side of [-1, 1]) for (const y of [-34, -22]) dot(...R.at(side * 20, y), 1.3, 0.85);
});

// A beast's pelt, crudely stitched
item('hide-armor', 225, () => {
	const R = frame();
	const hem = [];
	for (let x = 30; x >= -30; x -= 7.5) hem.push([x, hem.length % 2 ? 36 : 45]);
	const pelt = R([[-30, -38], [-12, -43], [0, -31], [12, -43], [30, -38], [38, -22], [33, -8], [27, -12], ...hem, [-27, -12], [-33, -8], [-38, -22]]);
	const shape = solid(pelt, 0.28, { j: 0.8 });
	hatch(54, 0, 46, 100, { shape, gap: 3.5, w: 1.1, o: 0.4 });
	for (let i = 0; i < 34; i++) {
		const [x, y] = [between(-22, 22), between(-30, 30)];
		seg(R.at(x, y), R.at(x + jit(1.5), y + between(4, 7)), { w: 1.3, j: 0.3 });
	}
	// The seam down the front
	for (let y = -24; y < 30; y += 9) {
		seg(R.at(-4, y), R.at(4, y + 5), { w: 2, o: 0.9, j: 0.2 });
		seg(R.at(4, y), R.at(-4, y + 5), { w: 2, o: 0.9, j: 0.2 });
	}
});

// --- Worn at the neck and on the fingers

function chain(to) {
	for (const side of [-1, 1]) {
		const links = [[50 + side * 27, 4], [50 + side * 30, 22], [50 + side * 20, 40], [50, to]];
		curve(links, { w: 2.2, j: 0.4, passes: 1 });
		curve(links.map(([x, y]) => [x + side * 2.4, y + 1.5]), { ...THIN, w: 1.3 });
	}
}

// Magic: the heart at its middle glows
item('amulet-of-health', 231, () => {
	halo(50, 67, 33);
	chain(48);
	rays(50, 71, 23, 30, 14, 0.22);
	band(50, 47, 4, 2.5);
	disc(50, 71, 20, 0.08);
	circle(50, 71, 15.5, { w: 1.3, o: 0.7, j: 0.4, passes: 1 });
	hatch(52, 50, 20, 42, { shape: circleShape(50, 71, 19), gap: 3.5, w: 1, o: 0.3 });
	solid([[50, 66], [54, 61.5], [59.5, 63], [60, 70], [50, 81], [40, 70], [40.5, 63], [46, 61.5]], 0, { w: 1.8, step: 4, j: 0.3, tint: 0.95 });
	spark(17, 58, 6);
	spark(85, 60, 5);
	spark(80, 93, 3.6);
});

item('holy-symbol', 232, () => {
	chain(46);
	band(50, 45, 4, 2.5);
	for (let i = 0; i < 12; i++) {
		const angle = (i / 12) * Math.PI * 2;
		const far = i % 2 ? 21 : 26;
		const wide = 0.2;
		solid(
			[
				[50 + Math.cos(angle - wide) * 12, 70 + Math.sin(angle - wide) * 12],
				[50 + Math.cos(angle) * far, 70 + Math.sin(angle) * far],
				[50 + Math.cos(angle + wide) * 12, 70 + Math.sin(angle + wide) * 12]
			],
			0.12,
			{ w: 1.8, step: 40, j: 0.3 }
		);
	}
	disc(50, 70, 12.5, 0.05);
	circle(50, 70, 8, { w: 1.4, o: 0.75, j: 0.3, passes: 1 });
	dot(50, 70, 2.2, 0.85);
});

function fingerRing(tone = 0.08) {
	band(50, 61, 25, 8, tone);
	raw(`<path d="M68 43A25 25 0 0 1 75 60" stroke="${PAPER}" stroke-width="2.4" stroke-opacity="0.9"/>`);
}

item('silver-ring', 233, () => {
	fingerRing(0.04);
	for (const angle of [0.5, 1.1, 1.7, 2.3, 2.9]) {
		seg([50 + Math.cos(angle) * 22, 61 + Math.sin(angle) * 22], [50 + Math.cos(angle + 0.12) * 28, 61 + Math.sin(angle + 0.12) * 28], { w: 1.2, j: 0.2 });
	}
	gleam(26, 34, 3, 9);
});

// Magic: a little shield for a bezel, glowing
item('ring-of-protection', 234, () => {
	halo(50, 41, 41);
	fingerRing(0.1);
	rays(50, 31, 18, 28, 9, -Math.PI * 1.12, Math.PI * 1.24);
	solid([[38, 20], [50, 17], [62, 20], [62, 34], [50, 47], [38, 34]], 0, { w: 2.4, tint: 0.5 });
	seg([50, 21], [50, 42], { w: 1.6, o: 0.85, j: 0.2 });
	seg([41, 29], [59, 29], { w: 1.6, o: 0.85, j: 0.2 });
	spark(15, 40, 6);
	spark(86, 46, 5);
	spark(82, 90, 3.6);
});

// Magic: a glowing cut stone held in claws, signs scratched around the band
item('ring-of-warding', 235, () => {
	halo(50, 41, 41);
	fingerRing(0.1);
	rays(50, 31, 18, 28, 9, -Math.PI * 1.12, Math.PI * 1.24);
	const stone = [[39, 26], [50, 16], [61, 26], [61, 37], [50, 46], [39, 37]];
	solid(stone, 0, { w: 2.4, tint: 0.6 });
	shadow([[50, 16], [61, 26], [61, 37], [50, 46]], { gap: 3 });
	stroke([[44, 28], [50, 23], [56, 28], [56, 35], [50, 39], [44, 35]], { ...THIN, w: 1.2, closed: true, j: 0.2 });
	for (const x of [38, 62]) seg([x, 44], [x + (50 - x) * 0.3, 34], { w: 2.4, o: 0.9, j: 0.2 });
	for (const angle of [0.3, 0.8, 1.3, 1.84, 2.34, 2.84]) {
		const [x, y] = [50 + Math.cos(angle) * 25, 61 + Math.sin(angle) * 25];
		seg([x - 2, y - 2], [x + 2, y + 2], { w: 1.2, j: 0.1 });
		seg([x + 2, y - 2], [x - 1, y + 1], { w: 1.2, j: 0.1 });
	}
	spark(14, 42, 6);
	spark(87, 44, 5);
	spark(18, 90, 3.6);
});

// --- Flasks, food and drink

// A round flask, half full
item('healing-potion', 241, () => {
	solid([[44, 22], [56, 22], [56, 44], [44, 44]], 0, { w: 2.4 });
	disc(50, 64, 26, 0);
	hatch(22, 59, 56, 34, { shape: circleShape(50, 64, 24.5), gap: 3, w: 1.1, o: 0.5 });
	hatch(22, 59, 56, 34, { shape: circleShape(50, 64, 24.5), gap: 5, w: 1, o: 0.3, angle: -45 });
	curve([[26, 59], [38, 56], [50, 59], [62, 62], [74, 59]], { w: 2, j: 0.3 });
	solid([[40, 18], [60, 18], [60, 24], [40, 24]], 0.1, { w: 2.2 });
	solid([[45, 7], [55, 7], [56.5, 18], [43.5, 18]], 0.45, { w: 2.2 });
	circle(50, 64, 20, { w: 1.6, o: 0.7, j: 0.3, passes: 1, from: 3.4, sweep: 0.9 });
	for (const [x, y, r] of [[43, 72, 2.6], [56, 78, 1.9], [59, 68, 1.5]]) {
		fill(circleShape(x, y, r), PAPER);
		circle(x, y, r, { w: 1.1, o: 0.8, j: 0.2, passes: 1 });
	}
});

// A tall vial, the sign of the Dawn cut in the glass
item('holy-water', 242, () => {
	const R = frame();
	blob(R([[-6, -36], [6, -36], [7, -18], [22, 6], [24, 28], [15, 44], [-15, 44], [-24, 28], [-22, 6], [-7, -18]]), 0);
	hatch(20, 76, 60, 20, { shape: pathShape(R([[-24, 28], [24, 28], [15, 44], [-15, 44]])), gap: 3, w: 1.1, o: 0.45 });
	curve([[27, 77], [40, 75], [50, 78], [60, 80], [73, 77]], { w: 1.8, j: 0.3 });
	solid([[41, 10], [59, 10], [59, 16], [41, 16]], 0.1, { w: 2.2 });
	disc(50, 4.5, 5.5, 0.25, { w: 2.2 });
	seg([50, 42], [50, 70], { w: 2.6, o: 0.9, j: 0.3 });
	seg([40, 52], [60, 52], { w: 2.6, o: 0.9, j: 0.3 });
	for (const [dx, dy] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) seg([50 + dx * 0.5, 52 + dy * 0.5], [50 + dx, 52 + dy], { w: 1.3, j: 0.2 });
});

// A tankard with a head of foam
item('ale', 243, () => {
	tube('M64 46Q89 44 88 62Q87 81 63 79', 8, 0.12);
	const mug = [[25, 34], [67, 34], [65, 91], [27, 91]];
	solid(mug, 0.16);
	shadow([[52, 34], [67, 34], [65, 91], [52, 91]], { gap: 3.5 });
	for (const x of [36, 46, 56]) seg([x, 36], [x, 90], { w: 1.2 });
	for (const y of [44, 76]) solid([[25.4, y], [66.6, y], [66.4, y + 6], [25.6, y + 6]], 0.5, { w: 1.8 });
	for (const [x, y, r] of [[30, 31, 8], [64, 31, 7], [41, 26, 9.5], [55, 27, 9], [28, 42, 4.5]]) disc(x, y, r, 0, { w: 2.2 });
	for (const [x, y, r] of [[41, 31, 9], [55, 32, 8], [29, 37, 4]]) fill(circleShape(x, y, r), PAPER);
});

// A bundle in cloth, tied with string
item('rations', 244, () => {
	const parcel = [[15, 35], [50, 28], [85, 35], [89, 70], [50, 79], [12, 72]];
	const shape = blob(parcel, 0.12);
	hatch(50, 50, 42, 32, { shape, gap: 3.5, w: 1.1, o: 0.4 });
	curve([[49, 29], [52, 52], [49, 78]], { w: 2.4, j: 0.4 });
	curve([[13, 54], [50, 56], [89, 52]], { w: 2.4, j: 0.4 });
	// The bow of the string, standing over the knot
	for (const side of [-1, 1]) {
		blob([[51, 54], [51 + side * 8, 40], [51 + side * 20, 38], [51 + side * 17, 50]], 0, { w: 2.2, j: 0.4 });
		curve([[51, 55], [51 + side * 8, 64], [51 + side * 6, 71]], { w: 2, j: 0.4, passes: 1 });
	}
	disc(51, 54.5, 3.4, 0.5, { w: 1.8 });
	curve([[20, 38], [30, 42], [36, 36]], { ...THIN, w: 1.2 });
	curve([[66, 34], [72, 42], [82, 39]], { ...THIN, w: 1.2 });
});

// A whole smoked ham, scored, on the bone
item('ham', 245, () => {
	tube('M64 40L86 18', 9);
	for (const [x, y] of [[84, 13], [91, 20]]) disc(x, y, 5.5, 0, { w: 2.2 });
	fill(circleShape(86, 18, 3.4), PAPER);
	const shape = blob([[18, 58], [24, 38], [42, 27], [61, 30], [72, 44], [71, 64], [57, 81], [36, 84], [20, 74]], 0.2);
	hatch(14, 24, 62, 62, { shape, gap: 9, w: 1.3, o: 0.55, angle: 30 });
	hatch(14, 24, 62, 62, { shape, gap: 9, w: 1.3, o: 0.55, angle: -50 });
	hatch(44, 54, 30, 32, { shape, gap: 3, w: 1, o: 0.35 });
	curve([[60, 34], [67, 44], [66, 52]], { ...THIN, w: 1.6 });
});

// A loaf going green, and the smell of it
item('mouldy-bread', 246, () => {
	const shape = blob([[11, 70], [13, 50], [28, 37], [50, 33], [72, 37], [87, 50], [89, 70], [50, 74]], 0.14);
	hatch(50, 40, 40, 34, { shape, gap: 3.5, w: 1.1, o: 0.35 });
	for (const x of [30, 46, 62]) curve([[x, 42], [x + 6, 48], [x + 8, 56]], { w: 2.2, j: 0.4 });
	for (const [cx, cy] of [[26, 60], [56, 64], [76, 54]]) {
		circle(cx, cy, 5.5, { w: 1.2, o: 0.75, j: 1.2 });
		for (let i = 0; i < 12; i++) dot(cx + jit(7), cy + jit(5), between(0.7, 1.3), 0.75);
	}
	for (const x of [32, 50, 68]) curve([[x, 27], [x - 4, 21], [x + 4, 14], [x, 7]], { ...THIN, w: 1.5 });
});

// --- Light, rope and tools

item('torch', 251, () => {
	const R = frame(28, 42, 58);
	solid(R([[-3, 42], [-4.5, -8], [4.5, -8], [3, 42]]), 0.3, { w: 2.2 });
	flame(61, 17, 15);
	blob(R([[-8, -6], [-9.5, -24], [0, -29], [9.5, -24], [8, -6]]), 0.5, { w: 2.6, j: 0.5 });
	for (const y of [-22, -16, -10]) seg(R.at(-9, y + 2), R.at(9, y - 2), { w: 1.3, j: 0.3 });
	for (const [x, y] of [[44, 10], [78, 14], [74, 3]]) dot(x, y, 1.1, 0.7);
});

item('candle', 252, () => {
	oval(50, 87, 27, 7, { tone: 0.06, w: 2.2 });
	solid([[36, 50], [64, 50], [64, 85], [36, 85]], 0, { w: 2.4 });
	shadow([[54, 50], [64, 50], [64, 85], [54, 85]], { gap: 3.5, o: 0.35 });
	oval(50, 50, 14, 4.5, { w: 2 });
	for (const [x, long] of [[39, 16], [47, 9], [60, 20]]) {
		blob([[x - 3, 50], [x - 3, 50 + long], [x, 54 + long], [x + 3, 50 + long], [x + 3, 50]], 0, { w: 1.8, j: 0.3 });
		fill(circleShape(x, 50.5, 2.4), PAPER);
	}
	seg([50, 50], [50.5, 41], { w: 2.2, o: 0.9, j: 0.2 });
	flame(50, 27, 14);
});

// A coil, tied, one end loose
item('rope', 253, () => {
	tube('M72 72Q84 80 80 96', 8, 0.1);
	const twist = (r, count) => {
		for (let i = 0; i < count; i++) {
			const angle = (i / count) * Math.PI * 2;
			seg([50 + Math.cos(angle) * (r - 3.2), 52 + Math.sin(angle) * (r - 3.2)], [50 + Math.cos(angle + 6 / r) * (r + 3.2), 52 + Math.sin(angle + 6 / r) * (r + 3.2)], { w: 1.2, j: 0.2 });
		}
	};
	for (const [r, count] of [[34, 30], [25, 22], [16, 14]]) {
		band(50, 52, r, 8, 0.1);
		twist(r, count);
	}
	for (const [x, y] of [[75, 80], [80, 86], [81, 92]]) seg([x - 4, y + 1], [x + 4, y - 2], { w: 1.2, j: 0.2 });
	solid([[44, 10], [56, 10], [56, 44], [44, 44]], 0.45, { w: 2.2 });
	for (const y of [18, 26, 34]) seg([44, y + 1], [56, y - 1], { w: 1.2, j: 0.2 });
});

// Lockpicks on a ring: a hook, a rake and a probe
item('thieves-tools', 254, () => {
	const tips = [
		(R) => curve(R([[0, 50], [0, 60], [6, 64], [8, 58]]), { w: 2.4, j: 0.2 }),
		(R) => stroke(R([[0, 50], [0, 54], [4, 57], [-4, 61], [4, 65], [0, 68]]), { w: 2.2, o: 0.9, j: 0.2, passes: 1, step: 40 }),
		(R) => {
			seg(R.at(0, 50), R.at(0, 66), { w: 2.2, o: 0.9, j: 0.2 });
			seg(R.at(-3.5, 66), R.at(3.5, 66), { w: 2.2, o: 0.9, j: 0.2 });
		}
	];
	[-24, 0, 24].forEach((degrees, i) => {
		const R = frame(degrees, 50, 22);
		solid(R([[-1.6, 20], [1.6, 20], [1.4, 51], [-1.4, 51]]), 0.15, { w: 1.8 });
		tips[i](R);
		solid(R([[-4, 2], [4, 2], [4, 24], [-4, 24]]), 0.45, { w: 2 });
		dot(...R.at(0, 7), 1.4, 0.9);
	});
	band(50, 17, 10, 4, 0.1);
});

// --- Treasure

// A stack of coins, and two beside it
item('gold-coin', 261, () => {
	for (let i = 0; i < 6; i++) {
		oval(36 + jit(1.5), 86 - i * 8, 23, 8, { tone: i === 5 ? 0.04 : 0.12, w: 2.2 });
		if (i < 5) for (const x of [22, 30, 38, 46]) seg([x, 90.5 - i * 8 + Math.abs(x - 36) * -0.12], [x, 95 - i * 8 + Math.abs(x - 36) * -0.12], { w: 1, j: 0.1 });
	}
	oval(36, 46, 15, 4.6, { w: 1.2, o: 0.7, passes: 1 });
	oval(74, 90, 17, 6, { tone: 0.08, w: 2.2 });
	disc(73, 62, 18, 0.06);
	circle(73, 62, 13.5, { w: 1.3, o: 0.75, j: 0.3, passes: 1 });
	hatch(76, 44, 16, 36, { shape: circleShape(73, 62, 17), gap: 3.5, w: 1, o: 0.3 });
	// A crown on its face
	stroke([[65, 67], [64, 57], [69, 62], [73, 55], [77, 62], [82, 57], [81, 67]], { w: 2, o: 0.9, j: 0.2, step: 40, closed: true });
});

item('ruby', 262, () => {
	const R = frame(0, 50, 47);
	solid(R([[-33, -12], [-18, -33], [18, -33], [33, -12], [0, 42]]), 0.1, { w: 2.8 });
	shadow(R([[10, -12], [33, -12], [0, 42]]), { gap: 3, o: 0.55 });
	shadow(R([[18, -33], [33, -12], [10, -12], [0, -33]]), { gap: 4.5, o: 0.35, angle: -45 });
	shadow(R([[-10, -12], [10, -12], [0, 42]]), { gap: 6, o: 0.3 });
	seg(R.at(-33, -12), R.at(33, -12), { w: 2, o: 0.9 });
	for (const side of [-1, 1]) {
		seg(R.at(side * 18, -33), R.at(side * 10, -12), { w: 1.6, o: 0.85 });
		seg(R.at(0, -33), R.at(side * 10, -12), { w: 1.6, o: 0.85 });
		seg(R.at(side * 10, -12), R.at(0, 42), { w: 1.6, o: 0.85, step: 40 });
	}
	gleam(...R.at(-30, -34), 4, 11);
});

// The bit down in its frame, the bow up: each key has its own bow
function key(R, bow) {
	solid(R([[2.6, 30], [15, 30], [15, 37], [9, 37], [9, 41], [15, 41], [15, 50], [2.6, 50]]), 0.3, { w: 2 });
	solid(R([[-2.6, -24], [2.6, -24], [2.6, 52], [-2.6, 52]]), 0.2, { w: 2 });
	solid(R([[-4.6, -24], [4.6, -24], [4.6, -18], [-4.6, -18]]), 0.4, { w: 1.8 });
	bow(R);
}

item('brass-key', 263, () => {
	key(frame(40), (R) => band(...R.at(0, -37), 11, 6, 0.15));
});

// Three loops for a bow
item('silver-key', 264, () => {
	key(frame(40), (R) => {
		for (const [x, y] of [[-8.5, -32], [8.5, -32], [0, -46]]) band(...R.at(x, y), 6.5, 4, 0.04);
		gleam(...R.at(-12, -52), 3, 8, 3, -3.6, 1.2);
	});
});

// A skull for a bow
item('skeleton-key', 265, () => {
	key(frame(40), (R) => {
		solid(R([[-6.5, -32], [6.5, -32], [5.5, -22], [-5.5, -22]]), 0, { w: 2 });
		for (const x of [-2, 2]) seg(R.at(x, -28), R.at(x, -22.5), { w: 1.1, j: 0.1 });
		disc(...R.at(0, -40), 12, 0, { w: 2.6 });
		for (const side of [-1, 1]) dot(...R.at(side * 4.8, -40), 3.2, 0.9);
		solid(R([[0, -35.5], [1.8, -32], [-1.8, -32]]), 0.9, { w: 1, step: 40 });
	});
});

// The sun of the Dawn for a bow
item('sunburst-key', 266, () => {
	key(frame(40, 46, 54), (R) => {
		const [cx, cy] = R.at(0, -37);
		for (let i = 0; i < 12; i++) {
			const angle = (i / 12) * Math.PI * 2;
			const far = i % 2 ? 18 : 22;
			seg([cx + Math.cos(angle) * 13.5, cy + Math.sin(angle) * 13.5], [cx + Math.cos(angle) * far, cy + Math.sin(angle) * far], { w: 2.4, o: 0.9, j: 0.2 });
		}
		band(cx, cy, 9, 5, 0.1);
		dot(cx, cy, 2.2, 0.85);
	});
});

// --- The things of the alchemist's tower, in Darkhold

// A club with iron spikes driven through its head
item('spiked-club', 216, () => {
	const R = frame(40);
	for (const [y, side] of [[-46, -1], [-34, 1], [-22, -1], [-40, 1], [-28, -1], [-14, 1]]) {
		const root = side * 9;
		solid(R([[root, y - 3.5], [root + side * 11, y], [root, y + 3.5]]), 0.35, { w: 1.8 });
	}
	club(R, [[-4, 54], [-6, 10], [-11, -30], [-10, -50], [0, -57], [10, -50], [11, -30], [6, 10], [4, 54]], 0.18);
	for (const [x, y] of [[-3, -42], [4, -30], [-4, -18], [3, -8]]) dot(...R.at(x, y), 2.2, 0.9);
	for (const y of [36, 41, 46]) seg(R.at(-5, y + 1), R.at(5, y - 1), { w: 1.6, j: 0.2 });
});

// A round flask of something that burns, a rag stuffed in its neck for a wick
item('alchemist-fire', 247, () => {
	solid([[44, 26], [56, 26], [56, 42], [44, 42]], 0, { w: 2.4 });
	disc(50, 64, 26, 0);
	hatch(22, 52, 56, 40, { shape: circleShape(50, 64, 24.5), gap: 2.6, w: 1.2, o: 0.6 });
	curve([[26, 54], [37, 50], [50, 55], [63, 59], [74, 53]], { w: 2, j: 0.4 });
	// The rag, and a lick of flame from it
	blob([[44, 28], [42, 18], [47, 12], [53, 15], [58, 22], [56, 29]], 0.2, { w: 2.2, step: 40 });
	curve([[52, 13], [55, 7], [53, 1]], { ...THIN, w: 1.6 });
	curve([[48, 13], [46, 8], [49, 3]], { ...THIN, w: 1.4 });
	for (const [x, y, r] of [[40, 72, 2.4], [57, 76, 1.8], [61, 66, 1.4]]) {
		fill(circleShape(x, y, r), PAPER);
		circle(x, y, r, { w: 1.1, o: 0.8, j: 0.2, passes: 1 });
	}
});

// A sheaf of papers, the top one written close and sealed with wax, tied with a cord
item('compromising-documents', 248, () => {
	const back = frame(-14);
	solid(back([[-26, -34], [26, -34], [26, 34], [-26, 34]]), 0.06, { w: 2 });
	const middle = frame(8);
	solid(middle([[-26, -34], [26, -34], [26, 34], [-26, 34]]), 0.03, { w: 2 });
	const top = frame(-3);
	solid(top([[-26, -36], [26, -36], [26, 36], [-26, 36]]), 0, { w: 2.4 });
	for (let y = -26; y <= 18; y += 6.5) {
		const end = y === 18 ? 6 : 20 - (Math.abs(y) % 3) * 3;
		seg(top.at(-19, y), top.at(end, y + jit(0.6)), { w: 1.3, o: 0.7, j: 0.5 });
	}
	// The cord round them, and the seal
	seg(top.at(-28, 4), top.at(28, 4), { w: 2.4, o: 0.9, j: 0.3 });
	disc(...top.at(12, 24), 8, 0.6, { w: 2.2 });
	circle(...top.at(12, 24), 4.5, { w: 1.2, o: 0.85, j: 0.2, passes: 1 });
	curve([top.at(6, 30), top.at(2, 38), top.at(6, 44)], { ...THIN, w: 1.6 });
	curve([top.at(16, 31), top.at(20, 39), top.at(17, 45)], { ...THIN, w: 1.6 });
});
