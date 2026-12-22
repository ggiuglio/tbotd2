// Draws the pencil sketches of the places of the Dock Ward under their maps: node scripts/waterdeep/places/draw-dock.mjs
// Each is read from its map (src/lib/mockSources/level/waterdeep/places/<id>/map.ts, through Vite for its $lib imports):
// the rooms and their floors, the doors and the objects, so the picture always lines up with them.
// The things are drawn after what their id says they are: a table, a bar, a barrel, a chest...
// Writes static/maps/waterdeep/places/<id>.svg, as big as the map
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
} from '../../pencil.mjs';

const PLACES = [
	'blushing-mermaid',
	'skewered-serpent',
	'bloody-fist',
	'hanged-man',
	'muleskull-tavern',
	'xoblob-shop',
	'felhaurs-fine-fish',
	'shipwrights-house',
	'shippers-hall',
	'three-pearls'
];

// --- Floors

// Boards running east to west, with their joints, nails and grain
function boards(x, y, width, height) {
	const right = x + width;
	const bottom = y + height;
	for (let row = y; row < bottom; ) {
		const tall = between(22, 30);
		if (row > y) line(x, row, right, row, { w: 0.9, o: 0.5, j: 0.6 });
		const end = Math.min(row + tall, bottom);
		for (let jx = x + between(30, 200); jx < right - 20; jx += between(120, 300)) {
			line(jx, row, jx, end, { w: 0.9, o: 0.5, passes: 1, over: 0 });
			dot(jx - 4, row + 5, 0.8, 0.5);
			dot(jx + 4, end - 5, 0.8, 0.5);
		}
		for (let i = 0; i < width / 200; i++) {
			const gx = between(x, right - 40);
			const gy = between(row + 4, end - 4);
			line(gx, gy, Math.min(gx + between(30, 140), right), gy + jit(1.5), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
		}
		row += tall;
	}
}

// Round stones set in the ground, for yards and sheds
function cobbles(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.03);
	for (let cy = y + 8; cy < y + height - 4; cy += 13) {
		for (let cx = x + 8 + (Math.round((cy - y) / 13) % 2) * 6; cx < x + width - 4; cx += 13) {
			circle(cx + jit(1.5), cy + jit(1.5), between(4, 6), { w: 0.6, o: 0.4, j: 0.6, passes: 1 });
		}
	}
	pebbles(x, y, width, height, (width * height) / 4000);
}

// Square tiles, every other one darker
function tiles(x, y, width, height) {
	const size = 50;
	for (let ty = y; ty < y + height; ty += size) {
		for (let tx = x; tx < x + width; tx += size) {
			const w = Math.min(size, x + width - tx);
			const h = Math.min(size, y + height - ty);
			if ((Math.round((tx - x) / size) + Math.round((ty - y) / size)) % 2) {
				fill(rectShape(tx, ty, w, h), PENCIL, 0.07);
				hatch(tx, ty, w, h, { gap: 6, o: 0.15 });
			}
		}
	}
	for (let tx = x + size; tx < x + width; tx += size) line(tx, y, tx, y + height, { w: 0.7, o: 0.45, passes: 1, over: 0 });
	for (let ty = y + size; ty < y + height; ty += size) line(x, ty, x + width, ty, { w: 0.7, o: 0.45, passes: 1, over: 0 });
}

const FLOORS = { boards, flagstones, cobbles, tiles };

// --- Things, by what their id says they are

function box({ center, width, height }) {
	return { x: center.x - width / 2, y: center.y - height / 2, width, height };
}

// A solid box: paper, a tone and a heavy outline
function slab(x, y, width, height, tone = 0.08) {
	fill(rectShape(x, y, width, height), PAPER);
	fill(rectShape(x, y, width, height), PENCIL, tone);
	rect(x, y, width, height, { w: 1.3, o: 0.85, j: 0.6, passes: 3 });
}

function disc(cx, cy, r, tone = 0.08) {
	fill(circleShape(cx, cy, r), PAPER);
	fill(circleShape(cx, cy, r), PENCIL, tone);
	circle(cx, cy, r, { w: 1.3, o: 0.85, j: 0.6, passes: 3 });
}

// Planks along the longer side of a box
function planks(x, y, width, height, gap = 9) {
	if (width >= height) for (let py = y + gap; py < y + height - 3; py += gap) line(x + 2, py, x + width - 2, py, { w: 0.6, o: 0.4, passes: 1, over: 0 });
	else for (let px = x + gap; px < x + width - 3; px += gap) line(px, y + 2, px, y + height - 2, { w: 0.6, o: 0.4, passes: 1, over: 0 });
}

function roundTable({ center: { x, y }, radius }) {
	// Stools around it
	for (let i = 0, n = Math.max(3, Math.round(radius / 9)); i < n; i++) {
		const angle = (i / n) * Math.PI * 2 + between(-0.2, 0.2);
		const sx = x + Math.cos(angle) * (radius + 11);
		const sy = y + Math.sin(angle) * (radius + 11);
		fill(circleShape(sx, sy, 7), PAPER);
		circle(sx, sy, 7, { w: 0.9, o: 0.7, j: 0.4 });
	}
	disc(x, y, radius, 0.07);
	circle(x, y, radius - 4, { w: 0.6, o: 0.4, j: 0.6, passes: 1 });
	for (let i = 0; i < 3; i++) line(x - radius * 0.6, y + jit(radius * 0.5), x + radius * 0.6, y + jit(radius * 0.5), { w: 0.4, o: 0.25, passes: 1 });
	// Tankards, cards, a candle
	for (let i = 0; i < 3; i++) {
		const angle = rand() * Math.PI * 2;
		const far = between(0.2, 0.6) * radius;
		circle(x + Math.cos(angle) * far, y + Math.sin(angle) * far, 3.5, { w: 0.8, o: 0.7, j: 0.3, passes: 1 });
	}
}

function counter(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.12);
	planks(x, y, width, height, 8);
	hatch(x, y, width, height, { gap: 6, o: 0.15 });
	// Mugs and bottles along it
	const long = Math.max(width, height);
	for (let d = 15; d < long - 10; d += between(25, 50)) {
		const cx = width >= height ? x + d : x + width / 2 + jit(width / 5);
		const cy = width >= height ? y + height / 2 + jit(height / 5) : y + d;
		circle(cx, cy, between(2.5, 4), { w: 0.9, o: 0.75, j: 0.3, passes: 1 });
	}
}

function longTable(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.06);
	planks(x, y, width, height, 10);
	for (let i = 0; i < 2 + (width * height) / 4000; i++) {
		dot(between(x + 6, x + width - 6), between(y + 6, y + height - 6), 1.5, 0.5);
	}
}

function barrel({ center: { x, y }, radius }) {
	disc(x, y, radius, 0.1);
	circle(x, y, radius * 0.75, { w: 0.8, o: 0.6, j: 0.3, passes: 1 });
	circle(x, y, radius * 0.25, { w: 0.8, o: 0.6, j: 0.2, passes: 1 });
	for (let i = 0; i < 8; i++) {
		const angle = (i / 8) * Math.PI * 2;
		line(x + Math.cos(angle) * radius * 0.75, y + Math.sin(angle) * radius * 0.75, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, {
			w: 0.5,
			o: 0.4,
			passes: 1,
			over: 0
		});
	}
}

function chest(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.14);
	for (const f of [0.22, 0.78]) line(x + width * f, y, x + width * f, y + height, { w: 1.6, o: 0.7, passes: 1, over: 0 });
	rect(x + width / 2 - 3, y + height - 7, 6, 6, { w: 1, o: 0.85, passes: 1 });
	if (o.locked) dot(x + width / 2, y + height - 4, 1.2, 0.9);
}

function bed(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.05);
	const across = width < height;
	// The pillow at the north or west end, the blanket folded over the rest
	if (across) {
		rect(x + 6, y + 5, width - 12, 18, { w: 0.9, o: 0.7, passes: 2 });
		line(x, y + height * 0.4, x + width, y + height * 0.4 + jit(3), { w: 1, o: 0.7 });
		hatch(x, y + height * 0.4, width, height * 0.6, { gap: 5, o: 0.2 });
	} else {
		rect(x + 5, y + 6, 18, height - 12, { w: 0.9, o: 0.7, passes: 2 });
		line(x + width * 0.4, y, x + width * 0.4 + jit(3), y + height, { w: 1, o: 0.7 });
		hatch(x + width * 0.4, y, width * 0.6, height, { gap: 5, o: 0.2 });
	}
}

function bench(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.1);
	planks(x, y, width, height, 7);
}

function hearth(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.12);
	// Stones around, the fire in the middle
	const long = Math.max(width, height);
	for (let d = 0; d < long; d += between(12, 18)) {
		if (width >= height) line(x + d, y, x + d, y + height, { w: 0.6, o: 0.45, passes: 1, over: 0 });
		else line(x, y + d, x + width, y + d, { w: 0.6, o: 0.45, passes: 1, over: 0 });
	}
	const fx = x + width * 0.2;
	const fy = y + height * 0.2;
	fill(rectShape(fx, fy, width * 0.6, height * 0.6), PENCIL, 0.3);
	hatch(fx, fy, width * 0.6, height * 0.6, { gap: 2.5, o: 0.5 });
}

function shelves(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.1);
	planks(x, y, width, height, 6);
	const long = Math.max(width, height);
	for (let d = 6; d < long - 6; d += between(7, 14)) {
		const cx = width >= height ? x + d : x + width / 2 + jit(width / 4);
		const cy = width >= height ? y + height / 2 + jit(height / 4) : y + d;
		if (rand() < 0.5) circle(cx, cy, between(1.5, 3), { w: 0.7, o: 0.7, j: 0.2, passes: 1 });
		else rect(cx - 2, cy - 2, 4, 4, { w: 0.7, o: 0.7, j: 0.2, passes: 1 });
	}
}

function stage(o) {
	const { x, y, width, height } = box(o);
	slab(x, y, width, height, 0.04);
	planks(x, y, width, height, 11);
	rect(x + 4, y + 4, width - 8, height - 8, { w: 0.6, o: 0.4, passes: 1 });
	// The edge facing the room in shadow
	hatch(x, y + height - 6, width, 6, { gap: 2.5, o: 0.45 });
}

function pillar({ center: { x, y }, radius }) {
	disc(x, y, radius, 0.25);
	hatch(x - radius, y - radius, radius * 2, radius * 2, { shape: circleShape(x, y, radius), gap: 3, o: 0.45 });
}

function boat(o) {
	const { x, y, width, height } = box(o);
	// A hull on trestles, its ribs showing
	for (const tx of [x + width * 0.2, x + width * 0.8]) slab(tx - 4, y, 8, height, 0.2);
	const mid = y + height / 2;
	const hull = [
		[x + 4, mid],
		[x + width * 0.25, y + 4],
		[x + width * 0.8, y + 6],
		[x + width - 2, mid],
		[x + width * 0.8, y + height - 6],
		[x + width * 0.25, y + height - 4]
	];
	fill(`<polygon points="${hull.map((p) => p.join(',')).join(' ')}"/>`, PAPER);
	fill(`<polygon points="${hull.map((p) => p.join(',')).join(' ')}"/>`, PENCIL, 0.08);
	stroke(hull, { w: 1.4, o: 0.85, j: 0.6, passes: 3, closed: true });
	line(x + 8, mid, x + width - 6, mid, { w: 1.6, o: 0.75 });
	for (let rx = x + width * 0.15; rx < x + width * 0.85; rx += 16) line(rx, y + 8, rx, y + height - 8, { w: 0.6, o: 0.45, passes: 1 });
}

function rope({ center: { x, y }, radius }) {
	// A post of the ring, the ropes hanging from it
	disc(x, y, radius, 0.3);
	dot(x, y, 2, 0.9);
}

function cart(o) {
	const { x, y, width, height } = box(o);
	// Two wheels on the long sides, the shafts out in front
	for (const wy of [y + height * 0.55]) {
		for (const wx of [x - 4, x + width - 4]) slab(wx, wy - 14, 8, 28, 0.3);
	}
	slab(x + 4, y + 4, width - 8, height - 8, 0.1);
	planks(x + 4, y + 4, width - 8, height - 8, 8);
	for (const sx of [x + 12, x + width - 12]) line(sx, y + 4, sx, y - 2, { w: 1.4, o: 0.75 });
}

// Its id without the place's in front, e.g. 'table-1'
function thing(o, place) {
	const id = o.id.slice(place.length + 1);
	const round = 'radius' in o;
	const is = (...words) => words.some((word) => id.includes(word));
	if (is('barrel', 'cask', 'keg', 'tub', 'vat', 'basket')) return round ? barrel(o) : chest(o);
	if (is('table', 'booth', 'desk')) return round ? roundTable(o) : longTable(o);
	if (is('bar', 'counter')) return counter(o);
	if (is('crate')) {
		if (round) return crate(o.center.x, o.center.y, o.radius * 0.8, between(-10, 10));
		const [w, h] = [o.width, o.height];
		if (Math.abs(w - h) < 4) return crate(o.center.x, o.center.y, w / 2, 0);
		return chest(o);
	}
	if (is('chest', 'strongbox', 'coffer', 'icebox', 'ice-chest')) return round ? barrel(o) : chest(o);
	if (is('bed', 'cot', 'divan', 'couch')) return round ? disc(o.center.x, o.center.y, o.radius) : bed(o);
	if (is('bench', 'settle', 'pew', 'trestle')) return round ? disc(o.center.x, o.center.y, o.radius) : bench(o);
	if (is('hearth', 'stove', 'oven', 'fire', 'brazier')) return round ? pillar(o) : hearth(o);
	if (is('shelf', 'shelves', 'rack', 'cabinet', 'wardrobe', 'cupboard', 'board', 'display')) return round ? disc(o.center.x, o.center.y, o.radius) : shelves(o);
	if (is('stage', 'dais', 'platform')) return round ? disc(o.center.x, o.center.y, o.radius, 0.04) : stage(o);
	if (is('pillar', 'column', 'gallows', 'mast', 'stand')) return round ? pillar(o) : slab(...Object.values(box(o)), 0.25);
	if (is('boat', 'hull', 'keel')) return boat(o);
	if (is('cart')) return round ? disc(o.center.x, o.center.y, o.radius) : cart(o);
	if (is('post', 'ring')) return round ? rope(o) : slab(...Object.values(box(o)));
	if (round) disc(o.center.x, o.center.y, o.radius);
	else {
		const b = box(o);
		slab(b.x, b.y, b.width, b.height);
	}
}

// --- Doors: a leaf of planks in the gap, a mat inside the front door

function door(d, inside) {
	const horizontal = d.from.y === d.to.y;
	const [a, b] = horizontal ? [Math.min(d.from.x, d.to.x), Math.max(d.from.x, d.to.x)] : [Math.min(d.from.y, d.to.y), Math.max(d.from.y, d.to.y)];
	const at = horizontal ? d.from.y : d.from.x;
	if (d.state === 'open') {
		// Swung into the room it opens on, along the wall
		const side = inside(d);
		if (horizontal) {
			slab(a, at + side * 4 - (side < 0 ? b - a : 0), 7, b - a, 0.1);
		} else {
			slab(at + side * 4 - (side < 0 ? b - a : 0), a, b - a, 7, 0.1);
		}
		return;
	}
	if (horizontal) {
		slab(a, at - 4, b - a, 8, 0.12);
		for (let x = a + 10; x < b - 4; x += 10) line(x, at - 4, x, at + 4, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	} else {
		slab(at - 4, a, 8, b - a, 0.12);
		for (let y = a + 10; y < b - 4; y += 10) line(at - 4, y, at + 4, y, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
	if (d.leadsTo) {
		// A mat of rope inside
		const side = inside(d);
		const depth = 34;
		const mat = horizontal
			? { x: a + 6, y: side > 0 ? at + 8 : at - 8 - depth, width: b - a - 12, height: depth }
			: { x: side > 0 ? at + 8 : at - 8 - depth, y: a + 6, width: depth, height: b - a - 12 };
		fill(rectShape(mat.x, mat.y, mat.width, mat.height), PENCIL, 0.06);
		rect(mat.x, mat.y, mat.width, mat.height, { w: 0.8, o: 0.6, j: 0.8 });
		hatch(mat.x, mat.y, mat.width, mat.height, { angle: 30, gap: 4, o: 0.25 });
		hatch(mat.x, mat.y, mat.width, mat.height, { angle: -30, gap: 4, o: 0.25 });
	}
}

// --- A whole place

function draw(id, map, rooms, seed) {
	// Only the rooms and their walls are drawn on: half the 1.5 m between two rooms each, a little more outside
	const pad = 21;
	const grown = rooms.map(({ x, y, width, height }) => ({ x: x - pad, y: y - pad, width: width + 2 * pad, height: height + 2 * pad }));
	begin({ x: 0, y: 0, width: map.width, height: map.height }, seed, grown);

	// The thickness of the walls, solid, all round each room
	for (const room of rooms) {
		if (!room.walls) continue;
		const { x, y, width, height } = room;
		for (const [sx, sy, sw, sh] of [
			[x - pad, y - pad, width + 2 * pad, pad],
			[x - pad, y + height, width + 2 * pad, pad],
			[x - pad, y, pad, height],
			[x + width, y, pad, height]
		]) {
			fill(rectShape(sx, sy, sw, sh), PENCIL, 0.2);
			hatch(sx, sy, sw, sh, { gap: 5, o: 0.45 });
		}
	}

	// The floors, and shading along the inside of the walls
	for (const room of rooms) {
		const { x, y, width, height } = room;
		fill(rectShape(x, y, width, height), PAPER);
		FLOORS[room.floor](x, y, width, height);
	}
	for (const room of rooms) {
		if (!room.walls) continue;
		const { x, y, width, height } = room;
		const edge = 8;
		hatch(x, y, width, edge, { o: 0.4 });
		hatch(x, y + height - edge, width, edge, { o: 0.4 });
		hatch(x, y, edge, height, { o: 0.4 });
		hatch(x + width - edge, y, edge, height, { o: 0.4 });
		// Stains and scuffs
		for (let i = 0; i < (width * height) / 60000; i++) {
			stain(between(x + 30, x + width - 30), between(y + 30, y + height - 30), between(8, 18), between(5, 10), 0.05);
		}
		if (room.floor !== 'tiles') straw(between(x + 20, x + width - 20), y + height - 16, 14, 6, 6);
	}

	// Which side of a door is inside: the side of the room it is on the wall of
	const roomOf = (p) => rooms.find((r) => p.x > r.x && p.x < r.x + r.width && p.y > r.y && p.y < r.y + r.height && r.walls);
	const inside = (d) => {
		const mx = (d.from.x + d.to.x) / 2;
		const my = (d.from.y + d.to.y) / 2;
		if (d.from.y === d.to.y) return roomOf({ x: mx, y: my + 10 }) ? 1 : -1;
		return roomOf({ x: mx + 10, y: my }) ? 1 : -1;
	};
	for (const d of map.doors) door(d, inside);
	for (const o of map.objects) thing(o, id);

	save(`maps/waterdeep/places/${id}`);
}

const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(), logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' });
try {
	for (const [index, id] of PLACES.entries()) {
		let module;
		try {
			module = await server.ssrLoadModule(`/src/lib/mockSources/level/waterdeep/places/${id}/map.ts`);
		} catch {
			console.log(`${id}: no map yet`);
			continue;
		}
		draw(id, module.map, module.rooms, 401 + index * 37);
	}
} finally {
	await server.close();
}
