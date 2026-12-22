// Draws the pencil sketches under the maps of the places of the Southern Ward and the City of the Dead:
// node scripts/waterdeep/places/draw-southern.mjs
// Each is drawn from its own map (src/lib/mockSources/level/waterdeep/places/<id>/map.ts, loaded through Vite for its
// imports): the floors it lists, its walls and its objects, each drawn by what its id says it is (a table, a barrel,
// a sarcophagus...). Change the map and run this again. Written to static/maps/waterdeep/places/<id>.svg
import { createServer } from 'vite';
import {
	PAPER,
	PENCIL,
	begin,
	between,
	circle,
	circleShape,
	crack,
	crate,
	dot,
	ellipseShape,
	fill,
	flagstones,
	hatch,
	jit,
	line,
	rand,
	rect,
	rectShape,
	save,
	stain,
	straw,
	stroke
} from '../../pencil.mjs';

const PLACES = [
	'jade-dancer',
	'full-cup',
	'spouting-fish',
	'swords-rest',
	'bellisters-hand',
	'lords-respite',
	'cassalanter-crypt',
	'brandath-crypt'
];

// --- The ground around the building

function cobbles(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.04);
	for (let row = y; row < y + height; row += between(15, 19)) {
		for (let col = x - between(0, 20); col < x + width; col += between(19, 26)) {
			const cx = col + 10;
			const cy = row + 8;
			const rx = between(7, 10);
			const ry = between(5, 7);
			const points = [];
			for (let a = 0; a < 6; a++) {
				const angle = (a / 6) * Math.PI * 2 + jit(0.3);
				points.push([cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry]);
			}
			stroke(points, { w: 0.6, o: 0.4, j: 0.6, passes: 1, closed: true, step: 40 });
			if (rand() < 0.3) fill(ellipseShape(cx, cy, rx * 0.8, ry * 0.8), PENCIL, 0.05);
		}
	}
}

function grass(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.025);
	const count = (width * height) / 700;
	for (let i = 0; i < count; i++) {
		const tx = between(x, x + width);
		const ty = between(y, y + height);
		for (let blade = 0; blade < 3; blade++) {
			const lean = jit(0.5) - Math.PI / 2;
			const length = between(4, 9);
			line(tx + blade * 2, ty, tx + blade * 2 + Math.cos(lean) * length, ty + Math.sin(lean) * length, {
				w: 0.5,
				o: 0.4,
				j: 0.3,
				passes: 1,
				over: 0
			});
		}
	}
	for (let i = 0; i < count / 40; i++) stain(between(x, x + width), between(y, y + height), between(15, 30), between(10, 20), 0.03);
}

// Over the map, by squares, but for those the rooms hide
function ground(map, floors, kind) {
	const cell = 50;
	const hidden = (x, y) => floors.some((r) => x >= r.x && y >= r.y && x + cell <= r.x + r.width && y + cell <= r.y + r.height);
	for (let x = 0; x < map.width; x += cell)
		for (let y = 0; y < map.height; y += cell)
			if (!hidden(x, y)) (kind === 'grass' ? grass : cobbles)(x, y, Math.min(cell, map.width - x), Math.min(cell, map.height - y));
}

// --- Floors

function boards(x, y, width, height) {
	const right = x + width;
	const bottom = y + height;
	for (let row = y; row < bottom; ) {
		const tall = Math.min(between(22, 30), bottom - row);
		if (row > y) line(x, row, right, row, { w: 0.8, o: 0.45, j: 0.6, passes: 1 });
		for (let jx = x + between(20, 200); jx < right - 15; jx += between(120, 300)) {
			line(jx, row, jx, row + tall, { w: 0.8, o: 0.45, passes: 1, over: 0 });
			dot(jx - 4, row + 5, 0.7, 0.5);
			dot(jx + 4, row + tall - 5, 0.7, 0.5);
		}
		for (let i = 0; i < width / 120; i++) {
			const gx = between(x, right - 50);
			const gy = between(row + 4, row + tall - 4);
			line(gx, gy, Math.min(gx + between(30, 140), right), gy + jit(1.5), { w: 0.45, o: 0.2, j: 0.9, passes: 1 });
		}
		if (rand() < 0.35) {
			const kx = between(x + 15, right - 15);
			const ky = between(row + 7, row + tall - 7);
			circle(kx, ky, between(1.5, 3), { w: 0.6, o: 0.4, j: 0.4, passes: 1 });
		}
		row += tall;
	}
}

function tiles(x, y, width, height) {
	const size = 25;
	for (let tx = x; tx < x + width; tx += size) {
		for (let ty = y; ty < y + height; ty += size) {
			const w = Math.min(size, x + width - tx);
			const h = Math.min(size, y + height - ty);
			if ((Math.round((tx - x) / size) + Math.round((ty - y) / size)) % 2 === 0) fill(rectShape(tx, ty, w, h), PENCIL, 0.07);
			if (rand() < 0.04) crack(tx + w / 2, ty + h / 2, 10);
		}
	}
	for (let tx = x + size; tx < x + width; tx += size) line(tx, y, tx, y + height, { w: 0.6, o: 0.35, j: 0.5, passes: 1, over: 0 });
	for (let ty = y + size; ty < y + height; ty += size) line(x, ty, x + width, ty, { w: 0.6, o: 0.35, j: 0.5, passes: 1, over: 0 });
}

function marble(x, y, width, height) {
	const size = 50;
	for (let tx = x; tx < x + width; tx += size) {
		for (let ty = y; ty < y + height; ty += size) {
			const w = Math.min(size, x + width - tx);
			const h = Math.min(size, y + height - ty);
			if ((Math.round((tx - x) / size) + Math.round((ty - y) / size)) % 2 === 1) fill(rectShape(tx, ty, w, h), PENCIL, 0.05);
			// A vein
			if (rand() < 0.5 && w > 20 && h > 20) {
				const points = [[tx + between(0, w), ty]];
				for (let s = 1; s <= 4; s++) points.push([tx + between(0, w), ty + (h * s) / 4]);
				stroke(points, { w: 0.4, o: 0.25, j: 1.2, passes: 1, step: 40 });
			}
		}
	}
	for (let tx = x + size; tx < x + width; tx += size) line(tx, y, tx, y + height, { w: 0.7, o: 0.4, j: 0.4, passes: 1, over: 0 });
	for (let ty = y + size; ty < y + height; ty += size) line(x, ty, x + width, ty, { w: 0.7, o: 0.4, j: 0.4, passes: 1, over: 0 });
}

const FLOORS = { boards, tiles, marble, flagstones };

function floor(room) {
	fill(rectShape(room.x, room.y, room.width, room.height), PAPER);
	FLOORS[room.floor](room.x, room.y, room.width, room.height);
	// Shading along the walls of a room, not of a short passage
	if (room.width > 60 && room.height > 60) {
		const edge = 9;
		hatch(room.x, room.y, room.width, edge, { o: 0.4 });
		hatch(room.x, room.y + room.height - edge, room.width, edge, { o: 0.4 });
		hatch(room.x, room.y, edge, room.height, { o: 0.4 });
		hatch(room.x + room.width - edge, room.y, edge, room.height, { o: 0.4 });
		for (const [cx, cy] of [
			[room.x, room.y],
			[room.x + room.width - 22, room.y],
			[room.x, room.y + room.height - 22],
			[room.x + room.width - 22, room.y + room.height - 22]
		]) {
			hatch(cx, cy, 22, 22, { angle: -45, gap: 3.5, o: 0.32 });
		}
	}
}

// --- Things on the floor, by what they are

const isRound = (o) => 'radius' in o;
const boxOf = (o) =>
	isRound(o)
		? { x: o.center.x - o.radius, y: o.center.y - o.radius, width: 2 * o.radius, height: 2 * o.radius }
		: { x: o.center.x - o.width / 2, y: o.center.y - o.height / 2, width: o.width, height: o.height };

function shadow(o) {
	const b = boxOf(o);
	const shape = isRound(o) ? circleShape(o.center.x + 4, o.center.y + 5, o.radius) : rectShape(b.x + 4, b.y + 5, b.width, b.height);
	hatch(b.x, b.y, b.width + 6, b.height + 7, { shape, gap: 2.5, o: 0.45 });
}

function solid(o, tone) {
	const b = boxOf(o);
	const shape = isRound(o) ? circleShape(o.center.x, o.center.y, o.radius) : rectShape(b.x, b.y, b.width, b.height);
	fill(shape, PAPER);
	if (tone) fill(shape, PENCIL, tone);
	if (isRound(o)) circle(o.center.x, o.center.y, o.radius - 0.5, { w: 1.3, o: 0.85, j: 0.6, passes: 3 });
	else rect(b.x + 0.5, b.y + 0.5, b.width - 1, b.height - 1, { w: 1.3, o: 0.85, j: 0.6, passes: 2 });
	return b;
}

// Lines along the long side of a box, e.g. planks
function grain(b, gap, options = {}) {
	const across = b.width >= b.height;
	const length = across ? b.height : b.width;
	for (let off = gap; off < length - 3; off += gap) {
		if (across) line(b.x + 3, b.y + off, b.x + b.width - 3, b.y + off, { w: 0.6, o: 0.45, passes: 1, over: 0, ...options });
		else line(b.x + off, b.y + 3, b.x + off, b.y + b.height - 3, { w: 0.6, o: 0.45, passes: 1, over: 0, ...options });
	}
}

function tankard(x, y) {
	fill(circleShape(x, y, 4.5), PAPER);
	circle(x, y, 4.3, { w: 0.9, o: 0.85, j: 0.3 });
	circle(x, y, 2.6, { w: 0.5, o: 0.55, j: 0.2, passes: 1 });
}

function roundTable(o) {
	shadow(o);
	solid(o, 0.04);
	const { x, y } = o.center;
	circle(x, y, o.radius - 4, { w: 0.6, o: 0.5, j: 0.5, passes: 1 });
	for (const off of [-o.radius / 2, 0, o.radius / 2]) {
		const half = Math.sqrt((o.radius - 4) ** 2 - off ** 2);
		line(x - half, y + off, x + half, y + off, { w: 0.6, o: 0.45, passes: 1, over: 0 });
	}
	for (let i = 0; i < 2; i++) tankard(x + jit(o.radius * 0.5), y + jit(o.radius * 0.5));
}

function longTable(o) {
	const b = boxOf(o);
	shadow(o);
	if (b.height >= 60) {
		// A table between two benches
		fill(rectShape(b.x, b.y, b.width, b.height), PAPER);
		for (const by of [b.y, b.y + b.height - 12]) {
			fill(rectShape(b.x + 10, by, b.width - 20, 12), PENCIL, 0.08);
			rect(b.x + 10, by, b.width - 20, 12, { w: 1, o: 0.8, j: 0.4 });
		}
		const top = { x: b.x, y: b.y + 17, width: b.width, height: b.height - 34 };
		fill(rectShape(top.x, top.y, top.width, top.height), PENCIL, 0.04);
		rect(top.x, top.y, top.width, top.height, { w: 1.3, o: 0.85, j: 0.5, passes: 2 });
		grain(top, 9);
		for (let i = 0; i < b.width / 45; i++) tankard(between(top.x + 8, top.x + top.width - 8), between(top.y + 6, top.y + top.height - 6));
	} else {
		solid(o, 0.04);
		grain(b, 10);
	}
}

function counter(o) {
	const b = boxOf(o);
	shadow(o);
	solid(o, 0.06);
	const inner = { x: b.x + 4, y: b.y + 4, width: b.width - 8, height: b.height - 8 };
	rect(inner.x, inner.y, inner.width, inner.height, { w: 0.6, o: 0.5, j: 0.5, passes: 1 });
	grain(inner, 8);
	const long = Math.max(b.width, b.height);
	for (let i = 0; i < long / 50; i++) {
		const along = between(10, long - 10);
		const [tx, ty] = b.width >= b.height ? [b.x + along, b.y + b.height / 2 + jit(b.height / 4)] : [b.x + b.width / 2 + jit(b.width / 4), b.y + along];
		tankard(tx, ty);
	}
}

function barrel(o) {
	const { x, y } = o.center;
	const r = o.radius;
	shadow(o);
	solid(o, 0.07);
	circle(x, y, r - 3, { w: 0.6, o: 0.55, j: 0.3, passes: 1 });
	for (const off of [-0.45, 0, 0.45]) {
		const half = Math.sqrt(1 - off * off) * (r - 3);
		line(x + off * (r - 3), y - half, x + off * (r - 3), y + half, { w: 0.5, o: 0.45, passes: 1, over: 0 });
	}
	dot(x + 2, y - 2, 1.3, 0.8);
}

function sack(o) {
	const { x, y } = o.center;
	shadow(o);
	for (let i = 0; i < 3; i++) {
		const sx = x + jit(o.radius * 0.35);
		const sy = y + jit(o.radius * 0.35);
		const sr = o.radius * between(0.5, 0.65);
		fill(circleShape(sx, sy, sr), PAPER);
		fill(circleShape(sx, sy, sr), PENCIL, 0.08);
		circle(sx, sy, sr, { w: 1, o: 0.8, j: sr * 0.15 });
		line(sx - 2, sy - sr * 0.6, sx + 2, sy - sr * 0.3, { w: 0.6, o: 0.6, passes: 1 });
	}
}

function chest(o) {
	const b = boxOf(o);
	shadow(o);
	solid(o, 0.1);
	rect(b.x + 4, b.y + 4, b.width - 8, b.height - 8, { w: 0.6, o: 0.55, j: 0.4, passes: 1 });
	for (const fx of [0.25, 0.75]) line(b.x + b.width * fx, b.y, b.x + b.width * fx, b.y + b.height, { w: 1.8, o: 0.7, passes: 1, over: 0 });
	fill(rectShape(b.x + b.width / 2 - 3, b.y + b.height - 7, 6, 6), PENCIL, 0.6);
}

function bed(o) {
	const b = boxOf(o);
	shadow(o);
	solid(o, 0.03);
	// The pillow at the north end, the blanket over the rest
	const pillow = { x: b.x + 6, y: b.y + 5, width: b.width - 12, height: Math.min(20, b.height * 0.2) };
	fill(rectShape(pillow.x, pillow.y, pillow.width, pillow.height), PAPER);
	rect(pillow.x, pillow.y, pillow.width, pillow.height, { w: 0.8, o: 0.7, j: 0.6, passes: 1 });
	const blanketTop = pillow.y + pillow.height + 6;
	hatch(b.x + 2, blanketTop, b.width - 4, b.y + b.height - blanketTop - 2, { gap: 4, o: 0.3 });
	line(b.x + 2, blanketTop, b.x + b.width - 2, blanketTop + jit(2), { w: 1, o: 0.75, j: 0.6 });
}

function hearth(o) {
	const b = boxOf(o);
	solid(o, 0.14);
	// Stones round the edge, the fire in the middle
	for (let s = 0; s < (b.width + b.height) / 9; s++) {
		const onTop = rand() < b.width / (b.width + b.height);
		const sx = onTop ? between(b.x + 4, b.x + b.width - 4) : rand() < 0.5 ? b.x + 4 : b.x + b.width - 4;
		const sy = onTop ? (rand() < 0.5 ? b.y + 4 : b.y + b.height - 4) : between(b.y + 4, b.y + b.height - 4);
		circle(sx, sy, between(2.5, 4), { w: 0.7, o: 0.6, j: 0.5, passes: 1 });
	}
	const fire = { x: b.x + b.width * 0.25, y: b.y + b.height * 0.25, width: b.width * 0.5, height: b.height * 0.5 };
	fill(rectShape(fire.x, fire.y, fire.width, fire.height), PENCIL, 0.3);
	hatch(fire.x, fire.y, fire.width, fire.height, { gap: 2.5, o: 0.55 });
	for (let i = 0; i < 3; i++) {
		const fx = between(fire.x + 3, fire.x + fire.width - 3);
		const fy = between(fire.y + 3, fire.y + fire.height - 3);
		stroke([[fx - 3, fy + 4], [fx, fy - 5], [fx + 3, fy + 4]], { w: 0.9, o: 0.8, j: 0.4, step: 40 });
	}
}

// A figure on a round dais seen from above: a ring, a head and arms flung out
function statue(o) {
	const { x, y } = o.center;
	const r = o.radius;
	shadow(o);
	solid(o, 0.08);
	circle(x, y, r * 0.8, { w: 0.7, o: 0.55, j: 0.5, passes: 1 });
	fill(circleShape(x, y, r * 0.38), PAPER);
	fill(circleShape(x, y, r * 0.38), PENCIL, 0.18);
	circle(x, y, r * 0.38, { w: 1.1, o: 0.85, j: 0.6 });
	circle(x, y - r * 0.05, r * 0.16, { w: 1, o: 0.85, j: 0.3 });
	stroke([[x - r * 0.62, y - r * 0.2], [x - r * 0.3, y], [x, y + r * 0.1], [x + r * 0.32, y - r * 0.1], [x + r * 0.6, y - r * 0.4]], {
		w: 1.4,
		o: 0.8,
		j: 0.5,
		step: 40
	});
	hatch(x - r * 0.38, y, r * 0.76, r * 0.38, { shape: circleShape(x, y, r * 0.38), gap: 2.5, o: 0.4 });
}

function fountain(o) {
	const { x, y } = o.center;
	const r = o.radius;
	shadow(o);
	solid(o, 0.05);
	circle(x, y, r - 6, { w: 0.9, o: 0.7, j: 0.5 });
	// Ripples, and the fish rearing in the middle
	for (const rr of [r * 0.6, r * 0.42]) circle(x, y, rr, { w: 0.5, o: 0.35, j: 1.2, passes: 1, from: rand() * 6, sweep: 4 });
	fill(ellipseShape(x, y, r * 0.2, r * 0.32), PAPER);
	fill(ellipseShape(x, y, r * 0.2, r * 0.32), PENCIL, 0.15);
	stroke([[x, y - r * 0.34], [x + r * 0.2, y], [x, y + r * 0.3], [x - r * 0.2, y]], { w: 1.1, o: 0.85, j: 0.3, closed: true, step: 40 });
	stroke([[x, y + r * 0.3], [x - r * 0.12, y + r * 0.45], [x + r * 0.12, y + r * 0.45], [x, y + r * 0.3]], { w: 0.9, o: 0.8, j: 0.3, step: 40 });
	dot(x, y - r * 0.2, 1.2, 0.9);
}

function sarcophagus(o) {
	const b = boxOf(o);
	shadow(o);
	solid(o, 0.1);
	const inner = { x: b.x + 6, y: b.y + 6, width: b.width - 12, height: b.height - 12 };
	fill(rectShape(inner.x, inner.y, inner.width, inner.height), PAPER);
	rect(inner.x, inner.y, inner.width, inner.height, { w: 0.8, o: 0.7, j: 0.5, passes: 1 });
	// A figure lying on the lid: head, shoulders and folded hands, along the long side
	const tall = b.height >= b.width;
	const cx = b.x + b.width / 2;
	const cy = b.y + b.height / 2;
	const half = (tall ? inner.height : inner.width) / 2;
	const across = (tall ? inner.width : inner.height) / 2;
	const at = (along, side) => (tall ? [cx + side, cy + along] : [cx + along, cy + side]);
	const [hx, hy] = at(-half + across * 0.7, 0);
	circle(hx, hy, across * 0.45, { w: 0.9, o: 0.8, j: 0.3 });
	stroke([at(-half + across * 1.3, -across * 0.8), at(half - 4, -across * 0.5), at(half - 4, across * 0.5), at(-half + across * 1.3, across * 0.8)], {
		w: 0.8,
		o: 0.7,
		j: 0.6,
		closed: true,
		step: 40
	});
	const [px, py] = at(-half + across * 2.4, 0);
	circle(px, py, across * 0.25, { w: 0.7, o: 0.7, j: 0.3, passes: 1 });
	if (o.locked) {
		const [lx, ly] = at(half + 3, 0);
		fill(rectShape(lx - 3, ly - 3, 6, 6), PENCIL, 0.7);
	}
}

function niche(o) {
	const b = boxOf(o);
	solid(o, 0.22);
	hatch(b.x, b.y, b.width, b.height, { gap: 2.5, o: 0.5 });
	fill(rectShape(b.x + 4, b.y + b.height / 2 - 2, b.width - 8, 4), PAPER);
	line(b.x + 8, b.y + b.height / 2, b.x + b.width - 8, b.y + b.height / 2, { w: 0.6, o: 0.75, j: 0.6, passes: 1, step: 3 });
}

function shelves(o) {
	const b = boxOf(o);
	shadow(o);
	solid(o, 0.06);
	const tall = b.height > b.width;
	const long = tall ? b.height : b.width;
	for (let along = 30; along < long - 10; along += 30) {
		if (tall) line(b.x, b.y + along, b.x + b.width, b.y + along, { w: 0.8, o: 0.7, passes: 1, over: 0 });
		else line(b.x + along, b.y, b.x + along, b.y + b.height, { w: 0.8, o: 0.7, passes: 1, over: 0 });
	}
	for (let along = 6; along < long - 6; along += between(7, 12)) {
		const [sx, sy] = tall ? [b.x + b.width / 2 + jit(b.width / 4), b.y + along] : [b.x + along, b.y + b.height / 2 + jit(b.height / 4)];
		circle(sx, sy, between(2, 3.5), { w: 0.7, o: 0.7, j: 0.3, passes: 1 });
	}
}

function divan(o) {
	const b = boxOf(o);
	shadow(o);
	solid(o, 0.08);
	const tall = b.height > b.width;
	const long = tall ? b.height : b.width;
	for (let along = 4; along + 30 < long; along += 34) {
		const [cx, cy] = tall ? [b.x + b.width / 2, b.y + along + 15] : [b.x + along + 15, b.y + b.height / 2];
		fill(ellipseShape(cx, cy, 14, 12), PAPER);
		circle(cx, cy, 12, { w: 0.8, o: 0.7, j: 1 });
		dot(cx, cy, 1, 0.7);
	}
}

// Something small and round: an urn, a brazier, a lamp, a stand of candles
function small(o) {
	const { x, y } = o.center;
	shadow(o);
	solid(o, 0.1);
	circle(x, y, o.radius * 0.55, { w: 0.7, o: 0.7, j: 0.3, passes: 1 });
	if (/brazier|lamp|candles/.test(o.id)) {
		fill(circleShape(x, y, o.radius * 0.35), PENCIL, 0.4);
		for (let i = 0; i < 5; i++) dot(x + jit(o.radius * 0.4), y + jit(o.radius * 0.4), 0.9, 0.8);
	}
	if (/urn/.test(o.id)) straw(x, y, o.radius * 0.5, o.radius * 0.5, 6);
}

function sword(o) {
	const { x, y } = o.center;
	const r = o.radius;
	line(x - r, y + r * 0.8, x + r * 0.5, y - r, { w: 1.6, o: 0.85, j: 0.3 });
	line(x - r * 0.55, y - r * 0.1, x + r * 0.05, y + r * 0.45, { w: 1.4, o: 0.85, j: 0.3 });
	dot(x - r, y + r * 0.8, 1.6, 0.9);
}

// A plain piece of furniture: a desk, a bench, a worktable, a shrine
function furniture(o) {
	shadow(o);
	if (isRound(o)) {
		solid(o, 0.06);
		circle(o.center.x, o.center.y, o.radius * 0.6, { w: 0.6, o: 0.5, j: 0.5, passes: 1 });
		return;
	}
	const b = solid(o, 0.05);
	grain(b, 9);
	if (/shrine|altar/.test(o.id)) {
		for (const fx of [0.2, 0.8]) {
			circle(b.x + b.width * fx, b.y + b.height / 2, 3, { w: 0.8, o: 0.8, j: 0.2 });
			dot(b.x + b.width * fx, b.y + b.height / 2, 1, 0.9);
		}
	}
}

const DRAWERS = [
	[/sword$/, sword],
	[/statue|figurehead/, statue],
	[/fountain/, fountain],
	[/sarcophagus|founder|great-tomb/, sarcophagus],
	[/niche/, niche],
	[/bar$|counter/, counter],
	[/shelves|rack|wardrobe/, shelves],
	[/divan/, divan],
	[/bed-/, bed],
	[/hearth|oven/, hearth],
	[/chest|strongbox/, chest],
	[/crate/, (o) => crate(o.center.x, o.center.y, o.width / 2 - 1, between(-4, 4))],
	[/sacks|tents/, sack],
	[/keg|barrel|cask|oil/, barrel],
	[/brazier|candles|lamp|urn/, small],
	[/table-/, (o) => (isRound(o) ? roundTable(o) : longTable(o))]
];

function thing(o) {
	const found = DRAWERS.find(([pattern]) => pattern.test(o.id));
	(found ? found[1] : furniture)(o);
}

// A step outside each door that leads out
function doorstep(map, door, box) {
	const horizontal = door.from.y === door.to.y;
	const x = Math.min(door.from.x, door.to.x);
	const y = Math.min(door.from.y, door.to.y);
	const length = horizontal ? Math.abs(door.to.x - door.from.x) : Math.abs(door.to.y - door.from.y);
	const out = horizontal ? (y >= box.y + box.height - 1 ? 1 : -1) : x >= box.x + box.width - 1 ? 1 : -1;
	const step = horizontal
		? { x: x - 6, y: out > 0 ? y : y - 22, width: length + 12, height: 22 }
		: { x: out > 0 ? x : x - 22, y: y - 6, width: 22, height: length + 12 };
	fill(rectShape(step.x, step.y, step.width, step.height), PAPER);
	fill(rectShape(step.x, step.y, step.width, step.height), PENCIL, 0.08);
	rect(step.x, step.y, step.width, step.height, { w: 1.1, o: 0.8, j: 0.5 });
	hatch(step.x + 2, step.y + 2, step.width - 4, step.height - 4, { gap: 4, o: 0.2 });
}

function draw(id, { map, floors, outside }, seed) {
	begin({ x: 0, y: 0, width: map.width, height: map.height }, seed);
	const left = Math.min(...floors.map((r) => r.x));
	const top = Math.min(...floors.map((r) => r.y));
	const right = Math.max(...floors.map((r) => r.x + r.width));
	const bottom = Math.max(...floors.map((r) => r.y + r.height));
	const box = { x: left, y: top, width: right - left, height: bottom - top };
	ground(map, floors, outside);
	// The building: solid wall around and between the rooms, each room's wall as far out as half the 40 pixels
	// kept between two rooms, so that they meet
	const out = 22;
	const d = floors
		.map((r) => {
			const [x1, y1, x2, y2] = [r.x - out, r.y - out, r.x + r.width + out, r.y + r.height + out];
			return `M${x1} ${y1}H${x2}V${y2}H${x1}Z`;
		})
		.join('');
	const mass = `<path d="${d}"/>`;
	fill(mass, PAPER);
	fill(mass, PENCIL, 0.16);
	// Hatched in strips round each room: the rest is under the floors
	for (const r of floors) {
		for (const strip of [
			[r.x - out, r.y - out, r.width + 2 * out, out],
			[r.x - out, r.y + r.height, r.width + 2 * out, out],
			[r.x - out, r.y, out, r.height],
			[r.x + r.width, r.y, out, r.height]
		]) {
			hatch(...strip, { gap: 3.5, o: 0.4 });
		}
	}
	for (const room of floors) floor(room);
	for (const door of map.doors) if (door.leadsTo) doorstep(map, door, box);
	for (const o of map.objects) thing(o);
	save(`maps/waterdeep/places/${id}`);
}

const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	for (const [index, id] of PLACES.entries()) {
		const module = await server.ssrLoadModule(`/src/lib/mockSources/level/waterdeep/places/${id}/map.ts`);
		draw(id, module, 300 + index * 17);
	}
} finally {
	await server.close();
}
