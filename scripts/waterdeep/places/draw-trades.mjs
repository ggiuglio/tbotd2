// Draws the pencil sketches under the places of the Trades Ward and the Field Ward: node scripts/waterdeep/places/draw-trades.mjs
// The rooms, walls, doors and objects come straight from each place's map.ts (loaded through Vite, for its $lib imports),
// so the pictures stay lined up with them: run it again when a map changes. Each map.ts exports `rooms`, the floors to
// draw (boards, flagstones, tiles, dirt, marble), and may export `marks`, details on the floor (stains, drains, rugs, straw).
// What an object looks like comes from its id: a table, a bar, a barrel, a chest, an altar ... see drawObject()
import { createServer } from 'vite';
import {
	PAPER,
	PENCIL,
	begin,
	between,
	circle,
	circleShape,
	crate,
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
	stain,
	steps,
	straw,
	stroke
} from '../../pencil.mjs';

const PLACES = [
	'dripping-dagger',
	'felzouns-folly',
	'bowels-of-the-earth',
	'unicorns-horn',
	'grey-serpent',
	'aurora-trades',
	'house-of-fine-carvers',
	'the-plinth',
	'endshift-tavern',
	'butchers-slaughterhouse'
];

// --- Floors

function boards(x, y, width, height, across = false) {
	const right = x + width;
	const bottom = y + height;
	if (across) {
		for (let bx = x; bx < right; ) {
			const wide = between(24, 33);
			if (bx > x) line(bx, y, bx, bottom, { w: 0.9, o: 0.5, j: 0.6 });
			const r = Math.min(bx + wide, right);
			for (let by = y + between(30, 220); by < bottom - 20; by += between(130, 330)) line(bx, by, r, by, { w: 0.9, o: 0.5, passes: 1, over: 0 });
			for (let i = 0; i < height / 90; i++) {
				const gx = between(bx + 4, r - 4);
				const gy = between(y, bottom - 60);
				line(gx, gy, gx + jit(1.5), Math.min(gy + between(30, 160), bottom), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
			}
			bx += wide;
		}
		return;
	}
	for (let by = y; by < bottom; ) {
		const tall = between(24, 33);
		if (by > y) line(x, by, right, by, { w: 0.9, o: 0.5, j: 0.6 });
		const b = Math.min(by + tall, bottom);
		for (let bx = x + between(30, 220); bx < right - 20; bx += between(130, 330)) {
			line(bx, by, bx, b, { w: 0.9, o: 0.5, passes: 1, over: 0 });
			for (const side of [-4, 4]) {
				dot(bx + side, by + 5, 0.8, 0.5);
				dot(bx + side, b - 5, 0.8, 0.5);
			}
		}
		for (let i = 0; i < width / 90; i++) {
			const gx = between(x, right - 60);
			const gy = between(by + 4, b - 4);
			line(gx, gy, Math.min(gx + between(30, 160), right), gy + jit(1.5), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
		}
		if (rand() < 0.45) {
			const kx = between(x + 20, right - 20);
			const ky = between(by + 8, b - 8);
			circle(kx, ky, between(1.5, 3), { w: 0.7, o: 0.45, j: 0.4, passes: 1 });
		}
		by += tall;
	}
}

// Square tiles, every other one shaded: marble in the grand rooms
function tiles(x, y, width, height, size = 50) {
	for (let ty = y, row = 0; ty < y + height; ty += size, row++) {
		for (let tx = x, col = 0; tx < x + width; tx += size, col++) {
			const w = Math.min(size, x + width - tx);
			const h = Math.min(size, y + height - ty);
			if ((row + col) % 2) fill(rectShape(tx, ty, w, h), PENCIL, 0.09);
			if (rand() < 0.15) line(tx + between(5, w - 5), ty + between(5, h - 5), tx + between(5, w - 5), ty + between(5, h - 5), { w: 0.4, o: 0.25, j: 1.5, passes: 1 });
		}
	}
	for (let tx = x + size; tx < x + width; tx += size) line(tx, y, tx, y + height, { w: 0.8, o: 0.45, j: 0.5, passes: 1 });
	for (let ty = y + size; ty < y + height; ty += size) line(x, ty, x + width, ty, { w: 0.8, o: 0.45, j: 0.5, passes: 1 });
}

function dirt(x, y, width, height) {
	pebbles(x, y, width, height, Math.round((width * height) / 2500));
	for (let i = 0; i < (width * height) / 40000; i++) stain(between(x, x + width), between(y, y + height), between(15, 40), between(8, 20), 0.06);
}

function floor(room) {
	const { x, y, width, height } = room;
	if (room.floor === 'boards') boards(x, y, width, height);
	else if (room.floor === 'boards-across') boards(x, y, width, height, true);
	else if (room.floor === 'flagstones') flagstones(x, y, width, height);
	else if (room.floor === 'tiles') tiles(x, y, width, height, 40);
	else if (room.floor === 'marble') tiles(x, y, width, height, 75);
	else if (room.floor === 'dirt') dirt(x, y, width, height);
	if (room.floor?.startsWith('stairs-')) steps(x, y, width, height, room.floor.slice(7));
}

// --- Details on the floor

function mark(m) {
	if (m.kind === 'stain') stain(m.x, m.y, m.rx ?? 14, m.ry ?? 9, m.o ?? 0.08);
	if (m.kind === 'blood') {
		stain(m.x, m.y, m.rx ?? 18, m.ry ?? 12, 0.16);
		for (let i = 0; i < 5; i++) fill(circleShape(m.x + jit((m.rx ?? 18) * 1.6), m.y + jit((m.ry ?? 12) * 1.6), between(1.2, 3)), PENCIL, 0.3);
	}
	if (m.kind === 'straw') straw(m.x, m.y, m.rx ?? 30, m.ry ?? 20, m.count ?? 30);
	if (m.kind === 'drain') {
		fill(circleShape(m.x, m.y, 9), PENCIL, 0.25);
		circle(m.x, m.y, 9, { w: 1.1, o: 0.8, j: 0.3 });
		for (const d of [-4, 0, 4]) line(m.x + d, m.y - 7, m.x + d, m.y + 7, { w: 0.8, o: 0.7, passes: 1, over: 0 });
	}
	if (m.kind === 'gutter') {
		fill(rectShape(m.x, m.y, m.width, m.height), PENCIL, 0.12);
		rect(m.x, m.y, m.width, m.height, { w: 0.8, o: 0.6, j: 0.5, passes: 1 });
	}
	if (m.kind === 'rug') {
		fill(rectShape(m.x, m.y, m.width, m.height), PAPER);
		fill(rectShape(m.x, m.y, m.width, m.height), PENCIL, 0.07);
		rect(m.x, m.y, m.width, m.height, { w: 1, o: 0.7, j: 0.9 });
		rect(m.x + 7, m.y + 7, m.width - 14, m.height - 14, { w: 0.8, o: 0.55, j: 0.8 });
		rect(m.x + 11, m.y + 11, m.width - 22, m.height - 22, { w: 0.6, o: 0.45, j: 0.8, passes: 1 });
	}
	if (m.kind === 'circle') {
		circle(m.x, m.y, m.r, { w: 1.2, o: 0.6, j: 0.8 });
		circle(m.x, m.y, m.r - 8, { w: 0.7, o: 0.45, j: 0.8, passes: 1 });
	}
}

// --- Walls: shading along both sides of each, the outside cut off by the clip of the rooms

function shadeWall(w) {
	const x = Math.min(w.from.x, w.to.x);
	const y = Math.min(w.from.y, w.to.y);
	const width = Math.abs(w.to.x - w.from.x);
	const height = Math.abs(w.to.y - w.from.y);
	const E = 9;
	if (width >= height) hatch(x, y - E, width, 2 * E, { o: 0.4 });
	else hatch(x - E, y, 2 * E, height, { o: 0.4 });
	line(w.from.x, w.from.y, w.to.x, w.to.y, { w: 2.2, o: 0.85, j: 0.7 });
}

// A sill across a doorway
function sill(d) {
	const horizontal = Math.abs(d.to.x - d.from.x) > Math.abs(d.to.y - d.from.y);
	const x = Math.min(d.from.x, d.to.x);
	const y = Math.min(d.from.y, d.to.y);
	const length = horizontal ? Math.abs(d.to.x - d.from.x) : Math.abs(d.to.y - d.from.y);
	const box = horizontal ? [x, y - 6, length, 12] : [x - 6, y, 12, length];
	fill(rectShape(...box), PAPER);
	fill(rectShape(...box), PENCIL, d.leadsTo ? 0.16 : 0.08);
	rect(...box, { w: 1, o: 0.75 });
	if (d.leadsTo) hatch(...box, { gap: 3, o: 0.35 });
}

// --- Objects

const isRound = (o) => 'radius' in o;
const bounds = (o) =>
	isRound(o)
		? { x: o.center.x - o.radius, y: o.center.y - o.radius, width: 2 * o.radius, height: 2 * o.radius }
		: { x: o.center.x - o.width / 2, y: o.center.y - o.height / 2, width: o.width, height: o.height };
const shapeOf = (o) => {
	const b = bounds(o);
	return isRound(o) ? circleShape(o.center.x, o.center.y, o.radius) : rectShape(b.x, b.y, b.width, b.height);
};

// A shadow cast down and right, then paper over it, a tone, and the outline
function solid(o, tone = 0.05, weight = 1.3) {
	const b = bounds(o);
	const s = isRound(o) ? circleShape(o.center.x + 4, o.center.y + 5, o.radius) : rectShape(b.x + 4, b.y + 5, b.width, b.height);
	hatch(b.x, b.y, b.width + 8, b.height + 8, { shape: s, gap: 2.5, o: 0.45 });
	fill(shapeOf(o), PAPER);
	fill(shapeOf(o), PENCIL, tone);
	if (isRound(o)) circle(o.center.x, o.center.y, o.radius - 0.5, { w: weight, o: 0.85, j: 0.6, passes: 3 });
	else rect(b.x + 0.5, b.y + 0.5, b.width - 1, b.height - 1, { w: weight, o: 0.85, j: 0.6, passes: 3 });
	return b;
}

function grain(b, count) {
	for (let i = 0; i < count; i++) {
		const x = between(b.x + 6, b.x + b.width - 20);
		const y = between(b.y + 6, b.y + b.height - 6);
		line(x, y, Math.min(x + between(10, 40), b.x + b.width - 4), y + jit(1), { w: 0.45, o: 0.25, j: 0.6, passes: 1 });
	}
}

function mug(x, y) {
	fill(circleShape(x, y, 4.5), PAPER);
	circle(x, y, 4.3, { w: 0.9, o: 0.85, j: 0.3 });
	circle(x, y, 2.8, { w: 0.5, o: 0.55, j: 0.2, passes: 1 });
}

function table(o) {
	const b = solid(o);
	if (isRound(o)) {
		circle(o.center.x, o.center.y, o.radius - 4, { w: 0.6, o: 0.5, j: 0.6, passes: 1 });
		for (const off of [-0.5, 0, 0.5]) {
			const half = Math.sqrt(1 - off * off) * (o.radius - 4);
			line(o.center.x - half, o.center.y + off * (o.radius - 4), o.center.x + half, o.center.y + off * (o.radius - 4), { w: 0.6, o: 0.45, passes: 1, over: 0 });
		}
	} else {
		const long = b.width >= b.height;
		for (let k = 1; k < 3; k++) {
			if (long) line(b.x + 4, b.y + (b.height * k) / 3, b.x + b.width - 4, b.y + (b.height * k) / 3, { w: 0.6, o: 0.45, passes: 1, over: 0 });
			else line(b.x + (b.width * k) / 3, b.y + 4, b.x + (b.width * k) / 3, b.y + b.height - 4, { w: 0.6, o: 0.45, passes: 1, over: 0 });
		}
	}
	grain(b, 6);
	for (let i = 0; i < Math.min(4, Math.round((b.width * b.height) / 1500)); i++) {
		if (rand() < 0.6) mug(between(b.x + 9, b.x + b.width - 9), between(b.y + 9, b.y + b.height - 9));
	}
}

function counter(o) {
	const b = solid(o, 0.06, 1.5);
	rect(b.x + 5, b.y + 5, b.width - 10, b.height - 10, { w: 0.7, o: 0.55, passes: 1 });
	grain(b, Math.round(b.width / 15));
	for (let i = 0; i < b.width / 60; i++) mug(between(b.x + 10, b.x + b.width - 10), between(b.y + 10, b.y + b.height - 10));
}

function shelves(o) {
	const b = solid(o, 0.06, 1.1);
	const long = b.width >= b.height;
	const length = long ? b.width : b.height;
	for (let a = 7; a < length - 5; a += between(8.5, 13)) {
		const r = Math.min(between(2.6, 4.2), (long ? b.height : b.width) / 2 - 2);
		const x = long ? b.x + a : b.x + b.width / 2 + jit(2);
		const y = long ? b.y + b.height / 2 + jit(2) : b.y + a;
		circle(x, y, r, { w: 0.8, o: 0.75, j: 0.3, passes: 1 });
		if (rand() < 0.5) dot(x, y, r * 0.35, 0.6);
	}
}

function barrel(o) {
	const b = solid(o, 0.07, 1.2);
	if (!isRound(o)) {
		// A trough, a tub or a vat that is long: the water or brine in it
		fill(rectShape(b.x + 6, b.y + 6, b.width - 12, b.height - 12), PENCIL, 0.18);
		rect(b.x + 6, b.y + 6, b.width - 12, b.height - 12, { w: 0.7, o: 0.6, passes: 1 });
		return;
	}
	const { x, y } = o.center;
	const r = o.radius;
	circle(x, y, r - 3, { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
	if (r > 30) {
		// A vat: what is in it, dark, and a paddle
		fill(circleShape(x, y, r - 6), PENCIL, 0.22);
		line(x - r * 0.5, y - r * 0.6, x + r * 0.3, y + r * 0.4, { w: 2, o: 0.7 });
	} else {
		for (const off of [-0.5, 0, 0.5]) {
			const half = Math.sqrt(1 - off * off) * (r - 3);
			line(x + off * (r - 3), y - half, x + off * (r - 3), y + half, { w: 0.6, o: 0.5, passes: 1, over: 0 });
		}
		dot(x + 2, y - 2, 1.4, 0.8);
	}
}

function chest(o) {
	const b = solid(o, 0.1, 1.4);
	rect(b.x + 4, b.y + 4, b.width - 8, b.height - 8, { w: 0.7, o: 0.6, passes: 1 });
	for (const k of [0.25, 0.75]) {
		if (b.width >= b.height) line(b.x + b.width * k, b.y, b.x + b.width * k, b.y + b.height, { w: 1.6, o: 0.7, passes: 1, over: 0 });
		else line(b.x, b.y + b.height * k, b.x + b.width, b.y + b.height * k, { w: 1.6, o: 0.7, passes: 1, over: 0 });
	}
	rect(o.center.x - 3, o.center.y - 3, 6, 6, { w: 1, o: 0.9, passes: 1 });
}

function bed(o) {
	const b = solid(o, 0.04, 1.3);
	const long = b.height >= b.width;
	// The pillow at the head, north or west, and the blanket folded over
	if (long) {
		rect(b.x + 6, b.y + 6, b.width - 12, 18, { w: 0.9, o: 0.7, passes: 1 });
		line(b.x + 2, b.y + b.height * 0.4, b.x + b.width - 2, b.y + b.height * 0.42, { w: 1, o: 0.7, passes: 1 });
		hatch(b.x + 2, b.y + b.height * 0.42, b.width - 4, b.height * 0.56, { gap: 4, o: 0.25 });
	} else {
		rect(b.x + 6, b.y + 6, 18, b.height - 12, { w: 0.9, o: 0.7, passes: 1 });
		line(b.x + b.width * 0.4, b.y + 2, b.x + b.width * 0.42, b.y + b.height - 2, { w: 1, o: 0.7, passes: 1 });
		hatch(b.x + b.width * 0.42, b.y + 2, b.width * 0.56, b.height - 4, { gap: 4, o: 0.25 });
	}
}

function hearth(o) {
	const b = solid(o, 0.12, 1.4);
	// Stones round the edge, soot and embers inside
	const inner = { x: b.x + 6, y: b.y + 6, width: b.width - 12, height: b.height - 12 };
	fill(rectShape(inner.x, inner.y, inner.width, inner.height), PENCIL, 0.25);
	hatch(inner.x, inner.y, inner.width, inner.height, { gap: 2.5, o: 0.5 });
	for (let i = 0; i < 6; i++) circle(between(inner.x + 3, inner.x + inner.width - 3), between(inner.y + 3, inner.y + inner.height - 3), between(1.5, 3), { w: 0.8, o: 0.8, j: 0.3, passes: 1 });
}

function column(o) {
	solid(o, 0.1, 1.6);
	if (isRound(o)) {
		circle(o.center.x, o.center.y, o.radius * 0.7, { w: 0.8, o: 0.6, j: 0.5, passes: 1 });
		hatch(o.center.x - o.radius, o.center.y, o.radius * 2, o.radius, { shape: circleShape(o.center.x, o.center.y, o.radius), gap: 3, o: 0.35 });
	}
}

function altar(o) {
	const b = solid(o, 0.06, 1.5);
	rect(b.x + 5, b.y + 5, b.width - 10, b.height - 10, { w: 0.8, o: 0.6, passes: 1 });
	// Candles and a holy symbol
	for (const [dx, dy] of [
		[8, 8],
		[b.width - 8, 8],
		[8, b.height - 8],
		[b.width - 8, b.height - 8]
	]) {
		if (b.width > 24 && b.height > 24) {
			circle(b.x + dx, b.y + dy, 2.5, { w: 0.8, o: 0.85, j: 0.2, passes: 1 });
			dot(b.x + dx, b.y + dy, 0.9, 0.9);
		}
	}
	const r = Math.min(b.width, b.height) / 4;
	circle(o.center.x, o.center.y, r, { w: 1, o: 0.8, j: 0.4 });
	for (let i = 0; i < 8; i++) {
		const a = (i / 8) * Math.PI * 2;
		line(o.center.x + Math.cos(a) * r, o.center.y + Math.sin(a) * r, o.center.x + Math.cos(a) * r * 1.5, o.center.y + Math.sin(a) * r * 1.5, { w: 0.6, o: 0.6, passes: 1, over: 0 });
	}
}

function statue(o) {
	const b = solid(o, 0.08, 1.6);
	const { x, y } = o.center;
	const r = Math.min(b.width, b.height) / 2;
	// A figure on its pedestal, seen from above: shoulders and a head
	fill(ellipseShape(x, y + r * 0.1, r * 0.55, r * 0.32), PENCIL, 0.15);
	stroke(
		[
			[x - r * 0.55, y + r * 0.1],
			[x - r * 0.3, y - r * 0.2],
			[x + r * 0.3, y - r * 0.2],
			[x + r * 0.55, y + r * 0.1],
			[x + r * 0.3, y + r * 0.4],
			[x - r * 0.3, y + r * 0.4]
		],
		{ w: 1, o: 0.8, j: 0.4, closed: true }
	);
	circle(x, y - r * 0.05, r * 0.2, { w: 1, o: 0.85, j: 0.3 });
	hatch(b.x, y, b.width, b.height / 2, { shape: shapeOf(o), gap: 3, o: 0.3 });
}

function bench(o) {
	const b = solid(o, 0.07, 1.2);
	grain(b, Math.round(b.width / 20));
	// Tools and shavings on a workbench
	if (/work/.test(o.id)) {
		for (let i = 0; i < 4; i++) {
			const x = between(b.x + 10, b.x + b.width - 25);
			const y = between(b.y + 8, b.y + b.height - 8);
			line(x, y, x + between(10, 20), y + jit(4), { w: 1.6, o: 0.75, passes: 1 });
		}
		for (let i = 0; i < 8; i++) circle(between(b.x + 5, b.x + b.width - 5), between(b.y + 5, b.y + b.height - 5), between(1.5, 3), { w: 0.5, o: 0.5, j: 1, passes: 1, sweep: 4 });
	}
}

function notice(o) {
	const b = bounds(o);
	fill(shapeOf(o), '#ffffff');
	rect(b.x, b.y, b.width, b.height, { w: 0.9, o: 0.85, j: 0.3 });
	for (let y = b.y + 4; y < b.y + b.height - 3; y += 3.5) line(b.x + 3, y, b.x + b.width - between(3, 8), y, { w: 0.5, o: 0.6, j: 0.4, passes: 1, over: 0 });
}

function fountain(o) {
	solid(o, 0.05, 1.6);
	const { x, y } = o.center;
	const r = isRound(o) ? o.radius : Math.min(o.width, o.height) / 2;
	circle(x, y, r - 6, { w: 1, o: 0.75, j: 0.5 });
	fill(circleShape(x, y, r - 6), PENCIL, 0.12);
	for (let k = 0.35; k < 0.95; k += 0.2) circle(x, y, (r - 6) * k, { w: 0.5, o: 0.4, j: 0.8, passes: 1 });
	fill(circleShape(x, y, r * 0.18), PAPER);
	circle(x, y, r * 0.18, { w: 1.2, o: 0.85, j: 0.3 });
}

function rugObject(o) {
	const b = bounds(o);
	mark({ kind: 'rug', ...b });
}

function hooks(o) {
	const b = solid(o, 0.03, 1);
	// A rail with carcasses hanging from it, seen from above
	const long = b.width >= b.height;
	const length = long ? b.width : b.height;
	line(long ? b.x + 3 : o.center.x, long ? o.center.y : b.y + 3, long ? b.x + b.width - 3 : o.center.x, long ? o.center.y : b.y + b.height - 3, { w: 2, o: 0.8 });
	for (let a = 16; a < length - 10; a += 32) {
		const x = long ? b.x + a : o.center.x;
		const y = long ? o.center.y : b.y + a;
		fill(ellipseShape(x, y, long ? 8 : 10, long ? 10 : 8), PENCIL, 0.2);
		circle(x, y, 8, { w: 0.9, o: 0.75, j: 1.2, passes: 1 });
	}
}

function plain(o) {
	const b = solid(o, 0.08, 1.2);
	if (b.width > 20) grain(b, 3);
}

const KINDS = [
	[/rug|carpet|mat\b/, rugObject],
	[/hook|rail/, hooks],
	[/table|desk-small/, table],
	[/bar\b|counter|desk|lectern/, counter],
	[/shel|rack|cabinet|wardrobe|catalogue/, shelves],
	[/barrel|keg|cask|vat|tub|trough|butt\b/, barrel],
	[/crate|sack|bale|pile|log/, crate],
	[/chest|strongbox|coffer|box\b|lockbox/, chest],
	[/bed|cot\b|bunk/, bed],
	[/hearth|stove|oven|fire|brazier|smoker|forge/, hearth],
	[/pillar|column/, column],
	[/altar|shrine/, altar],
	[/statue|plinth|carving|idol|figure/, statue],
	[/bench|pew|block|stall|sofa|couch|settle|chair/, bench],
	[/board|notice|sign|slate|map/, notice],
	[/fountain|font|basin|well|pool/, fountain]
];

// By what its id says after the place's: e.g. 'the-plinth-altar-2' is an altar
function drawObject(o, place) {
	const name = o.id.slice(place.length + 1);
	for (const [pattern, draw] of KINDS) {
		if (pattern.test(name)) {
			if (draw === crate) {
				const b = bounds(o);
				const half = Math.min(b.width, b.height) / 2;
				hatch(b.x, b.y, b.width + 8, b.height + 8, { shape: rectShape(b.x + 4, b.y + 5, b.width, b.height), gap: 2.5, o: 0.45 });
				if (Math.abs(b.width - b.height) < 4) crate(o.center.x, o.center.y, half - 1, between(-6, 6));
				else for (let x = b.x + half; x < b.x + b.width; x += 2 * half) crate(Math.min(x, b.x + b.width - half), o.center.y, half - 1, between(-6, 6));
				return;
			}
			draw(o);
			return;
		}
	}
	plain(o);
}

// --- Each place

const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	for (const [index, id] of PLACES.entries()) {
		let module;
		try {
			module = await server.ssrLoadModule(`/src/lib/mockSources/level/waterdeep/places/${id}/map.ts`);
		} catch (error) {
			console.log(`${id}: no map yet (${error.message.split('\n')[0]})`);
			continue;
		}
		const { map, rooms, marks = [] } = module;
		begin({ x: 0, y: 0, width: map.width, height: map.height }, 300 + index * 17, rooms);
		for (const room of rooms) floor(room);
		for (const m of marks.filter((m) => m.under !== false)) mark(m);
		for (const w of map.walls) shadeWall(w);
		for (const d of map.doors) sill(d);
		for (const o of map.objects) drawObject(o, id);
		save(`maps/waterdeep/places/${id}`);
	}
} finally {
	await server.close();
}
