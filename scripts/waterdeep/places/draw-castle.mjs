// Draws the pencil sketches of the places of the Castle Ward under their maps: node scripts/waterdeep/places/draw-castle.mjs [ids...]
// Each place's map.ts (src/lib/mockSources/level/waterdeep/places/<id>/) exports the plan its map is built from: its rooms
// and their floors, the walls, doors and furniture, each piece with how it looks. This reads the plans through Vite
// (for their $lib imports) and draws each to static/maps/waterdeep/places/<id>.svg, so the picture always lines up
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
	raw,
	rand,
	rect,
	rectShape,
	save,
	stain,
	steps,
	stroke,
	turned
} from '../../pencil.mjs';

const PLACES = [
	'yawning-portal',
	'crawling-spider',
	'elfstone-tavern',
	'house-of-gems',
	'map-house',
	'castle-waterdeep',
	'piergeirons-palace',
	'blackstaff-tower',
	'spires-of-the-morning',
	'font-of-knowledge'
];

const polygonShape = (points) => `<polygon points="${points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}"/>`;

let clipCount = 0;
// Draws what the function draws only inside the shape
function clipped(shape, draw) {
	const id = `floor${clipCount++}`;
	raw(`<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">`);
	draw();
	raw('</g>');
}

// --- Floors

function boards(x, y, width, height) {
	const right = x + width;
	const bottom = y + height;
	for (let row = y; row < bottom; ) {
		const tall = between(24, 33);
		if (row > y) line(x, row, right, row, { w: 0.9, o: 0.5, j: 0.6 });
		const end = Math.min(row + tall, bottom);
		for (let bx = x + between(30, 220); bx < right - 20; bx += between(130, 330)) {
			line(bx, row, bx, end, { w: 0.9, o: 0.5, passes: 1, over: 0 });
			for (const side of [-4, 4]) {
				dot(bx + side, row + 5, 0.8, 0.5);
				dot(bx + side, end - 5, 0.8, 0.5);
			}
		}
		for (let i = 0; i < width / 110; i++) {
			const gx = between(x, right - 60);
			const gy = between(row + 4, end - 4);
			line(gx, gy, Math.min(gx + between(30, 160), right), gy + jit(1.5), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
		}
		row += tall;
	}
}

function marble(x, y, width, height, size = 50) {
	for (let row = 0; y + row * size < y + height; row++) {
		for (let col = 0; x + col * size < x + width; col++) {
			const sx = x + col * size;
			const sy = y + row * size;
			if ((row + col) % 2 === 0) fill(rectShape(sx, sy, size, size), PENCIL, 0.06);
			if (rand() < 0.15) {
				// A vein in the stone
				stroke(
					[
						[sx + between(0, size), sy + between(0, 10)],
						[sx + between(10, size - 10), sy + size / 2],
						[sx + between(0, size), sy + size - between(0, 10)]
					],
					{ w: 0.5, o: 0.25, j: 1.5, passes: 1, step: 8 }
				);
			}
		}
	}
	for (let lx = x + size; lx < x + width; lx += size) line(lx, y, lx, y + height, { w: 0.7, o: 0.4, passes: 1, over: 0 });
	for (let ly = y + size; ly < y + height; ly += size) line(x, ly, x + width, ly, { w: 0.7, o: 0.4, passes: 1, over: 0 });
}

function tiles(x, y, width, height) {
	const size = 25;
	for (let lx = x + size; lx < x + width; lx += size) line(lx, y, lx, y + height, { w: 0.6, o: 0.35, passes: 1, over: 0 });
	for (let ly = y + size; ly < y + height; ly += size) line(x, ly, x + width, ly, { w: 0.6, o: 0.35, passes: 1, over: 0 });
	for (let ty = y; ty < y + height; ty += size)
		for (let tx = x; tx < x + width; tx += size) {
			if (rand() < 0.3) fill(rectShape(tx + 1, ty + 1, size - 2, size - 2), PENCIL, between(0.03, 0.08));
			if (rand() < 0.08) dot(tx + size / 2, ty + size / 2, 1.2, 0.4);
		}
}

function cobbles(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.03);
	for (let row = y + 8; row < y + height; row += between(16, 20)) {
		for (let cx = x + between(0, 14); cx < x + width; cx += between(22, 28)) {
			const rx = between(8, 11);
			const ry = between(6, 8);
			circle(cx, row, Math.min(rx, ry) + 1, { w: 0.6, o: 0.4, j: 1.4, passes: 1 });
			if (rand() < 0.2) fill(ellipseShape(cx, row, rx, ry), PENCIL, 0.06);
		}
	}
}

function grass(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.025);
	for (let i = 0; i < (width * height) / 900; i++) {
		const gx = between(x, x + width);
		const gy = between(y, y + height);
		for (let blade = 0; blade < 3; blade++) {
			const lean = jit(0.6) - Math.PI / 2;
			const length = between(4, 8);
			line(gx + blade * 2, gy, gx + blade * 2 + Math.cos(lean) * length, gy + Math.sin(lean) * length, { w: 0.5, o: 0.4, j: 0.3, passes: 1, over: 0 });
		}
	}
}

function floor(kind, x, y, width, height) {
	if (kind === 'boards') boards(x, y, width, height);
	else if (kind === 'flagstones') flagstones(x, y, width, height);
	else if (kind === 'marble') marble(x, y, width, height);
	else if (kind === 'tiles') tiles(x, y, width, height);
	else if (kind === 'cobbles') cobbles(x, y, width, height);
	else if (kind === 'grass') grass(x, y, width, height);
}

// --- Walls and doors

// A wall as a band of stone 10 px thick along its line, shaded
function wallBand(w) {
	const { from, to } = w;
	const length = Math.hypot(to.x - from.x, to.y - from.y);
	if (length < 1) return;
	const ux = (to.x - from.x) / length;
	const uy = (to.y - from.y) / length;
	const nx = -uy * 5;
	const ny = ux * 5;
	// Past the ends by half its thickness, so corners close
	const ax = from.x - ux * 5;
	const ay = from.y - uy * 5;
	const bx = to.x + ux * 5;
	const by = to.y + uy * 5;
	const points = [
		[ax + nx, ay + ny],
		[bx + nx, by + ny],
		[bx - nx, by - ny],
		[ax - nx, ay - ny]
	];
	const shape = polygonShape(points);
	fill(shape, PAPER);
	fill(shape, PENCIL, 0.2);
	const xs = points.map((p) => p[0]);
	const ys = points.map((p) => p[1]);
	hatch(Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), { shape, gap: 2.6, o: 0.55 });
	line(points[0][0], points[0][1], points[1][0], points[1][1], { w: 1.2, o: 0.85, j: 0.6 });
	line(points[3][0], points[3][1], points[2][0], points[2][1], { w: 1.2, o: 0.85, j: 0.6 });
}

function door(d) {
	const length = Math.hypot(d.to.x - d.from.x, d.to.y - d.from.y);
	const ux = (d.to.x - d.from.x) / length;
	const uy = (d.to.y - d.from.y) / length;
	const nx = -uy;
	const ny = ux;
	const at = (along, across) => [d.from.x + ux * along + nx * across, d.from.y + uy * along + ny * across];
	if (d.state === 'open') {
		// The leaf swung back against the jamb, and the arc it swept
		const [hx, hy] = at(0, 0);
		const [ex, ey] = at(0, length * 0.9);
		line(hx, hy, ex, ey, { w: 2, o: 0.75, j: 0.4 });
		circle(hx, hy, length * 0.9, { w: 0.5, o: 0.3, j: 0.6, passes: 1, from: Math.atan2(uy, ux), sweep: Math.PI / 2 });
		const sill = polygonShape([at(0, -4), at(length, -4), at(length, 4), at(0, 4)]);
		fill(sill, PAPER);
		fill(sill, PENCIL, 0.06);
		return;
	}
	const thick = d.leadsTo ? 7 : 5;
	const leaf = polygonShape([at(0, -thick), at(length, -thick), at(length, thick), at(0, thick)]);
	fill(leaf, PAPER);
	fill(leaf, PENCIL, d.leadsTo ? 0.14 : 0.08);
	stroke([at(0, -thick), at(length, -thick), at(length, thick), at(0, thick)], { w: 1.2, o: 0.85, j: 0.4, closed: true });
	for (let along = 9; along < length - 4; along += between(9, 13)) {
		const [x1, y1] = at(along, -thick);
		const [x2, y2] = at(along, thick);
		line(x1, y1, x2, y2, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
	if (d.leadsTo) {
		// Iron straps and a ring, and the worn step outside
		for (const along of [length * 0.25, length * 0.75]) {
			const [x1, y1] = at(along, -thick);
			const [x2, y2] = at(along, thick);
			line(x1, y1, x2, y2, { w: 1.8, o: 0.75, passes: 1, over: 0 });
		}
		const [rx, ry] = at(length / 2, 0);
		circle(rx, ry, 3, { w: 0.9, o: 0.85, j: 0.2, passes: 1 });
	}
}

// --- Decor on the floor

function rug(x, y, width, height) {
	fill(rectShape(x, y, width, height), PAPER);
	fill(rectShape(x, y, width, height), PENCIL, 0.07);
	rect(x, y, width, height, { w: 1, o: 0.7, j: 0.9 });
	rect(x + 7, y + 7, width - 14, height - 14, { w: 0.8, o: 0.55, j: 0.8 });
	rect(x + 11, y + 11, width - 22, height - 22, { w: 0.6, o: 0.45, j: 0.8, passes: 1 });
	const along = height >= width;
	const count = Math.max(1, Math.floor((along ? height : width) / 40));
	for (let i = 0; i < count; i++) {
		const cx = along ? x + width / 2 : x + (width * (i + 0.5)) / count;
		const cy = along ? y + (height * (i + 0.5)) / count : y + height / 2;
		const r = Math.min(width, height) / 4;
		stroke(
			[
				[cx, cy - r * 0.7],
				[cx + r, cy],
				[cx, cy + r * 0.7],
				[cx - r, cy]
			],
			{ w: 0.8, o: 0.55, j: 0.6, closed: true }
		);
	}
	// Fringes on the short sides
	if (along) {
		for (let fx = x + 2; fx <= x + width - 1; fx += 3.5) {
			line(fx, y, fx + jit(1), y - between(4, 6), { w: 0.6, o: 0.5, passes: 1, over: 0 });
			line(fx, y + height, fx + jit(1), y + height + between(4, 6), { w: 0.6, o: 0.5, passes: 1, over: 0 });
		}
	} else {
		for (let fy = y + 2; fy <= y + height - 1; fy += 3.5) {
			line(x, fy, x - between(4, 6), fy + jit(1), { w: 0.6, o: 0.5, passes: 1, over: 0 });
			line(x + width, fy, x + width + between(4, 6), fy + jit(1), { w: 0.6, o: 0.5, passes: 1, over: 0 });
		}
	}
}

// A sun set in the floor: a disc and its rays, for Lathander
function sunburst(cx, cy, r) {
	fill(circleShape(cx, cy, r), PAPER);
	circle(cx, cy, r * 0.35, { w: 1.3, o: 0.8, j: 0.6, passes: 3 });
	hatch(cx - r * 0.35, cy - r * 0.35, r * 0.7, r * 0.7, { shape: circleShape(cx, cy, r * 0.33), gap: 3, o: 0.3 });
	for (let i = 0; i < 16; i++) {
		const angle = (i / 16) * Math.PI * 2;
		const long = i % 2 === 0 ? r : r * 0.7;
		const side = 0.09;
		stroke(
			[
				[cx + Math.cos(angle - side) * r * 0.4, cy + Math.sin(angle - side) * r * 0.4],
				[cx + Math.cos(angle) * long, cy + Math.sin(angle) * long],
				[cx + Math.cos(angle + side) * r * 0.4, cy + Math.sin(angle + side) * r * 0.4]
			],
			{ w: 0.9, o: 0.7, j: 0.5, step: 30 }
		);
	}
	circle(cx, cy, r, { w: 0.6, o: 0.35, j: 0.8, passes: 1 });
}

// Rings of small stones round a disc, e.g. Oghma's scroll in the floor
function mosaic(cx, cy, r) {
	fill(circleShape(cx, cy, r), PAPER);
	fill(circleShape(cx, cy, r), PENCIL, 0.04);
	for (let ring = r; ring > 10; ring -= 12) {
		circle(cx, cy, ring, { w: 0.8, o: 0.6, j: 0.6, passes: 1 });
		const count = Math.floor((ring * Math.PI * 2) / 12);
		for (let i = 0; i < count; i++) {
			const angle = (i / count) * Math.PI * 2;
			line(cx + Math.cos(angle) * ring, cy + Math.sin(angle) * ring, cx + Math.cos(angle) * (ring - 12), cy + Math.sin(angle) * (ring - 12), {
				w: 0.5,
				o: 0.35,
				passes: 1,
				over: 0
			});
		}
	}
	dot(cx, cy, 3, 0.6);
}

// A ring of runes cut in the floor
function runes(cx, cy, r) {
	circle(cx, cy, r, { w: 1, o: 0.7, j: 0.4 });
	circle(cx, cy, r - 14, { w: 0.8, o: 0.6, j: 0.4 });
	const count = Math.floor((r * Math.PI * 2) / 16);
	for (let i = 0; i < count; i++) {
		const angle = (i / count) * Math.PI * 2;
		const at = turned(cx + Math.cos(angle) * (r - 7), cy + Math.sin(angle) * (r - 7), (angle * 180) / Math.PI);
		const kind = Math.floor(rand() * 3);
		if (kind === 0) stroke([at(-3, -4), at(0, 4), at(3, -4)], { w: 0.7, o: 0.7, j: 0.2, passes: 1, step: 20 });
		else if (kind === 1) stroke([at(-3, 0), at(3, 0)], { w: 0.7, o: 0.7, j: 0.2, passes: 1 });
		else circle(...at(0, 0), 2.5, { w: 0.6, o: 0.7, j: 0.2, passes: 1 });
	}
}

function decor(d) {
	const cx = d.x + d.width / 2;
	const cy = d.y + d.height / 2;
	const r = Math.min(d.width, d.height) / 2;
	if (d.look === 'rug') rug(d.x, d.y, d.width, d.height);
	else if (d.look === 'sunburst') sunburst(cx, cy, r);
	else if (d.look === 'mosaic') mosaic(cx, cy, r);
	else if (d.look === 'runes') runes(cx, cy, r);
	else if (d.look === 'path') {
		fill(rectShape(d.x, d.y, d.width, d.height), PAPER);
		clipped(rectShape(d.x, d.y, d.width, d.height), () => flagstones(d.x, d.y, d.width, d.height));
		rect(d.x, d.y, d.width, d.height, { w: 0.6, o: 0.4, j: 0.8, passes: 1 });
	}
}

// --- Furniture

// Its outline on paper, shadowed to the south-east; returns the box around it
function body(o, tone = 0.05) {
	const round = 'radius' in o;
	const { x: cx, y: cy } = o.center;
	if (round) {
		const r = o.radius;
		hatch(cx - r, cy - r + 5, 2 * r + 7, 2 * r + 3, { shape: circleShape(cx + 4, cy + 5, r), gap: 2.5, o: 0.45 });
		fill(circleShape(cx, cy, r), PAPER);
		fill(circleShape(cx, cy, r), PENCIL, tone);
		circle(cx, cy, r - 0.5, { w: 1.3, o: 0.85, j: Math.min(0.8, r * 0.05), passes: 3 });
		return { x: cx - r, y: cy - r, width: 2 * r, height: 2 * r, r };
	}
	const x = cx - o.width / 2;
	const y = cy - o.height / 2;
	hatch(x + 4, y + o.height, o.width + 3, 6, { gap: 2.5, o: 0.45 });
	hatch(x + o.width, y + 4, 6, o.height + 2, { gap: 2.5, o: 0.45 });
	fill(rectShape(x, y, o.width, o.height), PAPER);
	fill(rectShape(x, y, o.width, o.height), PENCIL, tone);
	rect(x + 0.5, y + 0.5, o.width - 1, o.height - 1, { w: 1.3, o: 0.85, j: 0.6, passes: 3 });
	return { x, y, width: o.width, height: o.height };
}

const THIN = { w: 0.6, o: 0.5, passes: 1, over: 0 };

function tankard(x, y) {
	fill(circleShape(x, y, 4.5), PAPER);
	circle(x, y, 4.3, { w: 0.9, o: 0.8, j: 0.3, passes: 1 });
	circle(x, y, 2.8, { w: 0.5, o: 0.55, j: 0.2, passes: 1 });
}

function candle(x, y) {
	circle(x, y, 3, { w: 0.9, o: 0.8, j: 0.3, passes: 1 });
	dot(x, y, 1, 0.9);
	circle(x, y, 6, { w: 0.4, o: 0.3, j: 0.8, passes: 1 });
}

function gem(x, y, s) {
	stroke(
		[
			[x, y - s],
			[x + s, y],
			[x, y + s],
			[x - s, y]
		],
		{ w: 0.7, o: 0.8, j: 0.15, passes: 1, closed: true }
	);
	line(x - s, y, x + s, y, { w: 0.4, o: 0.5, passes: 1, over: 0 });
}

const LOOKS = {
	table(o) {
		const b = body(o);
		const across = b.width >= b.height;
		for (let k = 1; k < 4; k++) {
			if (across) line(b.x + 4, b.y + (b.height * k) / 4, b.x + b.width - 4, b.y + (b.height * k) / 4, THIN);
			else line(b.x + (b.width * k) / 4, b.y + 4, b.x + (b.width * k) / 4, b.y + b.height - 4, THIN);
		}
		for (let i = 0; i < 3; i++) if (rand() < 0.6) tankard(between(b.x + 10, b.x + b.width - 10), between(b.y + 8, b.y + b.height - 8));
	},
	roundTable(o) {
		const b = body(o);
		const { x: cx, y: cy } = o.center;
		circle(cx, cy, b.r - 4, { w: 0.6, o: 0.5, j: 0.6, passes: 1 });
		const turn = rand() * Math.PI;
		for (const offset of [-0.6, -0.2, 0.2, 0.6]) {
			const off = offset * (b.r - 4);
			const half = Math.sqrt((b.r - 4) ** 2 - off ** 2);
			const px = cx - Math.sin(turn) * off;
			const py = cy + Math.cos(turn) * off;
			line(px - Math.cos(turn) * half, py - Math.sin(turn) * half, px + Math.cos(turn) * half, py + Math.sin(turn) * half, THIN);
		}
		for (let i = 0; i < 3; i++) if (rand() < 0.6) tankard(cx + jit(b.r * 0.5), cy + jit(b.r * 0.5));
	},
	counter(o) {
		const b = body(o, 0.06);
		rect(b.x + 5, b.y + 5, b.width - 10, b.height - 10, { w: 0.7, o: 0.55, j: 0.6, passes: 1 });
		for (let i = 0; i < b.width / 50; i++) tankard(between(b.x + 12, b.x + b.width - 12), between(b.y + 10, b.y + b.height - 10));
		stain(between(b.x + 20, b.x + b.width - 20), b.y + b.height / 2, 10, 5, 0.1);
	},
	bench(o) {
		const b = body(o);
		if (b.width >= b.height) line(b.x + 3, b.y + b.height / 2, b.x + b.width - 3, b.y + b.height / 2, THIN);
		else line(b.x + b.width / 2, b.y + 3, b.x + b.width / 2, b.y + b.height - 3, THIN);
	},
	stool(o) {
		body(o);
	},
	pew(o) {
		const b = body(o);
		// The back, on the north or west side
		if (b.width >= b.height) {
			fill(rectShape(b.x, b.y, b.width, 6), PENCIL, 0.15);
			line(b.x + 2, b.y + 6, b.x + b.width - 2, b.y + 6, { w: 0.9, o: 0.7, passes: 1, over: 0 });
		} else {
			fill(rectShape(b.x, b.y, 6, b.height), PENCIL, 0.15);
			line(b.x + 6, b.y + 2, b.x + 6, b.y + b.height - 2, { w: 0.9, o: 0.7, passes: 1, over: 0 });
		}
	},
	barrel(o) {
		const b = body(o, 0.07);
		const { x, y } = o.center;
		circle(x, y, b.r - 3, { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
		for (const offset of [-0.5, 0, 0.5]) {
			const half = Math.sqrt(1 - offset * offset) * (b.r - 3);
			line(x + offset * (b.r - 3), y - half, x + offset * (b.r - 3), y + half, THIN);
		}
		dot(x + 2, y - 2, 1.4, 0.8);
	},
	crate(o) {
		const half = Math.min(o.width, o.height) / 2;
		hatch(o.center.x - half + 4, o.center.y - half + 6, 2 * half + 4, 2 * half + 4, { gap: 2.5, o: 0.45 });
		crate(o.center.x, o.center.y, half, jit(6));
	},
	chest(o) {
		const b = body(o, 0.08);
		const across = b.width >= b.height;
		if (across) {
			line(b.x + 3, b.y + b.height * 0.35, b.x + b.width - 3, b.y + b.height * 0.35, { w: 0.9, o: 0.7, passes: 1, over: 0 });
			for (const fx of [0.2, 0.8]) line(b.x + b.width * fx, b.y + 2, b.x + b.width * fx, b.y + b.height - 2, { w: 1.6, o: 0.7, passes: 1, over: 0 });
		} else {
			line(b.x + b.width * 0.35, b.y + 3, b.x + b.width * 0.35, b.y + b.height - 3, { w: 0.9, o: 0.7, passes: 1, over: 0 });
			for (const fy of [0.2, 0.8]) line(b.x + 2, b.y + b.height * fy, b.x + b.width - 2, b.y + b.height * fy, { w: 1.6, o: 0.7, passes: 1, over: 0 });
		}
		fill(rectShape(o.center.x - 3, o.center.y - 3, 6, 6), PENCIL, 0.7);
	},
	shelf(o) {
		const b = body(o, 0.05);
		const across = b.width >= b.height;
		const length = across ? b.width : b.height;
		const depth = across ? b.height : b.width;
		for (let along = 8; along < length - 5; along += between(8, 13)) {
			const r = Math.min(depth / 2 - 2, between(2.5, 4));
			const px = across ? b.x + along : b.x + depth / 2 + jit(2);
			const py = across ? b.y + depth / 2 + jit(2) : b.y + along;
			circle(px, py, r, { w: 0.7, o: 0.7, j: 0.3, passes: 1 });
			if (rand() < 0.5) dot(px, py, r * 0.35, 0.6);
		}
	},
	bookcase(o) {
		const b = body(o, 0.06);
		const across = b.width >= b.height;
		const length = across ? b.width : b.height;
		const depth = across ? b.height : b.width;
		for (let along = 3; along < length - 3; ) {
			const thick = between(3, 6);
			const deep = depth - between(3, 7);
			if (across) {
				fill(rectShape(b.x + along, b.y + 2, thick, deep), PENCIL, between(0.05, 0.25));
				line(b.x + along, b.y + 2, b.x + along, b.y + 2 + deep, { w: 0.5, o: 0.6, passes: 1, over: 0 });
			} else {
				fill(rectShape(b.x + 2, b.y + along, deep, thick), PENCIL, between(0.05, 0.25));
				line(b.x + 2, b.y + along, b.x + 2 + deep, b.y + along, { w: 0.5, o: 0.6, passes: 1, over: 0 });
			}
			along += thick + (rand() < 0.08 ? 6 : 0);
		}
	},
	cabinet(o) {
		const b = body(o, 0.06);
		if (b.width >= b.height) {
			line(b.x + b.width / 2, b.y + 2, b.x + b.width / 2, b.y + b.height - 2, THIN);
			dot(b.x + b.width / 2 - 4, b.y + b.height - 5, 1.3, 0.9);
			dot(b.x + b.width / 2 + 4, b.y + b.height - 5, 1.3, 0.9);
		} else {
			line(b.x + 2, b.y + b.height / 2, b.x + b.width - 2, b.y + b.height / 2, THIN);
			dot(b.x + b.width - 5, b.y + b.height / 2 - 4, 1.3, 0.9);
			dot(b.x + b.width - 5, b.y + b.height / 2 + 4, 1.3, 0.9);
		}
	},
	desk(o) {
		const b = body(o, 0.05);
		for (let i = 0; i < 3; i++) {
			const px = between(b.x + 6, b.x + b.width - 22);
			const py = between(b.y + 5, b.y + b.height - 20);
			const turn = jit(12);
			fill(rectShape(px, py, 14, 17, turn), '#ffffff');
			const at = turned(px + 7, py + 8.5, turn);
			stroke([at(-7, -8.5), at(7, -8.5), at(7, 8.5), at(-7, 8.5)], { w: 0.6, o: 0.7, j: 0.2, passes: 1, closed: true });
			for (const dy of [-4, -1, 2, 5]) stroke([at(-4.5, dy), at(4.5, dy)], { w: 0.4, o: 0.5, j: 0.3, passes: 1, step: 3 });
		}
		const ix = b.x + b.width - 9;
		const iy = b.y + 9;
		circle(ix, iy, 3.5, { w: 0.8, o: 0.85, j: 0.2, passes: 1 });
		dot(ix, iy, 1.8, 0.9);
		line(ix - 2, iy - 2, ix - 12, iy - 9, { w: 0.6, o: 0.7, passes: 1 });
	},
	altar(o) {
		const b = body(o, 0.1);
		rect(b.x + 6, b.y + 6, b.width - 12, b.height - 12, { w: 0.8, o: 0.6, j: 0.5, passes: 1 });
		hatch(b.x + 6, b.y + 6, b.width - 12, b.height - 12, { gap: 5, o: 0.15 });
		candle(b.x + 12, b.y + b.height / 2);
		candle(b.x + b.width - 12, b.y + b.height / 2);
		circle(o.center.x, o.center.y, Math.min(b.width, b.height) / 4, { w: 1, o: 0.75, j: 0.4 });
	},
	column(o) {
		const b = body(o, 0.1);
		const { x, y } = o.center;
		circle(x, y, b.r * 0.72, { w: 0.8, o: 0.65, j: 0.4, passes: 1 });
		hatch(x - b.r, y, 2 * b.r, b.r, { shape: circleShape(x, y, b.r * 0.72), gap: 2.5, o: 0.35 });
	},
	well(o) {
		const { x, y } = o.center;
		const r = o.radius;
		const b = body(o, 0.06);
		const inner = r - 16;
		// The stones of the rim
		const count = Math.floor((r * Math.PI * 2) / 26);
		for (let i = 0; i < count; i++) {
			const angle = (i / count) * Math.PI * 2 + jit(0.03);
			line(x + Math.cos(angle) * inner, y + Math.sin(angle) * inner, x + Math.cos(angle) * b.r, y + Math.sin(angle) * b.r, { w: 0.8, o: 0.6, passes: 1, over: 0 });
		}
		// The shaft: dark, darker down the middle
		fill(circleShape(x, y, inner), PENCIL, 0.35);
		fill(circleShape(x, y, inner * 0.65), PENCIL, 0.3);
		hatch(x - inner, y - inner, 2 * inner, 2 * inner, { shape: circleShape(x, y, inner), gap: 2.2, o: 0.6 });
		hatch(x - inner, y - inner, 2 * inner, 2 * inner, { shape: circleShape(x, y, inner * 0.7), gap: 2.4, angle: -45, o: 0.55 });
		circle(x, y, inner, { w: 1.2, o: 0.85, j: 0.6 });
		// The winch beam across, and the rope going down
		fill(rectShape(x - r + 4, y - 5, 2 * r - 8, 10), PAPER);
		rect(x - r + 4, y - 5, 2 * r - 8, 10, { w: 1.1, o: 0.85, j: 0.4 });
		for (const end of [-1, 1]) fill(rectShape(x + end * (r - 10) - 6, y - 9, 12, 18), PENCIL, 0.3);
		fill(circleShape(x, y, 9), PAPER);
		circle(x, y, 9, { w: 1, o: 0.85, j: 0.3 });
		circle(x, y, 5, { w: 0.7, o: 0.7, j: 0.3, passes: 1 });
	},
	statue(o) {
		const b = body(o, 0.08);
		const { x, y } = o.center;
		const half = b.width / 2;
		rect(x - half * 0.7, y - half * 0.7, half * 1.4, half * 1.4, { w: 0.9, o: 0.7, j: 0.4, passes: 1 });
		fill(circleShape(x, y, half * 0.45), PAPER);
		circle(x, y, half * 0.45, { w: 1.2, o: 0.85, j: 0.5 });
		circle(x, y - half * 0.1, half * 0.2, { w: 0.9, o: 0.8, j: 0.3, passes: 1 });
		hatch(x - half * 0.45, y, half * 0.9, half * 0.45, { shape: circleShape(x, y, half * 0.45), gap: 2.5, o: 0.35 });
	},
	fountain(o) {
		const b = body(o, 0.04);
		const { x, y } = o.center;
		circle(x, y, b.r - 8, { w: 0.9, o: 0.7, j: 0.4 });
		for (const k of [0.65, 0.45]) circle(x, y, (b.r - 8) * k, { w: 0.5, o: 0.35, j: 1.2, passes: 1 });
		fill(circleShape(x, y, 9), PAPER);
		circle(x, y, 9, { w: 1.1, o: 0.85, j: 0.4 });
		dot(x, y, 2.5, 0.7);
	},
	brazier(o) {
		const b = body(o, 0.08);
		const { x, y } = o.center;
		circle(x, y, b.r - 4, { w: 0.7, o: 0.6, j: 0.3, passes: 1 });
		fill(circleShape(x, y, b.r - 4), PENCIL, 0.2);
		for (let i = 0; i < 10; i++) dot(x + jit(b.r * 0.5), y + jit(b.r * 0.5), between(1, 2.2), 0.8);
	},
	hearth(o) {
		const b = body(o, 0.1);
		const across = b.width >= b.height;
		// Stone blocks round a dark firebox
		const fb = across
			? { x: b.x + b.width * 0.2, y: b.y + 4, width: b.width * 0.6, height: b.height * 0.6 }
			: { x: b.x + 4, y: b.y + b.height * 0.2, width: b.width * 0.6, height: b.height * 0.6 };
		const length = across ? b.width : b.height;
		for (let along = between(10, 18); along < length - 4; along += between(12, 20)) {
			if (across) line(b.x + along, b.y, b.x + along, b.y + b.height, THIN);
			else line(b.x, b.y + along, b.x + b.width, b.y + along, THIN);
		}
		fill(rectShape(fb.x, fb.y, fb.width, fb.height), PAPER);
		fill(rectShape(fb.x, fb.y, fb.width, fb.height), PENCIL, 0.3);
		hatch(fb.x, fb.y, fb.width, fb.height, { gap: 2.3, o: 0.55 });
		rect(fb.x, fb.y, fb.width, fb.height, { w: 1, o: 0.8, j: 0.3, passes: 1 });
		for (let i = 0; i < 2; i++) {
			const cx = fb.x + fb.width / 2;
			const cy = fb.y + fb.height / 2;
			if (across) line(cx - fb.width * 0.35, cy + jit(3), cx + fb.width * 0.35, cy + jit(3), { w: 2.6, o: 0.75, j: 0.4 });
			else line(cx + jit(3), cy - fb.height * 0.35, cx + jit(3), cy + fb.height * 0.35, { w: 2.6, o: 0.75, j: 0.4 });
		}
	},
	oven(o) {
		LOOKS.hearth(o);
	},
	throne(o) {
		const b = body(o, 0.08);
		// The high back to the north, armrests, a cushion
		fill(rectShape(b.x, b.y, b.width, b.height * 0.28), PENCIL, 0.2);
		rect(b.x + 2, b.y + 2, b.width - 4, b.height * 0.28, { w: 1, o: 0.8, j: 0.3, passes: 1 });
		for (const side of [b.x + 3, b.x + b.width - 10]) rect(side, b.y + b.height * 0.3, 7, b.height * 0.66, { w: 0.9, o: 0.75, j: 0.3, passes: 1 });
		rect(b.x + 13, b.y + b.height * 0.36, b.width - 26, b.height * 0.5, { w: 0.7, o: 0.6, j: 0.6, passes: 1 });
		dot(o.center.x, b.y + b.height * 0.14, 2.5, 0.8);
	},
	lectern(o) {
		const b = body(o, 0.05);
		// An open book
		const { x, y } = o.center;
		const w = Math.min(b.width - 6, 24);
		const h = Math.min(b.height - 6, 16);
		fill(rectShape(x - w / 2, y - h / 2, w, h), '#ffffff');
		rect(x - w / 2, y - h / 2, w, h, { w: 0.7, o: 0.8, j: 0.2, passes: 1 });
		line(x, y - h / 2, x, y + h / 2, { w: 0.7, o: 0.8, passes: 1, over: 0 });
		for (const dy of [-3, 0, 3]) {
			line(x - w / 2 + 2, y + dy, x - 2, y + dy, { w: 0.35, o: 0.5, passes: 1, over: 0 });
			line(x + 2, y + dy, x + w / 2 - 2, y + dy, { w: 0.35, o: 0.5, passes: 1, over: 0 });
		}
	},
	rack(o) {
		const b = body(o, 0.04);
		const across = b.width >= b.height;
		const length = across ? b.width : b.height;
		for (let along = 8; along < length - 6; along += 11) {
			// A spear or a halberd leaning in the rack
			if (across) {
				line(b.x + along, b.y + 2, b.x + along + 4, b.y + b.height - 2, { w: 1, o: 0.8, passes: 1 });
				dot(b.x + along, b.y + 3, 1.6, 0.9);
			} else {
				line(b.x + 2, b.y + along, b.x + b.width - 2, b.y + along + 4, { w: 1, o: 0.8, passes: 1 });
				dot(b.x + 3, b.y + along, 1.6, 0.9);
			}
		}
	},
	display(o) {
		const b = body(o, 0.04);
		rect(b.x + 4, b.y + 4, b.width - 8, b.height - 8, { w: 0.6, o: 0.5, j: 0.3, passes: 1 });
		// The glass shines
		line(b.x + 7, b.y + b.height - 8, b.x + 16, b.y + 7, { w: 0.5, o: 0.3, passes: 1 });
		for (let i = 0; i < (b.width * b.height) / 180; i++) gem(between(b.x + 9, b.x + b.width - 9), between(b.y + 8, b.y + b.height - 8), between(2, 3.5));
	},
	mapTable(o) {
		const b = body(o, 0.05);
		const m = { x: b.x + 8, y: b.y + 7, width: b.width - 16, height: b.height - 14 };
		fill(rectShape(m.x, m.y, m.width, m.height), '#ffffff');
		rect(m.x, m.y, m.width, m.height, { w: 0.7, o: 0.75, j: 0.3, passes: 1 });
		// A coast down the sheet, the sea hatched
		const coast = [];
		for (let t = 0; t <= 1.001; t += 0.125) coast.push([m.x + m.width * (0.3 + jit(0.12)), m.y + m.height * t]);
		stroke(coast, { w: 0.7, o: 0.75, j: 0.5, passes: 1, step: 6 });
		hatch(m.x, m.y, m.width * 0.3, m.height, { gap: 3, o: 0.25, angle: 0 });
		for (let i = 0; i < 4; i++) dot(between(m.x + m.width * 0.45, m.x + m.width - 4), between(m.y + 4, m.y + m.height - 4), 1.3, 0.8);
		// Weights at the corners
		for (const [px, py] of [
			[m.x, m.y],
			[m.x + m.width, m.y + m.height]
		])
			circle(px, py, 3, { w: 0.9, o: 0.85, j: 0.2, passes: 1 });
	},
	bed(o) {
		const b = body(o, 0.03);
		rect(b.x + 4, b.y + 4, b.width - 8, Math.min(16, b.height * 0.25), { w: 0.8, o: 0.65, j: 0.5, passes: 1 });
		line(b.x + 2, b.y + b.height * 0.45, b.x + b.width - 2, b.y + b.height * 0.42, { w: 0.8, o: 0.6, passes: 1 });
		hatch(b.x + 2, b.y + b.height * 0.45, b.width - 4, b.height * 0.55 - 2, { gap: 5, o: 0.15 });
	},
	tree(o) {
		const { x, y } = o.center;
		const r = o.radius;
		// The canopy, scalloped and shaded, over a trunk
		hatch(x - r, y - r + 6, 2 * r + 8, 2 * r + 4, { shape: circleShape(x + 6, y + 7, r), gap: 2.6, o: 0.35 });
		fill(circleShape(x, y, r), PAPER);
		fill(circleShape(x, y, r), PENCIL, 0.06);
		const bumps = Math.max(7, Math.floor(r / 5));
		for (let i = 0; i < bumps; i++) {
			const angle = (i / bumps) * Math.PI * 2;
			const br = r * 0.32;
			circle(x + Math.cos(angle) * (r - br), y + Math.sin(angle) * (r - br), br, {
				w: 0.9,
				o: 0.75,
				j: 0.6,
				passes: 1,
				from: angle - 1.4,
				sweep: 2.8
			});
		}
		for (let i = 0; i < r / 2; i++) {
			const angle = rand() * Math.PI * 2;
			const far = Math.sqrt(rand()) * r * 0.75;
			circle(x + Math.cos(angle) * far, y + Math.sin(angle) * far, between(2, 4), { w: 0.5, o: 0.4, j: 0.4, passes: 1, from: rand() * 6, sweep: 3 });
		}
		hatch(x - r * 0.6, y, r * 1.2, r * 0.6, { shape: circleShape(x, y, r * 0.75), gap: 3.5, o: 0.25 });
		circle(x, y, 4, { w: 0.9, o: 0.7, j: 0.3, passes: 1 });
	},
	stairs(o) {
		const b = body(o, 0.02);
		const down = b.height >= b.width ? 'south' : 'east';
		steps(b.x + 2, b.y + 2, b.width - 4, b.height - 4, down);
		// The rail along the long sides
		if (down === 'south') {
			line(b.x + 3, b.y + 2, b.x + 3, b.y + b.height - 2, { w: 1.4, o: 0.8, passes: 1 });
			line(b.x + b.width - 3, b.y + 2, b.x + b.width - 3, b.y + b.height - 2, { w: 1.4, o: 0.8, passes: 1 });
		} else {
			line(b.x + 2, b.y + 3, b.x + b.width - 2, b.y + 3, { w: 1.4, o: 0.8, passes: 1 });
			line(b.x + 2, b.y + b.height - 3, b.x + b.width - 2, b.y + b.height - 3, { w: 1.4, o: 0.8, passes: 1 });
		}
	}
};

// --- A whole place

function draw(plan) {
	clipCount = 0;
	const pad = 12;
	const areas = [
		...plan.rooms,
		...(plan.shapes ?? []).map((s) => {
			const xs = s.points.map((p) => p.x);
			const ys = s.points.map((p) => p.y);
			return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
		})
	].map((a) => ({ x: a.x - pad, y: a.y - pad, width: a.width + 2 * pad, height: a.height + 2 * pad }));
	begin({ x: 0, y: 0, width: plan.width, height: plan.height }, plan.seed, areas);

	for (const room of plan.rooms) clipped(rectShape(room.x, room.y, room.width, room.height), () => floor(room.floor, room.x, room.y, room.width, room.height));
	for (const s of plan.shapes ?? []) {
		const shape = polygonShape(s.points.map((p) => [p.x, p.y]));
		fill(shape, PAPER);
		const xs = s.points.map((p) => p.x);
		const ys = s.points.map((p) => p.y);
		const x = Math.min(...xs);
		const y = Math.min(...ys);
		clipped(shape, () => floor(s.floor, x, y, Math.max(...xs) - x, Math.max(...ys) - y));
	}
	for (const d of plan.decor ?? []) decor(d);
	// A few smudges on every floor
	for (const room of plan.rooms) {
		for (let i = 0; i < (room.width * room.height) / 60000; i++) {
			stain(between(room.x + 20, room.x + room.width - 20), between(room.y + 20, room.y + room.height - 20), between(6, 14), between(4, 9), 0.05);
		}
	}
	for (const o of plan.objects) {
		const look = LOOKS[o.look];
		if (!look) throw new Error(`${o.id}: no way to draw a ${o.look}`);
		look(o);
	}
	for (const w of plan.walls) wallBand(w);
	for (const d of plan.doors) door(d);
	save(`maps/waterdeep/places/${plan.id}`);
}

const wanted = process.argv.slice(2);
const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	for (const id of wanted.length ? wanted : PLACES) {
		const { plan } = await server.ssrLoadModule(`/src/lib/mockSources/level/waterdeep/places/${id}/map.ts`);
		draw(plan);
	}
} finally {
	await server.close();
}
