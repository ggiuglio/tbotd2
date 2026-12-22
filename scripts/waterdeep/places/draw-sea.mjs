// Draws the pencil sketches under the levels of the places of the Sea Ward: node scripts/waterdeep/places/draw-sea.mjs
// Each is drawn from its own map (src/lib/mockSources/level/waterdeep/places/<id>/map.ts), loaded through Vite for its
// $lib imports: the floors it exports, then its walls, doors and objects, so the sketch always lines up with them.
// Writes static/maps/waterdeep/places/<id>.svg
import { createServer } from 'vite';
import {
	PAPER,
	PENCIL,
	begin,
	between,
	circle,
	circleShape,
	crate,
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
	stroke
} from '../../pencil.mjs';

const PLACES = [
	'golden-harp-inn',
	'fiery-flagon',
	'gounars-tavern',
	'broken-lance',
	'aurora-sea',
	'halazars-fine-gems',
	'tammerbunds-glasswares',
	'melvars-chapbooks',
	'field-of-triumph',
	'house-of-wonder',
	'temple-of-beauty',
	'blue-alley'
];

// --- Floors

function boards(x, y, width, height, plank = [24, 33]) {
	const right = x + width;
	const bottom = y + height;
	for (let row = y; row < bottom; ) {
		const tall = between(plank[0], plank[1]);
		if (row > y) line(x, row, right, row, { w: 0.9, o: 0.5, j: 0.6 });
		const low = Math.min(row + tall, bottom);
		for (let jx = x + between(20, 200); jx < right - 15; jx += between(120, 300)) {
			line(jx, row, jx, low, { w: 0.9, o: 0.5, passes: 1, over: 0 });
			dot(jx - 4, row + 5, 0.8, 0.5);
			dot(jx + 4, low - 5, 0.8, 0.5);
		}
		for (let i = 0; i < width / 110; i++) {
			const gx = between(x, right - 40);
			const gy = between(row + 4, low - 4);
			line(gx, gy, Math.min(gx + between(25, 140), right), gy + jit(1.5), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
		}
		row += tall;
	}
}

// Big squares of polished stone, with veins
function marble(x, y, width, height) {
	const side = 60;
	for (let gx = x; gx < x + width; gx += side) {
		for (let gy = y; gy < y + height; gy += side) {
			const w = Math.min(side, x + width - gx);
			const h = Math.min(side, y + height - gy);
			if (((gx - x) / side + (gy - y) / side) % 2 === 1) fill(rectShape(gx, gy, w, h), PENCIL, 0.04);
			if (rand() < 0.35 && w > 20 && h > 20) {
				const points = [[gx + between(0, w), gy]];
				for (let k = 1; k < 5; k++) points.push([gx + between(0, w), gy + (h * k) / 4]);
				stroke(points, { w: 0.5, o: 0.25, j: 2, passes: 1, step: 10 });
			}
		}
	}
	for (let gx = x + side; gx < x + width; gx += side) line(gx, y, gx, y + height, { w: 0.7, o: 0.4, passes: 1, over: 0 });
	for (let gy = y + side; gy < y + height; gy += side) line(x, gy, x + width, gy, { w: 0.7, o: 0.4, passes: 1, over: 0 });
}

// Small glazed tiles in a grid
function tiles(x, y, width, height) {
	const side = 30;
	for (let gx = x + side; gx < x + width; gx += side) line(gx, y, gx, y + height, { w: 0.6, o: 0.35, passes: 1, over: 0 });
	for (let gy = y + side; gy < y + height; gy += side) line(x, gy, x + width, gy, { w: 0.6, o: 0.35, passes: 1, over: 0 });
	for (let i = 0; i < (width * height) / 4000; i++) {
		const cx = x + Math.floor(rand() * (width / side)) * side;
		const cy = y + Math.floor(rand() * (height / side)) * side;
		fill(rectShape(cx + 1, cy + 1, Math.min(side, x + width - cx) - 2, Math.min(side, y + height - cy) - 2), PENCIL, 0.07);
	}
}

function sand(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.03);
	for (let i = 0; i < (width * height) / 450; i++) dot(between(x, x + width), between(y, y + height), between(0.4, 0.8), between(0.2, 0.45));
	// Rake marks
	for (let i = 0; i < (width * height) / 30000; i++) {
		const sx = between(x + 20, x + width - 120);
		const sy = between(y + 20, y + height - 30);
		for (let k = 0; k < 4; k++) line(sx, sy + k * 4, sx + between(60, 110), sy + k * 4 + jit(3), { w: 0.4, o: 0.25, passes: 1, j: 1.2 });
	}
	// Dark patches where blood soaked in
	for (let i = 0; i < (width * height) / 80000; i++) {
		const cx = between(x + 40, x + width - 40);
		const cy = between(y + 40, y + height - 40);
		fill(ellipseShape(cx, cy, between(10, 22), between(6, 14)), PENCIL, 0.08);
	}
}

function cobbles(x, y, width, height) {
	for (let gy = y + 7; gy < y + height - 3; gy += 16) {
		for (let gx = x + 6 + (Math.round(gy) % 2) * 7; gx < x + width - 3; gx += 16) {
			circle(gx + jit(1.5), gy + jit(1.5), between(5.5, 7.5), { w: 0.6, o: 0.4, j: 0.6, passes: 1 });
		}
	}
	// The blue paint, a wash over everything
	fill(rectShape(x, y, width, height), PENCIL, 0.05);
}

function grass(x, y, width, height) {
	for (let i = 0; i < (width * height) / 220; i++) {
		const gx = between(x, x + width);
		const gy = between(y, y + height);
		line(gx, gy, gx + jit(2), gy - between(3, 6), { w: 0.5, o: 0.35, passes: 1, over: 0 });
	}
}

function carpet(x, y, width, height) {
	fill(rectShape(x, y, width, height), PAPER);
	fill(rectShape(x, y, width, height), PENCIL, 0.07);
	rect(x, y, width, height, { w: 1, o: 0.7, j: 0.8 });
	rect(x + 7, y + 7, width - 14, height - 14, { w: 0.7, o: 0.5, j: 0.7 });
	hatch(x + 1, y + 1, width - 2, 6, { gap: 3, o: 0.3 });
	hatch(x + 1, y + height - 7, width - 2, 6, { gap: 3, o: 0.3 });
	// A pattern of diamonds down the middle
	const horizontal = width > height;
	const count = Math.max(1, Math.floor((horizontal ? width : height) / 45));
	for (let i = 0; i < count; i++) {
		const t = (i + 0.5) / count;
		const cx = horizontal ? x + width * t : x + width / 2;
		const cy = horizontal ? y + height / 2 : y + height * t;
		const r = Math.min(14, (horizontal ? height : width) / 4);
		stroke(
			[
				[cx, cy - r],
				[cx + r, cy],
				[cx, cy + r],
				[cx - r, cy]
			],
			{ w: 0.7, o: 0.5, j: 0.5, closed: true }
		);
	}
}

// A raised platform: shaded edge and steps
function dais(x, y, width, height) {
	fill(rectShape(x, y, width, height), PAPER);
	fill(rectShape(x, y, width, height), PENCIL, 0.05);
	rect(x, y, width, height, { w: 1.3, o: 0.8, passes: 3 });
	rect(x + 8, y + 8, width - 16, height - 16, { w: 0.7, o: 0.5 });
	hatch(x, y + height, width, 7, { gap: 2.5, o: 0.45 });
}

// The stands: rising tiers, each a step
function tiers(x, y, width, height) {
	flagstones(x, y, width, height);
	for (let gy = y + 40; gy < y + height; gy += 80) hatch(x, gy, width, 6, { gap: 3, o: 0.3 });
}

function sawdust(x, y, width, height) {
	for (let i = 0; i < (width * height) / 60; i++) {
		const sx = between(x, x + width);
		const sy = between(y, y + height);
		const a = rand() * Math.PI;
		line(sx, sy, sx + Math.cos(a) * 3, sy + Math.sin(a) * 3, { w: 0.5, o: 0.35, passes: 1, over: 0 });
	}
}

function floor({ x, y, width, height, kind }) {
	if (kind === 'boards') boards(x, y, width, height);
	else if (kind === 'deck') boards(x, y, width, height, [14, 18]);
	else if (kind === 'flagstones') flagstones(x, y, width, height);
	else if (kind === 'marble') marble(x, y, width, height);
	else if (kind === 'tiles') tiles(x, y, width, height);
	else if (kind === 'sand') sand(x, y, width, height);
	else if (kind === 'cobbles') cobbles(x, y, width, height);
	else if (kind === 'grass') grass(x, y, width, height);
	else if (kind === 'carpet') carpet(x, y, width, height);
	else if (kind === 'dais') dais(x, y, width, height);
	else if (kind === 'tiers') tiers(x, y, width, height);
	else if (kind === 'sawdust') sawdust(x, y, width, height);
	else throw new Error(`No floor of kind ${kind}`);
}

// --- Walls and doors

function wallBand({ from, to }) {
	const horizontal = from.y === to.y;
	const [x1, x2] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
	const [y1, y2] = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
	const half = 5;
	const box = horizontal ? [x1 - half, y1 - half, x2 - x1 + 2 * half, 2 * half] : [x1 - half, y1 - half, 2 * half, y2 - y1 + 2 * half];
	fill(rectShape(...box), PAPER);
	fill(rectShape(...box), PENCIL, 0.18);
	hatch(...box, { gap: 2.5, o: 0.55 });
	if (horizontal) {
		line(x1, y1 - half, x2, y1 - half, { w: 1.2, o: 0.85 });
		line(x1, y1 + half, x2, y1 + half, { w: 1.2, o: 0.85 });
	} else {
		line(x1 - half, y1, x1 - half, y2, { w: 1.2, o: 0.85 });
		line(x1 + half, y1, x1 + half, y2, { w: 1.2, o: 0.85 });
	}
}

function door({ from, to, state }) {
	const horizontal = from.y === to.y;
	const length = horizontal ? Math.abs(to.x - from.x) : Math.abs(to.y - from.y);
	const x = Math.min(from.x, to.x);
	const y = Math.min(from.y, to.y);
	if (state === 'open') {
		// The leaf swung back against the jamb, and the sill
		if (horizontal) {
			line(x, y, x, y + length * 0.8, { w: 2, o: 0.75 });
			line(x, y, x + length, y, { w: 0.6, o: 0.4, passes: 1 });
		} else {
			line(x, y, x + length * 0.8, y, { w: 2, o: 0.75 });
			line(x, y, x, y + length, { w: 0.6, o: 0.4, passes: 1 });
		}
		return;
	}
	const box = horizontal ? [x, y - 4, length, 8] : [x - 4, y, 8, length];
	fill(rectShape(...box), PAPER);
	fill(rectShape(...box), PENCIL, 0.1);
	rect(...box, { w: 1.2, o: 0.85 });
	for (let k = 10; k < length - 4; k += between(9, 13)) {
		if (horizontal) line(x + k, y - 4, x + k, y + 4, { w: 0.6, o: 0.5, passes: 1, over: 0 });
		else line(x - 4, y + k, x + 4, y + k, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
}

// --- Objects, drawn by what their id says they are

const isBox = (o) => o.width !== undefined;
const has = (name, ...words) => words.some((w) => name.includes(w));

function shadowBox(x, y, w, h) {
	hatch(x + 4, y + h, w, 6, { gap: 2.5, o: 0.45 });
	hatch(x + w, y + 4, 6, h, { gap: 2.5, o: 0.45 });
}
function shadowCircle(cx, cy, r) {
	hatch(cx - r, cy - r + 4, 2 * r + 6, 2 * r + 4, { shape: circleShape(cx + 4, cy + 5, r), gap: 2.5, o: 0.45 });
}

function plainBox(x, y, w, h, tone = 0.05) {
	shadowBox(x, y, w, h);
	fill(rectShape(x, y, w, h), PAPER);
	fill(rectShape(x, y, w, h), PENCIL, tone);
	rect(x + 0.5, y + 0.5, w - 1, h - 1, { w: 1.3, o: 0.85, j: 0.5, passes: 3 });
}

function plainCircle(cx, cy, r, tone = 0.05) {
	shadowCircle(cx, cy, r);
	fill(circleShape(cx, cy, r), PAPER);
	fill(circleShape(cx, cy, r), PENCIL, tone);
	circle(cx, cy, r - 0.5, { w: 1.3, o: 0.85, j: 0.6, passes: 3 });
}

function table(o) {
	if (isBox(o)) {
		const { x, y, w, h } = boxOf(o);
		plainBox(x, y, w, h);
		const along = w > h;
		for (let k = 1; k < 4; k++) {
			if (along) line(x + 4, y + (h * k) / 4, x + w - 4, y + (h * k) / 4, { w: 0.5, o: 0.35, passes: 1, over: 0 });
			else line(x + (w * k) / 4, y + 4, x + (w * k) / 4, y + h - 4, { w: 0.5, o: 0.35, passes: 1, over: 0 });
		}
		things(x + 8, y + 6, w - 16, h - 12, Math.round((w * h) / 1500));
		return;
	}
	const { center, radius: r } = o;
	plainCircle(center.x, center.y, r);
	circle(center.x, center.y, r - 4, { w: 0.6, o: 0.5, j: 0.5, passes: 1 });
	// Chairs around it
	for (let k = 0; k < 4; k++) {
		const a = (k * Math.PI) / 2 + 0.6;
		const cx = center.x + Math.cos(a) * (r + 9);
		const cy = center.y + Math.sin(a) * (r + 9);
		fill(circleShape(cx, cy, 7), PAPER);
		circle(cx, cy, 7, { w: 0.9, o: 0.7, j: 0.3, passes: 1 });
	}
	things(center.x - r / 2, center.y - r / 2, r, r, 3);
}

// Cups, plates and candles scattered on a top
function things(x, y, w, h, count) {
	for (let i = 0; i < count; i++) {
		const cx = between(x, x + w);
		const cy = between(y, y + h);
		const r = between(2.5, 5);
		fill(circleShape(cx, cy, r), PAPER);
		circle(cx, cy, r, { w: 0.8, o: 0.75, j: 0.3, passes: 1 });
		if (rand() < 0.5) dot(cx, cy, 1, 0.7);
	}
}

function boxOf(o) {
	return { x: o.center.x - o.width / 2, y: o.center.y - o.height / 2, w: o.width, h: o.height };
}

function counter(o) {
	const { x, y, w, h } = boxOf(o);
	plainBox(x, y, w, h, 0.06);
	rect(x + 5, y + 5, w - 10, h - 10, { w: 0.7, o: 0.55, passes: 1 });
	things(x + 8, y + 8, w - 16, h - 16, Math.max(3, Math.round((w * h) / 1200)));
}

function shelves(o) {
	const { x, y, w, h } = boxOf(o);
	plainBox(x, y, w, h, 0.08);
	const along = w > h;
	const length = along ? w : h;
	const depth = along ? h : w;
	for (let k = 4; k < length - 3; k += between(3, 6)) {
		const d = between(depth * 0.4, depth * 0.85);
		if (along) line(x + k, y + 3, x + k, y + 3 + d, { w: 0.6, o: 0.6, passes: 1, over: 0 });
		else line(x + 3, y + k, x + 3 + d, y + k, { w: 0.6, o: 0.6, passes: 1, over: 0 });
	}
}

function barrel(o) {
	const { center: c, radius: r } = o;
	plainCircle(c.x, c.y, r, 0.07);
	circle(c.x, c.y, r - 3, { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
	for (const off of [-0.45, 0, 0.45]) {
		const half = Math.sqrt(1 - off * off) * (r - 3);
		line(c.x + off * (r - 3), c.y - half, c.x + off * (r - 3), c.y + half, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
}

function chest(o) {
	const r = o.radius ?? Math.min(o.width, o.height) / 2;
	const w = r * 2;
	const h = r * 1.4;
	const x = o.center.x - w / 2;
	const y = o.center.y - h / 2;
	plainBox(x, y, w, h, 0.1);
	line(x, y + h * 0.35, x + w, y + h * 0.35, { w: 1, o: 0.8, passes: 1 });
	for (const k of [0.2, 0.8]) line(x + w * k, y, x + w * k, y + h, { w: 1.4, o: 0.7, passes: 1, over: 0 });
	dot(o.center.x, y + h * 0.5, 1.8, 0.9);
}

function column(o) {
	const { center: c, radius: r } = o;
	plainCircle(c.x, c.y, r, 0.1);
	circle(c.x, c.y, r * 0.7, { w: 0.8, o: 0.6, j: 0.4, passes: 1 });
	hatch(c.x - r, c.y, 2 * r, r, { shape: circleShape(c.x, c.y, r), gap: 2.5, o: 0.35 });
}

function statue(o) {
	const { center: c, radius: r } = o;
	plainCircle(c.x, c.y, r, 0.04);
	rect(c.x - r * 0.75, c.y - r * 0.75, r * 1.5, r * 1.5, { w: 0.8, o: 0.6, passes: 1 });
	// A figure seen from above: head and shoulders
	fill(ellipseShape(c.x, c.y + 2, r * 0.5, r * 0.3), PAPER);
	circle(c.x, c.y + 2, r * 0.4, { w: 0.9, o: 0.8, j: 0.6, passes: 1 });
	fill(circleShape(c.x, c.y - 1, r * 0.22), PAPER);
	circle(c.x, c.y - 1, r * 0.22, { w: 1, o: 0.85, j: 0.2, passes: 1 });
}

function pool(o) {
	const { center: c, radius: r } = o;
	fill(circleShape(c.x, c.y, r), PAPER);
	circle(c.x, c.y, r, { w: 1.5, o: 0.85, j: 0.6, passes: 3 });
	circle(c.x, c.y, r - 6, { w: 0.8, o: 0.6, j: 0.5, passes: 1 });
	fill(circleShape(c.x, c.y, r - 6), PENCIL, 0.06);
	for (let k = 0.3; k < 0.9; k += 0.2) circle(c.x + jit(4), c.y + jit(4), (r - 6) * k, { w: 0.4, o: 0.3, j: 1.2, passes: 1, from: rand() * 6, sweep: 2.5 });
}

function fire(o) {
	if (isBox(o)) {
		const { x, y, w, h } = boxOf(o);
		plainBox(x, y, w, h, 0.12);
		const inner = [x + w * 0.25, y + h * 0.25, w * 0.5, h * 0.5];
		fill(rectShape(...inner), PENCIL, 0.25);
		hatch(...inner, { gap: 2, o: 0.6 });
		return;
	}
	const { center: c, radius: r } = o;
	plainCircle(c.x, c.y, r, 0.12);
	for (let k = 0; k < 10; k++) {
		const a = (k / 10) * Math.PI * 2;
		line(c.x + Math.cos(a) * r * 0.55, c.y + Math.sin(a) * r * 0.55, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
	fill(circleShape(c.x, c.y, r * 0.45), PENCIL, 0.3);
	hatch(c.x - r * 0.45, c.y - r * 0.45, r * 0.9, r * 0.9, { shape: circleShape(c.x, c.y, r * 0.45), gap: 2, o: 0.6 });
}

function seat(o) {
	if (isBox(o)) {
		const { x, y, w, h } = boxOf(o);
		plainBox(x, y, w, h, 0.08);
		rect(x + 4, y + 4, w - 8, h - 8, { w: 0.6, o: 0.5, passes: 1 });
		const along = w > h;
		const n = Math.max(1, Math.round((along ? w : h) / 45));
		for (let k = 1; k < n; k++) {
			if (along) line(x + (w * k) / n, y + 3, x + (w * k) / n, y + h - 3, { w: 0.6, o: 0.5, passes: 1, over: 0 });
			else line(x + 3, y + (h * k) / n, x + w - 3, y + (h * k) / n, { w: 0.6, o: 0.5, passes: 1, over: 0 });
		}
		return;
	}
	const { center: c, radius: r } = o;
	plainCircle(c.x, c.y, r, 0.08);
	circle(c.x, c.y, r * 0.6, { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
}

function roses(o) {
	const { x, y, w, h } = boxOf(o);
	plainBox(x, y, w, h, 0.03);
	for (let i = 0; i < (w * h) / 60; i++) {
		const cx = between(x + 5, x + w - 5);
		const cy = between(y + 5, y + h - 5);
		const r = between(2.5, 4.5);
		circle(cx, cy, r, { w: 0.6, o: 0.7, j: 0.6, passes: 1 });
		if (rand() < 0.5) circle(cx, cy, r * 0.4, { w: 0.5, o: 0.6, j: 0.3, passes: 1 });
	}
}

function harp(o) {
	const { center: c, radius: r } = o;
	shadowCircle(c.x, c.y, r * 0.8);
	stroke(
		[
			[c.x - r * 0.6, c.y + r * 0.7],
			[c.x - r * 0.7, c.y - r * 0.6],
			[c.x + r * 0.2, c.y - r * 0.8],
			[c.x + r * 0.7, c.y - r * 0.2],
			[c.x + r * 0.5, c.y + r * 0.7]
		],
		{ w: 2, o: 0.9, j: 0.4, step: 40 }
	);
	line(c.x - r * 0.6, c.y + r * 0.7, c.x + r * 0.5, c.y + r * 0.7, { w: 1.6, o: 0.85 });
	for (let k = 1; k < 8; k++) {
		const sx = c.x - r * 0.6 + (r * 1.1 * k) / 8;
		line(sx, c.y + r * 0.7, sx, c.y - r * 0.55 + Math.abs(k - 3) * 2, { w: 0.4, o: 0.6, passes: 1, over: 0 });
	}
	// Notes in the air
	for (let k = 0; k < 3; k++) dot(c.x + between(r, r * 1.8), c.y - between(0, r * 1.2), 1.4, 0.6);
}

function wheel(o) {
	const { center: c, radius: r } = o;
	shadowCircle(c.x, c.y, r * 0.8);
	circle(c.x, c.y, r * 0.75, { w: 1.4, o: 0.85, j: 0.4 });
	circle(c.x, c.y, r * 0.2, { w: 1, o: 0.85, j: 0.2 });
	for (let k = 0; k < 8; k++) {
		const a = (k / 8) * Math.PI * 2;
		line(c.x, c.y, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, { w: 1, o: 0.8, passes: 1 });
	}
}

function anchor(o) {
	const { center: c, radius: r } = o;
	line(c.x, c.y - r, c.x, c.y + r * 0.7, { w: 2.2, o: 0.85 });
	line(c.x - r * 0.4, c.y - r * 0.6, c.x + r * 0.4, c.y - r * 0.6, { w: 1.8, o: 0.85 });
	circle(c.x, c.y - r * 0.9, 3, { w: 1, o: 0.85, j: 0.2, passes: 1 });
	stroke(
		[
			[c.x - r * 0.8, c.y + r * 0.2],
			[c.x - r * 0.5, c.y + r * 0.75],
			[c.x, c.y + r * 0.85],
			[c.x + r * 0.5, c.y + r * 0.75],
			[c.x + r * 0.8, c.y + r * 0.2]
		],
		{ w: 1.8, o: 0.85, j: 0.4, step: 40 }
	);
	circle(c.x + r * 0.9, c.y + r * 0.3, r * 0.35, { w: 0.7, o: 0.6, j: 0.6 });
}

function dummy(o) {
	const { center: c, radius: r } = o;
	line(c.x - r, c.y, c.x + r, c.y, { w: 2, o: 0.8 });
	plainCircle(c.x, c.y, r * 0.55, 0.1);
	pebbles(c.x - r, c.y - r, 2 * r, 2 * r, 6);
}

function tank(o) {
	const { x, y, w, h } = boxOf(o);
	plainBox(x, y, w, h, 0.02);
	for (let k = 0; k < 4; k++) circle(between(x + 8, x + w - 8), between(y + 6, y + h - 6), between(3, 5), { w: 0.7, o: 0.7, j: 0.8, passes: 1 });
	stroke(
		[
			[x + 4, y + h * 0.4],
			[x + w * 0.3, y + h * 0.3],
			[x + w * 0.6, y + h * 0.45],
			[x + w - 4, y + h * 0.35]
		],
		{ w: 0.5, o: 0.4, j: 0.6, passes: 1, step: 40 }
	);
}

function bed(o) {
	const { x, y, w, h } = boxOf(o);
	plainBox(x, y, w, h, 0.03);
	rect(x + w - 22, y + 6, 16, h - 12, { w: 0.8, o: 0.6, passes: 1 });
	hatch(x + 4, y + 4, w - 30, h - 8, { gap: 5, o: 0.2 });
}

function generic(o) {
	if (isBox(o)) {
		const { x, y, w, h } = boxOf(o);
		plainBox(x, y, w, h);
		rect(x + 4, y + 4, w - 8, h - 8, { w: 0.6, o: 0.5, passes: 1 });
	} else {
		plainCircle(o.center.x, o.center.y, o.radius);
		circle(o.center.x, o.center.y, o.radius * 0.6, { w: 0.6, o: 0.5, j: 0.4, passes: 1 });
	}
}

function object(o, id) {
	const name = o.id.slice(id.length + 1);
	if (has(name, 'harpsichord')) return counter(o);
	if (has(name, 'harp')) return harp(o);
	if (has(name, 'wheel')) return wheel(o);
	if (has(name, 'anchor')) return anchor(o);
	if (has(name, 'tank')) return tank(o);
	if (has(name, 'bed')) return bed(o);
	if (has(name, 'roses')) return roses(o);
	if (has(name, 'pool', 'font', 'dolphin')) return pool(o);
	if (has(name, 'hearth', 'oven', 'furnace')) return fire(o);
	if (has(name, 'statue')) return statue(o);
	if (has(name, 'column')) return column(o);
	if (has(name, 'dummy', 'quintain')) return dummy(o);
	if (has(name, 'crates')) return crate(o.center.x, o.center.y, Math.min(o.width, o.height) / 2 - 2, 4);
	if (has(name, 'barrel', 'cask', 'larder', 'cullet', 'urn')) return barrel(o);
	if (has(name, 'painted-door', 'false-prize')) return generic(o);
	if (has(name, 'chest', 'strongbox', 'returns', 'prize', 'offerings')) return chest(o);
	if (has(name, 'shelves', 'case', 'rack', 'wardrobe', 'cabinet', 'parcels')) return shelves(o);
	// The glassblower's and the jeweller's benches are work tops, the others seats
	if (name === 'bench' && has(id, 'glass', 'gems')) return counter(o);
	if (has(name, 'couch', 'armchair', 'bench', 'pew')) return seat(o);
	if (has(name, 'table', 'display', 'desk')) return table(o);
	if (has(name, 'bar', 'counter', 'booth', 'vanity', 'altar', 'tilt', 'odds', 'bench')) return counter(o);
	return generic(o);
}

// --- Each place

async function draw(id, seed, server) {
	const { map, floors } = await server.ssrLoadModule(`/src/lib/mockSources/level/waterdeep/places/${id}/map.ts`);
	const area = { x: 0, y: 0, width: map.width, height: map.height };
	// Drawn on the floors only, a little past them so the walls on their edges show whole
	const pad = 7;
	begin(
		area,
		seed,
		floors.map((f) => ({ x: f.x - pad, y: f.y - pad, width: f.width + 2 * pad, height: f.height + 2 * pad }))
	);
	for (const f of floors.filter((f) => f.kind !== 'carpet' && f.kind !== 'dais')) floor(f);
	for (const f of floors.filter((f) => f.kind === 'carpet' || f.kind === 'dais')) floor(f);
	for (const w of map.walls) wallBand(w);
	for (const d of map.doors) door(d);
	for (const o of map.objects) object(o, id);
	save(`maps/waterdeep/places/${id}`);
}

const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	const wanted = process.argv.slice(2);
	for (const [index, id] of PLACES.entries()) if (!wanted.length || wanted.includes(id)) await draw(id, 101 + index * 17, server);
} finally {
	await server.close();
}
