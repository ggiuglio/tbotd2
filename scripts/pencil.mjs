// Pencil sketch drawing for the map backgrounds, the character tokens and the items, shared by the draw-*.mjs scripts:
// shaky lines gone over more than once, hatched shading and smudges of graphite, written out as an SVG
// in static. Backgrounds are in map pixels, tokens and items in a box of 100. The random is seeded, so a picture comes out the same every time
import { mkdirSync, writeFileSync } from 'node:fs';

export const PENCIL = '#2b2b30';
export const PAPER = '#f6f3ec';

let seed = 1;
export function rand() {
	seed = (seed + 0x6d2b79f5) | 0;
	let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const jit = (amount) => (rand() * 2 - 1) * amount;
export const between = (min, max) => min + rand() * (max - min);
export const f = (n) => n.toFixed(1);

const defs = [];
const out = [];
let clips = 0;
let box;
// What is drawn on: outside these shapes the picture is blank
let clipShapes;
// Whether the picture is on its own sheet of paper, or only the lines, to lay over the page it is shown on
let onPaper = true;

// One pencil stroke through the points, rounded off at each of them
export function emit(points, width, opacity) {
	let d = `M${f(points[0][0])} ${f(points[0][1])}`;
	for (let i = 1; i < points.length - 1; i++) {
		const [x, y] = points[i];
		const [nx, ny] = points[i + 1];
		d += `Q${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
	}
	const [lx, ly] = points[points.length - 1];
	d += `L${f(lx)} ${f(ly)}`;
	out.push(
		`<path d="${d}" stroke-width="${(width * between(0.8, 1.2)).toFixed(2)}" stroke-opacity="${(opacity * between(0.75, 1)).toFixed(2)}"/>`
	);
}

// A hand-drawn line through the points: shaky, and gone over more than once
export function stroke(points, { w = 1, o = 0.7, j = 0.7, passes = 2, step = 14, closed = false } = {}) {
	const corners = closed ? [...points, points[0]] : points;
	for (let pass = 0; pass < passes; pass++) {
		const shaky = [];
		for (let i = 0; i < corners.length - 1; i++) {
			const [x1, y1] = corners[i];
			const [x2, y2] = corners[i + 1];
			const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
			for (let s = i === 0 ? 0 : 1; s <= steps; s++) {
				const t = s / steps;
				shaky.push([x1 + (x2 - x1) * t + jit(j), y1 + (y2 - y1) * t + jit(j)]);
			}
		}
		emit(shaky, w, o);
	}
}

// A straight line that overshoots its ends a little, as a quick hand does
export function line(x1, y1, x2, y2, options = {}) {
	const length = Math.hypot(x2 - x1, y2 - y1) || 1;
	const over = options.over ?? 1.5;
	const ux = (x2 - x1) / length;
	const uy = (y2 - y1) / length;
	const a = rand() * over;
	const b = rand() * over;
	stroke(
		[
			[x1 - ux * a, y1 - uy * a],
			[x2 + ux * b, y2 + uy * b]
		],
		options
	);
}

export function rect(x, y, width, height, options = {}) {
	line(x, y, x + width, y, options);
	line(x + width, y, x + width, y + height, options);
	line(x + width, y + height, x, y + height, options);
	line(x, y + height, x, y, options);
}

// Goes around a bit more than once, so the ends overlap
export function circle(cx, cy, r, { w = 1, o = 0.7, j = 0.6, passes = 2, from = 0, sweep = Math.PI * 2 } = {}) {
	for (let pass = 0; pass < passes; pass++) {
		const full = sweep >= Math.PI * 2;
		const start = full ? rand() * Math.PI * 2 : from;
		const turn = full ? sweep * between(1.03, 1.12) : sweep;
		const steps = Math.max(6, Math.ceil((r * turn) / 7));
		const points = [];
		for (let s = 0; s <= steps; s++) {
			const angle = start + (turn * s) / steps;
			const radius = r + jit(j);
			points.push([cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius]);
		}
		emit(points, w, o);
	}
}

export function dot(x, y, r = 0.9, o = 0.7) {
	out.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${PENCIL}" fill-opacity="${o}" stroke="none"/>`);
}

// A flat tone: paper to rub out what is underneath, or a smudge of graphite
export function fill(shape, color, opacity = 1) {
	out.push(shape.replace('/>', ` fill="${color}" fill-opacity="${opacity}" stroke="none"/>`));
}
export const rectShape = (x, y, width, height, turn = 0) =>
	`<rect x="${f(x)}" y="${f(y)}" width="${f(width)}" height="${f(height)}"${
		turn ? ` transform="rotate(${turn} ${f(x + width / 2)} ${f(y + height / 2)})"` : ''
	}/>`;
export const circleShape = (cx, cy, r) => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}"/>`;
export const ellipseShape = (cx, cy, rx, ry) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}"/>`;

// Shading: slanted lines over the box, kept inside the shape when one is given
export function hatch(x, y, width, height, { angle = 45, gap = 4, shape, w = 0.7, o = 0.4, j = 0.5 } = {}) {
	if (shape) {
		const id = `c${clips++}`;
		defs.push(`<clipPath id="${id}">${shape}</clipPath>`);
		out.push(`<g clip-path="url(#${id})">`);
	}
	const radians = (angle * Math.PI) / 180;
	const ux = Math.cos(radians);
	const uy = Math.sin(radians);
	const cx = x + width / 2;
	const cy = y + height / 2;
	const reach = Math.hypot(width, height) / 2;
	for (let d = -reach; d <= reach; d += gap * between(0.75, 1.25)) {
		// The line across the middle, shifted sideways, then cut to the box
		const px = cx - uy * d;
		const py = cy + ux * d;
		let enter = -reach;
		let leave = reach;
		for (const [from, delta, min, max] of [
			[px, ux, x, x + width],
			[py, uy, y, y + height]
		]) {
			if (Math.abs(delta) < 1e-9) {
				if (from < min || from > max) enter = Infinity;
				continue;
			}
			const t1 = (min - from) / delta;
			const t2 = (max - from) / delta;
			enter = Math.max(enter, Math.min(t1, t2));
			leave = Math.min(leave, Math.max(t1, t2));
		}
		if (enter >= leave) continue;
		line(px + ux * enter, py + uy * enter, px + ux * leave, py + uy * leave, { w, o, j, passes: 1, over: 0.5 });
	}
	if (shape) out.push('</g>');
}

// Starts a new picture over the box; only the areas inside it are drawn on, the whole box when left out
export function begin(pictureBox, pictureSeed, pictureAreas = [pictureBox]) {
	start(pictureBox, pictureSeed, pictureAreas.map((area) => rectShape(area.x, area.y, area.width, area.height)));
}

// Starts a new round picture: a disc filling the box, e.g. a token
export function beginRound(pictureBox, pictureSeed) {
	const r = pictureBox.width / 2;
	start(pictureBox, pictureSeed, [circleShape(pictureBox.x + r, pictureBox.y + r, r - 0.5)]);
}

// Starts a new picture with nothing behind it: only what is drawn shows, e.g. an item
export function beginBare(pictureBox, pictureSeed) {
	start(pictureBox, pictureSeed, [rectShape(pictureBox.x, pictureBox.y, pictureBox.width, pictureBox.height)], false);
}

function start(pictureBox, pictureSeed, shapes, paper = true) {
	box = pictureBox;
	clipShapes = shapes;
	onPaper = paper;
	seed = pictureSeed;
	defs.length = 0;
	out.length = 0;
	clips = 0;
	if (paper) for (const shape of clipShapes) fill(shape, PAPER);
}

// Anything the helpers do not cover, as SVG
export function raw(svg) {
	out.push(svg);
}

// Writes the picture to static, e.g. 'maps/inn' to static/maps/inn.svg, under a grain of paper when it is on paper
export function save(name) {
	const grainFilter = onPaper
		? `<filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 0.17 0 0 0 0 0.17 0 0 0 0 0.19 0.55 0 0 0 -0.2"/></filter>\n`
		: '';
	const grain = onPaper ? `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" filter="url(#grain)"/>\n` : '';
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.width} ${box.height}" width="${box.width}" height="${box.height}">
<defs>
${grainFilter}<clipPath id="areas">${clipShapes.join('')}</clipPath>
${defs.join('\n')}
</defs>
<g clip-path="url(#areas)">
<g fill="none" stroke="${PENCIL}" stroke-linecap="round" stroke-linejoin="round">
${out.join('\n')}
</g>
${grain}</g>
</svg>
`;
	const file = new URL(`../static/${name}.svg`, import.meta.url);
	mkdirSync(new URL('.', file), { recursive: true });
	writeFileSync(file, svg);
	console.log(`${file.pathname}: ${(svg.length / 1024).toFixed(0)} KB`);
}

// --- Portraits and things in a box of 100: the lines are heavy and the shapes plain, so they still read when shown small

export const INK = { w: 3, o: 0.9, j: 0.8, passes: 2, step: 10 };
export const THIN = { w: 1.6, o: 0.75, j: 0.6, passes: 1, step: 10 };

// The outline as a closed SVG path, rounded the way stroke() rounds it
export function pathShape(points, step = INK.step) {
	const dense = [];
	const closed = [...points, points[0]];
	for (let i = 0; i < closed.length - 1; i++) {
		const [x1, y1] = closed[i];
		const [x2, y2] = closed[i + 1];
		const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step));
		for (let s = i === 0 ? 0 : 1; s <= steps; s++) dense.push([x1 + ((x2 - x1) * s) / steps, y1 + ((y2 - y1) * s) / steps]);
	}
	let d = `M${dense[0][0].toFixed(1)} ${dense[0][1].toFixed(1)}`;
	for (let i = 1; i < dense.length - 1; i++) {
		const [x, y] = dense[i];
		const [nx, ny] = dense[i + 1];
		d += `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)} ${((y + ny) / 2).toFixed(1)}`;
	}
	return `<path d="${d}Z"/>`;
}

// A solid shape: paper, a tone of graphite over it, and its outline. Returns the shape, to shade inside it
export function blob(points, tone = 0, options = {}) {
	const shape = pathShape(points);
	fill(shape, PAPER);
	if (tone) fill(shape, PENCIL, tone);
	stroke(points, { ...INK, closed: true, ...options });
	return shape;
}

export function disc(cx, cy, r, tone = 0, options = {}) {
	fill(circleShape(cx, cy, r), PAPER);
	if (tone) fill(circleShape(cx, cy, r), PENCIL, tone);
	circle(cx, cy, r, { w: INK.w, o: INK.o, j: 0.6, ...options });
}

// Hatching inside a shape, over the box given
export function shade(shape, x, y, width, height, options = {}) {
	hatch(x, y, width, height, { shape, gap: 4, w: 1.2, o: 0.5, j: 0.6, ...options });
}

export function curve(points, options = {}) {
	stroke(points, { ...INK, step: 40, ...options });
}

// --- Things more than one room has

// Turns offsets from a center by the degrees into points on the map
export function turned(cx, cy, degrees) {
	const radians = (degrees * Math.PI) / 180;
	return (dx, dy) => [cx + dx * Math.cos(radians) - dy * Math.sin(radians), cy + dx * Math.sin(radians) + dy * Math.cos(radians)];
}

export function crack(x, y, length, angle = rand() * Math.PI * 2, options = {}) {
	const points = [[x, y]];
	for (let walked = 0; walked < length; walked += 6) {
		angle += jit(0.7);
		const [px, py] = points[points.length - 1];
		points.push([px + Math.cos(angle) * 6, py + Math.sin(angle) * 6]);
	}
	stroke(points, { w: 0.8, o: 0.6, j: 0.3, passes: 1, step: 40, ...options });
}

export function pebbles(x, y, width, height, count) {
	for (let i = 0; i < count; i++) {
		circle(between(x, x + width), between(y, y + height), between(1, 3.2), { w: 0.7, o: 0.5, j: 0.4, passes: 1 });
	}
}

// A floor of stone slabs in rows, some darker, cracked or chipped
export function flagstones(x, y, width, height) {
	const bottom = y + height;
	for (let row = y; row < bottom; ) {
		const tall = bottom - row < 65 ? bottom - row : between(38, 50);
		if (row > y) line(x, row, x + width, row, { w: 0.9, o: 0.5, j: 0.7 });
		for (let sx = x - between(0, 50); sx < x + width; ) {
			const wide = between(45, 95);
			const left = Math.max(sx, x);
			const right = Math.min(sx + wide, x + width);
			if (sx > x) line(sx, row, sx, row + tall, { w: 0.9, o: 0.5, passes: 1, over: 0 });
			if (right - left > 16) {
				if (rand() < 0.45) fill(rectShape(left + 1, row + 1, right - left - 2, tall - 2), PENCIL, between(0.02, 0.07));
				if (rand() < 0.2) crack(between(left + 8, right - 8), between(row + 8, row + tall - 8), between(10, 22));
				if (rand() < 0.3) hatch(left + 1, row + tall - 6, between(8, 20), 5, { gap: 2.5, o: 0.25 });
				if (rand() < 0.4) for (let i = 0; i < 3; i++) dot(between(left + 3, right - 3), between(row + 3, row + tall - 3), 0.7, 0.4);
			}
			sx += wide;
		}
		row += tall;
	}
}

// A floor of bare rock: wandering lines, pebbles, cracks and patches of grit
export function caveFloor(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.035);
	const clampX = (value) => Math.max(x + 4, Math.min(x + width - 4, value));
	const clampY = (value) => Math.max(y + 4, Math.min(y + height - 4, value));
	const size = (width * height) / 10000;
	for (let i = 0; i < size * 0.9; i++) {
		let heading = rand() * Math.PI * 2;
		const points = [[between(x, x + width), between(y, y + height)]];
		for (let s = between(6, 14); s > 0; s--) {
			heading += jit(0.4);
			const [px, py] = points[points.length - 1];
			points.push([clampX(px + Math.cos(heading) * 14), clampY(py + Math.sin(heading) * 14)]);
		}
		stroke(points, { w: 0.6, o: 0.24, j: 0.8, passes: 1, step: 40 });
	}
	pebbles(x + 12, y + 12, width - 24, height - 24, size * 2.4);
	for (let i = 0; i < size * 0.25; i++) crack(between(x + 30, x + width - 30), between(y + 30, y + height - 30), between(18, 45));
	for (let i = 0; i < size * 0.45; i++) {
		const cx = between(x + 25, x + width - 25);
		const cy = between(y + 25, y + height - 25);
		for (let d = 0; d < 22; d++) dot(cx + jit(18) * rand(), cy + jit(14) * rand(), 0.6, 0.35);
	}
}

// Steps going down, darker the deeper they go: south or east
export function steps(x, y, width, height, down) {
	const length = down === 'south' ? height : width;
	const count = Math.round(length / 18);
	for (let k = 0; k < count; k++) {
		const from = (k * length) / count;
		const deep = length / count;
		if (down === 'south') {
			fill(rectShape(x, y + from, width, deep), PENCIL, 0.02 * k);
			if (k > 0) line(x, y + from, x + width, y + from, { w: 1.1, o: 0.75, j: 0.5 });
			hatch(x, y + from, width, 5, { gap: 2.5, o: 0.25 + 0.03 * k });
		} else {
			fill(rectShape(x + from, y, deep, height), PENCIL, 0.02 * k);
			if (k > 0) line(x + from, y, x + from, y + height, { w: 1.1, o: 0.75, j: 0.5 });
			hatch(x + from, y, 5, height, { gap: 2.5, o: 0.25 + 0.03 * k });
		}
	}
}

// The rough edge of a cave wall, from one end of the wall to the other, bulging into the room
// (nx, ny point into it), shaded behind
export function rockRim(x1, y1, x2, y2, nx, ny) {
	const length = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / length;
	const uy = (y2 - y1) / length;
	hatch(Math.min(x1, x2, x1 + nx * 10, x2 + nx * 10), Math.min(y1, y2, y1 + ny * 10, y2 + ny * 10), Math.abs(x2 - x1) + Math.abs(nx) * 10, Math.abs(y2 - y1) + Math.abs(ny) * 10, {
		gap: 3,
		o: 0.42
	});
	const points = [[x1 + nx * 5, y1 + ny * 5]];
	for (let along = between(8, 16); along < length - 6; along += between(9, 22)) {
		const depth = between(4, 14);
		points.push([x1 + ux * along + nx * depth, y1 + uy * along + ny * depth]);
		if (rand() < 0.3) {
			const far = depth + between(5, 9);
			circle(x1 + ux * along + nx * far + jit(4), y1 + uy * along + ny * far + jit(4), between(1.5, 3.5), { w: 0.8, o: 0.6, j: 0.5, passes: 1 });
		}
	}
	points.push([x2 + nx * 5, y2 + ny * 5]);
	stroke(points, { w: 1.2, o: 0.8, j: 0.8, step: 7 });
}

// A wall of piled rocks, from one end to the other, on the side (nx, ny) points to
export function piledRocks(x1, y1, x2, y2, nx, ny) {
	const length = Math.hypot(x2 - x1, y2 - y1);
	const ux = (x2 - x1) / length;
	const uy = (y2 - y1) / length;
	for (let along = 4; along < length - 3; ) {
		const r = between(4.5, 8);
		const cx = x1 + ux * (along + r * 0.6) + nx * r * 0.85;
		const cy = y1 + uy * (along + r * 0.6) + ny * r * 0.85;
		if (rand() < 0.4) rock(cx + nx * (r + 3) + jit(2), cy + ny * (r + 3) + jit(2), between(2.5, 4.5));
		rock(cx, cy, r);
		along += r * 1.5;
	}
}

export function rock(cx, cy, r) {
	fill(circleShape(cx, cy, r), PAPER);
	fill(circleShape(cx, cy, r), PENCIL, 0.08);
	circle(cx, cy, r, { w: 1, o: 0.8, j: r * 0.14 });
	hatch(cx - r, cy + r * 0.2, 2 * r, r * 0.8, { shape: circleShape(cx, cy, r), gap: 2.5, o: 0.35 });
}

// A bone seen from above: a shaft with two knobs at each end
export function bone(x, y, length, angle) {
	const ux = Math.cos(angle);
	const uy = Math.sin(angle);
	const ends = [
		[x - (ux * length) / 2, y - (uy * length) / 2],
		[x + (ux * length) / 2, y + (uy * length) / 2]
	];
	for (const [ex, ey] of ends) {
		for (const side of [-1.5, 1.5]) {
			raw(`<circle cx="${f(ex - uy * side)}" cy="${f(ey + ux * side)}" r="1.9" fill="${PAPER}" stroke-width="0.8" stroke-opacity="0.85"/>`);
		}
	}
	const shaft = `x1="${f(ends[0][0])}" y1="${f(ends[0][1])}" x2="${f(ends[1][0])}" y2="${f(ends[1][1])}"`;
	raw(`<line ${shaft} stroke-width="3.4" stroke-opacity="0.85"/>`);
	raw(`<line ${shaft} stroke="${PAPER}" stroke-width="1.9"/>`);
}

// A skull seen from above, its face towards the angle
export function skull(x, y, r, angle) {
	const jx = x + Math.cos(angle) * r * 0.8;
	const jy = y + Math.sin(angle) * r * 0.8;
	fill(circleShape(jx, jy, r * 0.6), PAPER);
	circle(jx, jy, r * 0.6, { w: 0.8, o: 0.8, j: 0.2, passes: 1 });
	fill(circleShape(x, y, r), PAPER);
	circle(x, y, r, { w: 0.9, o: 0.85, j: r * 0.08 });
	for (const side of [-0.6, 0.6]) dot(x + Math.cos(angle + side) * r * 0.5, y + Math.sin(angle + side) * r * 0.5, Math.max(0.6, r * 0.24), 0.85);
}

// A square crate: frame, boards and a brace across
export function crate(cx, cy, half, degrees) {
	const at = turned(cx, cy, degrees);
	const square = (size) => [at(-size, -size), at(size, -size), at(size, size), at(-size, size)];
	fill(rectShape(cx - half, cy - half, 2 * half, 2 * half, degrees), PAPER);
	fill(rectShape(cx - half, cy - half, 2 * half, 2 * half, degrees), PENCIL, 0.07);
	stroke(square(half), { w: 1.3, o: 0.85, j: 0.5, passes: 3, closed: true });
	stroke(square(half - 4), { w: 0.8, o: 0.65, j: 0.4, closed: true });
	stroke([at(-half + 4, -half + 4), at(half - 4, half - 4)], { w: 0.8, o: 0.6, j: 0.4 });
	for (const offset of [-half / 4, half / 4]) stroke([at(offset, -half + 4), at(offset, half - 4)], { w: 0.5, o: 0.35, j: 0.4, passes: 1 });
	for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) dot(...at(dx * (half - 2), dy * (half - 2)), 0.8, 0.85);
}

// A flat smudge on the floor
export function stain(x, y, rx, ry, opacity = 0.08) {
	fill(ellipseShape(x, y, rx, ry), PENCIL, opacity);
	circle(x, y, Math.min(rx, ry) * 0.9, { w: 0.5, o: 0.22, j: Math.min(rx, ry) * 0.25, passes: 1 });
}

// Loose straw or rags: short lines every way inside an oval
export function straw(x, y, rx, ry, count) {
	fill(ellipseShape(x, y, rx, ry), PENCIL, 0.05);
	for (let i = 0; i < count; i++) {
		const angle = rand() * Math.PI * 2;
		const far = Math.sqrt(rand());
		const sx = x + Math.cos(angle) * rx * far;
		const sy = y + Math.sin(angle) * ry * far;
		const lean = rand() * Math.PI;
		const length = between(5, 12);
		line(sx, sy, sx + Math.cos(lean) * length, sy + Math.sin(lean) * length, { w: 0.6, o: 0.5, j: 0.5, passes: 1, over: 0 });
	}
}
