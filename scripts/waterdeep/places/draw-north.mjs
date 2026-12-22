// Draws the pencil sketches of the places of the North Ward of Waterdeep: node scripts/waterdeep/places/draw-north.mjs [ids...]
// Each is drawn from its own map, src/lib/mockSources/level/waterdeep/places/<id>/map.ts, loaded through Vite for its $lib
// imports: the floors it exports (rooms and passages, each with its kind of floor), its walls, doors and objects.
// So the picture lines up with the map by itself; what an object looks like is read from its id, e.g. a keg or a cage.
// Written to static/maps/waterdeep/places/<id>.svg, over the box of the map's first background
import { existsSync } from 'node:fs';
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
	rand,
	rect,
	rectShape,
	save,
	stain,
	straw,
	stroke
} from '../../pencil.mjs';

const PLACES = [
	'trollskull-tavern',
	'grinning-lion',
	'misty-beard',
	'maidens-tears',
	'lady-monsters-menagerie',
	'book-wyrms-treasure',
	'steam-and-steel',
	'holyhands-house',
	'hospice-of-st-laupsenn',
	'cassalanter-villa'
];

// --- Floors

function boards(x, y, width, height) {
	const right = x + width;
	const bottom = y + height;
	for (let row = y; row < bottom;) {
		const tall = Math.min(between(22, 30), bottom - row);
		if (row > y) line(x, row, right, row, { w: 0.8, o: 0.45, j: 0.6, over: 0 });
		for (let jx = x + between(20, 200); jx < right - 15; jx += between(120, 300)) {
			line(jx, row, jx, row + tall, { w: 0.8, o: 0.45, passes: 1, over: 0 });
			dot(jx - 4, row + 5, 0.7, 0.45);
			dot(jx + 4, row + tall - 5, 0.7, 0.45);
		}
		for (let i = 0; i < width / 110; i++) {
			const gx = between(x, right - 50);
			const gy = between(row + 4, row + tall - 4);
			line(gx, gy, Math.min(gx + between(25, 140), right), gy + jit(1.5), {
				w: 0.45,
				o: 0.2,
				j: 0.9,
				passes: 1,
				over: 0
			});
		}
		if (rand() < 0.35)
			circle(between(x + 15, right - 15), between(row + 7, row + tall - 7), between(1.5, 3), { w: 0.6, o: 0.4, j: 0.4, passes: 1 });
		row += tall;
	}
}

function tiles(x, y, width, height) {
	const size = 50;
	for (let tx = x; tx < x + width; tx += size)
		for (let ty = y; ty < y + height; ty += size) {
			const w = Math.min(size, x + width - tx);
			const h = Math.min(size, y + height - ty);
			if ((Math.round((tx - x) / size) + Math.round((ty - y) / size)) % 2) fill(rectShape(tx, ty, w, h), PENCIL, between(0.06, 0.09));
		}
	for (let tx = x + size; tx < x + width; tx += size) line(tx, y, tx, y + height, { w: 0.6, o: 0.4, j: 0.4, passes: 1, over: 0 });
	for (let ty = y + size; ty < y + height; ty += size) line(x, ty, x + width, ty, { w: 0.6, o: 0.4, j: 0.4, passes: 1, over: 0 });
}

function grass(x, y, width, height) {
	fill(rectShape(x, y, width, height), PENCIL, 0.025);
	for (let i = 0; i < (width * height) / 1500; i++) {
		const gx = between(x + 4, x + width - 4);
		const gy = between(y + 6, y + height - 2);
		for (const lean of [-0.5, 0, 0.45]) {
			const length = between(3, 6);
			line(gx, gy, gx + Math.sin(lean) * length, gy - Math.cos(lean) * length, {
				w: 0.5,
				o: 0.4,
				j: 0.3,
				passes: 1,
				over: 0
			});
		}
	}
}

const FLOORS = { boards, tiles, grass, flagstones };

// --- Things on the floor, each in its own footprint: a box (x, y, width, height) or a circle

const isRound = (o) => 'radius' in o;
const frame = (o) =>
	isRound(o)
		? {
				x: o.center.x - o.radius,
				y: o.center.y - o.radius,
				width: 2 * o.radius,
				height: 2 * o.radius
			}
		: {
				x: o.center.x - o.width / 2,
				y: o.center.y - o.height / 2,
				width: o.width,
				height: o.height
			};
const shapeOf = (o, grow = 0) =>
	isRound(o)
		? circleShape(o.center.x, o.center.y, o.radius + grow)
		: rectShape(o.center.x - o.width / 2 - grow, o.center.y - o.height / 2 - grow, o.width + 2 * grow, o.height + 2 * grow);

// A shadow down and to the right, paper over it, a tone and the outline gone over three times
function solid(o, tone = 0.06, heavy = 1.3) {
	const b = frame(o);
	const shadow = isRound(o) ? circleShape(o.center.x + 4, o.center.y + 5, o.radius) : rectShape(b.x + 4, b.y + 5, b.width, b.height);
	hatch(b.x, b.y, b.width + 8, b.height + 9, {
		shape: shadow,
		gap: 2.5,
		o: 0.45
	});
	fill(shapeOf(o), PAPER);
	if (tone) fill(shapeOf(o), PENCIL, tone);
	if (isRound(o))
		circle(o.center.x, o.center.y, o.radius - 0.5, {
			w: heavy,
			o: 0.85,
			j: 0.6,
			passes: 3
		});
	else
		rect(b.x + 0.5, b.y + 0.5, b.width - 1, b.height - 1, {
			w: heavy,
			o: 0.85,
			j: 0.5,
			passes: 3
		});
	return b;
}

// Lines along the longer side of a box, e.g. the planks of a counter
function planks(b, gap = 14) {
	if (b.width >= b.height)
		for (let y = b.y + gap; y < b.y + b.height - 4; y += gap)
			line(b.x + 4, y, b.x + b.width - 4, y, {
				w: 0.6,
				o: 0.45,
				passes: 1,
				over: 0
			});
	else
		for (let x = b.x + gap; x < b.x + b.width - 4; x += gap)
			line(x, b.y + 4, x, b.y + b.height - 4, {
				w: 0.6,
				o: 0.45,
				passes: 1,
				over: 0
			});
}

function cup(x, y) {
	fill(circleShape(x, y, 4.5), PAPER);
	circle(x, y, 4.3, { w: 0.9, o: 0.8, j: 0.3, passes: 1 });
	circle(x, y, 2.6, { w: 0.5, o: 0.6, j: 0.2, passes: 1 });
}

function counter(o) {
	const b = solid(o, 0.05);
	rect(b.x + 5, b.y + 5, b.width - 10, b.height - 10, {
		w: 0.6,
		o: 0.5,
		j: 0.5,
		passes: 1
	});
	planks(b, 13);
	const long = Math.max(b.width, b.height);
	for (let i = 0; i < long / 60; i++) {
		const t = between(0.1, 0.9);
		const across = between(0.3, 0.7);
		b.width >= b.height ? cup(b.x + t * b.width, b.y + across * b.height) : cup(b.x + across * b.width, b.y + t * b.height);
	}
}

function table(o) {
	if (!isRound(o)) return counter(o);
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.05);
	circle(x, y, r - 4, { w: 0.6, o: 0.5, j: 0.5, passes: 1 });
	const turn = rand() * Math.PI;
	const ux = Math.cos(turn);
	const uy = Math.sin(turn);
	for (let offset = -r + 10; offset < r - 6; offset += 12) {
		const half = Math.sqrt(Math.max(0, (r - 4) ** 2 - offset ** 2));
		line(x - uy * offset - ux * half, y + ux * offset - uy * half, x - uy * offset + ux * half, y + ux * offset + uy * half, {
			w: 0.6,
			o: 0.45,
			passes: 1,
			over: 0
		});
	}
	if (rand() < 0.7) cup(x + jit(r * 0.4), y + jit(r * 0.4));
}

function barrel(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.07, 1.2);
	circle(x, y, r - 3, { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
	for (const k of [-0.5, 0, 0.5]) {
		const half = Math.sqrt(1 - k * k) * (r - 3);
		line(x + k * (r - 3), y - half, x + k * (r - 3), y + half, {
			w: 0.5,
			o: 0.45,
			passes: 1,
			over: 0
		});
	}
	dot(x + 2, y - 2, 1.3, 0.8);
}

function vat(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.05, 1.4);
	for (const k of [0.82, 0.62]) circle(x, y, r * k, { w: 0.7, o: 0.55, j: 0.6, passes: 1 });
	fill(circleShape(x, y, r * 0.6), PENCIL, 0.1);
	for (let i = 0; i < 4; i++)
		circle(x + jit(r * 0.3), y + jit(r * 0.3), between(1.5, 3), {
			w: 0.5,
			o: 0.5,
			j: 0.2,
			passes: 1
		});
}

function crates(o) {
	const b = frame(o);
	const half = Math.min(b.width, b.height) / 2 - 2;
	const across = Math.max(1, Math.round(b.width / (2 * half + 4)));
	const down = Math.max(1, Math.round(b.height / (2 * half + 4)));
	hatch(b.x, b.y, b.width + 8, b.height + 9, {
		shape: rectShape(b.x + 4, b.y + 5, b.width, b.height),
		gap: 2.5,
		o: 0.45
	});
	for (let i = 0; i < across; i++)
		for (let k = 0; k < down; k++)
			crate(
				b.x + (b.width / across) * (i + 0.5),
				b.y + (b.height / down) * (k + 0.5),
				Math.min(b.width / across, b.height / down) / 2 - 2,
				jit(5)
			);
}

function chest(o) {
	const b = solid(o, 0.08);
	const lid = b.width >= b.height;
	if (lid) {
		line(b.x + 3, b.y + b.height * 0.4, b.x + b.width - 3, b.y + b.height * 0.4, { w: 0.8, o: 0.7, passes: 1, over: 0 });
		for (const t of [0.2, 0.8])
			line(b.x + b.width * t, b.y + 2, b.x + b.width * t, b.y + b.height - 2, {
				w: 1.6,
				o: 0.65,
				passes: 1,
				over: 0
			});
		rect(b.x + b.width / 2 - 3, b.y + b.height * 0.4 - 2, 6, 6, {
			w: 0.9,
			o: 0.85,
			passes: 1,
			j: 0.2
		});
	} else {
		line(b.x + b.width * 0.4, b.y + 3, b.x + b.width * 0.4, b.y + b.height - 3, { w: 0.8, o: 0.7, passes: 1, over: 0 });
		for (const t of [0.2, 0.8])
			line(b.x + 2, b.y + b.height * t, b.x + b.width - 2, b.y + b.height * t, {
				w: 1.6,
				o: 0.65,
				passes: 1,
				over: 0
			});
		rect(b.x + b.width * 0.4 - 2, b.y + b.height / 2 - 3, 6, 6, {
			w: 0.9,
			o: 0.85,
			passes: 1,
			j: 0.2
		});
	}
}

// Shelves, racks and cupboards: divided along their length, with things on them
function shelves(o, things = 'jars') {
	const b = solid(o, 0.05);
	const wide = b.width >= b.height;
	const long = wide ? b.width : b.height;
	const deep = wide ? b.height : b.width;
	const at = (t, d) => (wide ? [b.x + t, b.y + d] : [b.x + d, b.y + t]);
	for (let t = 40; t < long - 10; t += 40)
		line(...at(t, 2), ...at(t, deep - 2), {
			w: 0.8,
			o: 0.65,
			passes: 1,
			over: 0
		});
	for (let t = 6; t < long - 6; t += between(6, 10)) {
		if (t % 40 < 4 || t % 40 > 37) continue;
		if (things === 'books') {
			line(...at(t, 3), ...at(t, deep - between(3, deep / 2)), {
				w: between(1, 2),
				o: 0.6,
				passes: 1,
				over: 0
			});
		} else if (things === 'weapons') {
			if (rand() < 0.5)
				line(...at(t, 3), ...at(t + 3, deep - 3), {
					w: 1.1,
					o: 0.75,
					passes: 1,
					over: 0
				});
		} else {
			const [cx, cy] = at(t, deep / 2 + jit(deep / 5));
			circle(cx, cy, Math.min(3.5, deep / 5), {
				w: 0.7,
				o: 0.7,
				j: 0.3,
				passes: 1
			});
		}
	}
}

function fireplace(o, roaring = false) {
	const b = solid(o, 0.08);
	// The stones around it, and the firebox in the middle
	const inner = {
		x: b.x + b.width * 0.25,
		y: b.y + b.height * 0.25,
		width: b.width * 0.5,
		height: b.height * 0.5
	};
	for (let t = 0; t < 1; t += 0.2) {
		line(b.x + b.width * t, b.y, b.x + b.width * t, b.y + 4, {
			w: 0.6,
			o: 0.5,
			passes: 1,
			over: 0
		});
		line(b.x + b.width * t, b.y + b.height, b.x + b.width * t, b.y + b.height - 4, { w: 0.6, o: 0.5, passes: 1, over: 0 });
	}
	fill(rectShape(inner.x, inner.y, inner.width, inner.height), PENCIL, roaring ? 0.35 : 0.2);
	hatch(inner.x, inner.y, inner.width, inner.height, { gap: 2.2, o: 0.6 });
	hatch(inner.x, inner.y, inner.width, inner.height, {
		angle: -45,
		gap: 3,
		o: 0.45
	});
	rect(inner.x, inner.y, inner.width, inner.height, {
		w: 1,
		o: 0.8,
		passes: 2
	});
}

function stairs(o) {
	const b = solid(o, 0);
	const wide = b.width >= b.height;
	const long = wide ? b.width : b.height;
	const count = Math.round(long / 12);
	for (let k = 1; k < count; k++) {
		const t = (k * long) / count;
		if (wide)
			line(b.x + t, b.y + 2, b.x + t, b.y + b.height - 2, {
				w: 0.8,
				o: 0.6,
				passes: 1,
				over: 0
			});
		else
			line(b.x + 2, b.y + t, b.x + b.width - 2, b.y + t, {
				w: 0.8,
				o: 0.6,
				passes: 1,
				over: 0
			});
		const step = wide ? rectShape(b.x + t, b.y, long / count, b.height) : rectShape(b.x, b.y + t, b.width, long / count);
		fill(step, PENCIL, 0.015 * k);
	}
}

function heap(o) {
	const b = frame(o);
	straw(o.center.x, o.center.y, b.width / 2 - 2, b.height / 2 - 2, (b.width * b.height) / 50);
	for (let i = 0; i < 4; i++) {
		const angle = rand() * Math.PI;
		const length = Math.min(b.width, b.height) * between(0.3, 0.45);
		line(
			o.center.x - Math.cos(angle) * length,
			o.center.y - Math.sin(angle) * length,
			o.center.x + Math.cos(angle) * length,
			o.center.y + Math.sin(angle) * length,
			{ w: 2, o: 0.6, j: 0.5, passes: 1 }
		);
	}
}

function sacks(o) {
	const b = frame(o);
	hatch(b.x, b.y, b.width + 8, b.height + 9, {
		shape: rectShape(b.x + 4, b.y + 5, b.width, b.height),
		gap: 2.5,
		o: 0.35
	});
	const count = Math.max(2, Math.round((b.width * b.height) / 500));
	for (let i = 0; i < count; i++) {
		const rx = Math.min(b.width, b.height) * between(0.25, 0.35);
		const cx = between(b.x + rx, b.x + b.width - rx);
		const cy = between(b.y + rx * 0.8, b.y + b.height - rx * 0.8);
		fill(ellipseShape(cx, cy, rx, rx * 0.8), PAPER);
		fill(ellipseShape(cx, cy, rx, rx * 0.8), PENCIL, 0.06);
		circle(cx, cy, rx * 0.85, { w: 1, o: 0.8, j: 1, passes: 2 });
		dot(cx, cy - rx * 0.5, 1.2, 0.8);
	}
}

function cage(o) {
	const b = solid(o, 0.03, 1.5);
	rect(b.x + 3, b.y + 3, b.width - 6, b.height - 6, {
		w: 0.9,
		o: 0.7,
		passes: 1
	});
	if (b.width > 100) straw(o.center.x, o.center.y, b.width / 3, b.height / 3, (b.width * b.height) / 120);
	for (let x = b.x + 6; x < b.x + b.width - 3; x += 6)
		line(x, b.y + 3, x, b.y + b.height - 3, {
			w: 0.6,
			o: 0.55,
			passes: 1,
			over: 0
		});
	stain(o.center.x + jit(b.width / 5), o.center.y + jit(b.height / 5), b.width / 6, b.height / 8, 0.1);
}

function pen(o) {
	const b = solid(o, 0.03, 1.2);
	straw(o.center.x, o.center.y, b.width / 2 - 6, b.height / 2 - 6, (b.width * b.height) / 60);
	for (let x = b.x; x <= b.x + b.width; x += 20) {
		dot(x, b.y, 1.6, 0.9);
		dot(x, b.y + b.height, 1.6, 0.9);
	}
}

function anvil(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.08, 1.2);
	stroke(
		[
			[x - r * 0.7, y - r * 0.3],
			[x + r * 0.4, y - r * 0.3],
			[x + r * 0.95, y],
			[x + r * 0.4, y + r * 0.3],
			[x - r * 0.7, y + r * 0.3]
		],
		{ w: 1.4, o: 0.9, j: 0.3, closed: true, step: 40 }
	);
	fill(rectShape(x - r * 0.7, y - r * 0.3, r * 1.1, r * 0.6), PENCIL, 0.35);
}

function trough(o) {
	const b = solid(o, 0.05);
	rect(b.x + 4, b.y + 4, b.width - 8, b.height - 8, {
		w: 0.8,
		o: 0.65,
		passes: 1
	});
	fill(rectShape(b.x + 4, b.y + 4, b.width - 8, b.height - 8), PENCIL, 0.15);
	for (let i = 0; i < 4; i++) {
		const cx = between(b.x + 8, b.x + b.width - 8);
		const cy = between(b.y + 8, b.y + b.height - 8);
		circle(cx, cy, between(2, 4), {
			w: 0.5,
			o: 0.5,
			j: 0.3,
			passes: 1,
			from: 3.5,
			sweep: 2.5
		});
	}
}

function boiler(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.1, 1.6);
	for (const k of [0.8, 0.45]) circle(x, y, r * k, { w: 0.8, o: 0.65, j: 0.3, passes: 1 });
	for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) dot(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, 1, 0.85);
	for (const a of [3.4, 4.2])
		line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 30), y + Math.sin(a) * (r + 8), { w: 2.2, o: 0.6, passes: 1 });
}

function altar(o, candles = 3) {
	const b = solid(o, 0.04);
	const cloth = {
		x: b.x + b.width * 0.15,
		y: b.y + 3,
		width: b.width * 0.7,
		height: b.height - 6
	};
	rect(cloth.x, cloth.y, cloth.width, cloth.height, {
		w: 0.7,
		o: 0.6,
		passes: 1
	});
	hatch(cloth.x, cloth.y, cloth.width, cloth.height, { gap: 5, o: 0.18 });
	for (let i = 0; i < candles; i++) {
		const cx = cloth.x + (cloth.width * (i + 0.5)) / candles;
		const cy = b.y + b.height / 2;
		fill(circleShape(cx, cy, 2.5), PAPER);
		circle(cx, cy, 2.5, { w: 0.8, o: 0.85, j: 0.2, passes: 1 });
		dot(cx, cy, 0.9, 0.9);
	}
}

function bench(o) {
	const b = solid(o, 0.05);
	planks(b, 8);
	// The back, along the far side
	if (b.width >= b.height)
		line(b.x, b.y + 2.5, b.x + b.width, b.y + 2.5, {
			w: 3,
			o: 0.7,
			passes: 1,
			over: 0
		});
	else
		line(b.x + 2.5, b.y, b.x + 2.5, b.y + b.height, {
			w: 3,
			o: 0.7,
			passes: 1,
			over: 0
		});
}

function bed(o) {
	const b = solid(o, 0.03);
	const wide = b.width >= b.height;
	const pillow = wide
		? { x: b.x + 4, y: b.y + 5, width: 14, height: b.height - 10 }
		: { x: b.x + 5, y: b.y + 4, width: b.width - 10, height: 14 };
	fill(rectShape(pillow.x, pillow.y, pillow.width, pillow.height), PAPER);
	rect(pillow.x, pillow.y, pillow.width, pillow.height, {
		w: 0.8,
		o: 0.75,
		passes: 1
	});
	const blanket = wide
		? { x: b.x + 26, y: b.y + 2, width: b.width - 28, height: b.height - 4 }
		: { x: b.x + 2, y: b.y + 26, width: b.width - 4, height: b.height - 28 };
	hatch(blanket.x, blanket.y, blanket.width, blanket.height, {
		gap: 4,
		o: 0.25
	});
	if (wide)
		line(blanket.x, blanket.y, blanket.x, blanket.y + blanket.height, {
			w: 1,
			o: 0.7,
			passes: 1,
			over: 0
		});
	else
		line(blanket.x, blanket.y, blanket.x + blanket.width, blanket.y, {
			w: 1,
			o: 0.7,
			passes: 1,
			over: 0
		});
}

function fountain(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.04, 1.5);
	circle(x, y, r - 6, { w: 0.9, o: 0.7, j: 0.5, passes: 2 });
	fill(circleShape(x, y, r - 6), PENCIL, 0.08);
	for (const k of [0.75, 0.55]) circle(x, y, (r - 6) * k, { w: 0.4, o: 0.35, j: 1.2, passes: 1 });
	fill(circleShape(x, y, r * 0.22), PAPER);
	circle(x, y, r * 0.22, { w: 1.2, o: 0.85, j: 0.3, passes: 2 });
	dot(x, y, r * 0.08, 0.8);
}

function tree(o) {
	const { x, y } = o.center;
	const r = o.radius;
	fill(circleShape(x + 6, y + 7, r), PENCIL, 0.08);
	fill(circleShape(x, y, r), PAPER);
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * Math.PI * 2;
		circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.4, {
			w: 0.8,
			o: 0.6,
			j: 1,
			passes: 1,
			from: a - 1.3,
			sweep: 2.6
		});
	}
	for (let i = 0; i < r; i++) {
		const a = rand() * Math.PI * 2;
		const d = Math.sqrt(rand()) * r * 0.8;
		circle(x + Math.cos(a) * d, y + Math.sin(a) * d, between(2, 4), {
			w: 0.5,
			o: 0.4,
			j: 0.6,
			passes: 1,
			from: rand() * 6,
			sweep: 3
		});
	}
	dot(x, y, 2.5, 0.8);
}

function hedge(o) {
	const b = frame(o);
	hatch(b.x, b.y, b.width + 8, b.height + 9, {
		shape: rectShape(b.x + 4, b.y + 5, b.width, b.height),
		gap: 2.5,
		o: 0.4
	});
	fill(shapeOf(o), PAPER);
	rect(b.x + 1, b.y + 1, b.width - 2, b.height - 2, {
		w: 1,
		o: 0.7,
		j: 1.4,
		passes: 2
	});
	for (let i = 0; i < (b.width * b.height) / 40; i++) {
		circle(between(b.x + 4, b.x + b.width - 4), between(b.y + 4, b.y + b.height - 4), between(2, 4), {
			w: 0.5,
			o: 0.5,
			j: 0.6,
			passes: 1,
			from: rand() * 6,
			sweep: 3.5
		});
	}
}

// A figure on a plinth, seen from above
function statue(o) {
	const b = solid(o, 0.06, 1.3);
	const { x, y } = o.center;
	const r = Math.min(b.width, b.height) / 2;
	fill(circleShape(x, y, r * 0.55), PAPER);
	circle(x, y, r * 0.55, { w: 1.1, o: 0.85, j: 0.4, passes: 2 });
	circle(x, y - r * 0.15, r * 0.25, { w: 0.9, o: 0.8, j: 0.2, passes: 1 });
	hatch(x - r * 0.55, y, r * 1.1, r * 0.55, {
		shape: circleShape(x, y, r * 0.55),
		gap: 2.5,
		o: 0.35
	});
}

function bowl(o, things = 'water') {
	const { x, y } = o.center;
	const r = isRound(o) ? o.radius : Math.min(o.width, o.height) / 2;
	solid(o, 0.03, 1.1);
	circle(x, y, r * 0.75, { w: 0.6, o: 0.55, j: 0.4, passes: 1 });
	if (things === 'water')
		for (const k of [0.5, 0.3])
			circle(x, y, r * k, {
				w: 0.4,
				o: 0.35,
				j: 0.8,
				passes: 1,
				from: rand() * 6,
				sweep: 3
			});
	else
		for (let i = 0; i < 5; i++)
			circle(x + jit(r * 0.4), y + jit(r * 0.4), 1.2, {
				w: 0.6,
				o: 0.7,
				j: 0.1,
				passes: 1
			});
}

function harpsichord(o) {
	const b = solid(o, 0.08);
	const keys =
		b.width >= b.height
			? { x: b.x + 3, y: b.y + b.height - 12, width: b.width - 6, height: 9 }
			: { x: b.x + b.width - 12, y: b.y + 3, width: 9, height: b.height - 6 };
	fill(rectShape(keys.x, keys.y, keys.width, keys.height), PAPER);
	rect(keys.x, keys.y, keys.width, keys.height, { w: 0.7, o: 0.8, passes: 1 });
	const long = Math.max(keys.width, keys.height);
	for (let t = 4; t < long; t += 4) {
		if (keys.width > keys.height)
			line(keys.x + t, keys.y, keys.x + t, keys.y + keys.height, {
				w: 0.4,
				o: 0.6,
				passes: 1,
				over: 0
			});
		else
			line(keys.x, keys.y + t, keys.x + keys.width, keys.y + t, {
				w: 0.4,
				o: 0.6,
				passes: 1,
				over: 0
			});
	}
	for (let i = 0; i < 6; i++)
		line(b.x + 6, b.y + 8 + i * 6, b.x + b.width - 16, b.y + 6 + i * 7, {
			w: 0.4,
			o: 0.35,
			passes: 1,
			over: 0
		});
}

function perch(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.02, 1);
	line(x - r * 0.8, y, x + r * 0.8, y, { w: 2.4, o: 0.8, passes: 1 });
	dot(x, y, 2.2, 0.9);
}

function stand(o) {
	const { x, y } = o.center;
	const r = o.radius;
	solid(o, 0.03, 1);
	stroke(
		[
			[x - r * 0.7, y - r * 0.2],
			[x - r * 0.4, y - r * 0.55],
			[x + r * 0.4, y - r * 0.55],
			[x + r * 0.7, y - r * 0.2],
			[x + r * 0.45, y + r * 0.6],
			[x - r * 0.45, y + r * 0.6]
		],
		{ w: 1.2, o: 0.85, j: 0.3, closed: true, step: 40 }
	);
	hatch(x - r, y - r, 2 * r, 2 * r, {
		shape: circleShape(x, y, r * 0.55),
		gap: 3,
		o: 0.3
	});
}

function desk(o) {
	const b = solid(o, 0.05);
	planks(b, 12);
	for (let i = 0; i < 3; i++) {
		const px = between(b.x + 6, b.x + b.width - 22);
		const py = between(b.y + 5, b.y + b.height - 18);
		fill(rectShape(px, py, 16, 13, jit(15)), '#ffffff');
		rect(px, py, 16, 13, { w: 0.6, o: 0.7, passes: 1, j: 0.3 });
		for (let k = 3; k < 12; k += 3)
			line(px + 3, py + k, px + 13, py + k, {
				w: 0.4,
				o: 0.5,
				passes: 1,
				over: 0
			});
	}
	dot(b.x + b.width - 10, b.y + 8, 2, 0.85);
}

function stage(o) {
	const b = solid(o, 0.04, 1.6);
	planks(b, 9);
	hatch(b.x, b.y + b.height - 5, b.width, 5, { gap: 2.5, o: 0.5 });
}

function generic(o) {
	solid(o, 0.06);
}

// What an object looks like, from the words in its id: the first that matches
// From the id without the place's own in front, see drawObject()
const LOOKS = [
	[/hearth|fireplace|stove|forge|oven/, (o) => fireplace(o, /forge$/.test(o.id))],
	[/stairs/, stairs],
	[/bar$|counter/, counter],
	[/table|worktable|bench-work/, table],
	[/vat|tun|still/, vat],
	[/keg|barrel|cask|water|feed/, barrel],
	[/crate|coal/, crates],
	[/chest|strongbox|lockbox|coffer|offering|donation/, chest],
	[/bookcase|book-?shelves|shelves-books/, (o) => shelves(o, 'books')],
	[/rack-weapons|weapon-rack/, (o) => shelves(o, 'weapons')],
	[/shelves|shelf|pantry|cupboard|cabinet|sideboard|rack|ledgers/, (o) => shelves(o)],
	[/junk|heap|books-stack|stack/, heap],
	[/sacks/, sacks],
	[/cage/, cage],
	[/pen$/, pen],
	[/anvil/, anvil],
	[/trough/, trough],
	[/boiler/, boiler],
	[/altar/, (o) => altar(o, 5)],
	[/shrine/, (o) => altar(o, 2)],
	[/pew|bench|settle|settee/, bench],
	[/cot|bed/, bed],
	[/fountain/, fountain],
	[/tree/, tree],
	[/hedge/, hedge],
	[/statue|bust|wyrm|maiden/, statue],
	[/basin/, (o) => bowl(o)],
	[/terrarium|tank/, (o) => bowl(o, 'things')],
	[/harpsichord/, harpsichord],
	[/perch/, perch],
	[/armor-stand|stand/, stand],
	[/desk/, desk],
	[/stage/, stage]
];

// The id without the place's own at its front, e.g. 'keg-1' for 'trollskull-tavern-keg-1'
function drawObject(placeId, o) {
	const name = o.id.slice(placeId.length + 1);
	const look = LOOKS.find(([pattern]) => pattern.test(name));
	(look ? look[1] : generic)(o);
}

// --- A whole place

function draw(id, map, floors, seed) {
	const area = map.backgrounds[0].area;
	begin(area, seed);
	// The thickness of the walls between the rooms
	fill(rectShape(area.x, area.y, area.width, area.height), PENCIL, 0.08);
	hatch(area.x, area.y, area.width, area.height, { gap: 4.5, o: 0.35 });
	hatch(area.x, area.y, area.width, area.height, {
		angle: -45,
		gap: 9,
		o: 0.2
	});
	for (const floor of floors) {
		fill(rectShape(floor.x, floor.y, floor.width, floor.height), PAPER);
		FLOORS[floor.floor](floor.x, floor.y, floor.width, floor.height);
	}
	// Shading along the walls, on the side of the rooms: the other side is in the thick of the wall
	for (const { from, to } of map.walls) {
		const [x1, x2] = [Math.min(from.x, to.x), Math.max(from.x, to.x)];
		const [y1, y2] = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
		if (y1 === y2) hatch(x1, y1 - 8, x2 - x1, 16, { gap: 3.5, o: 0.35 });
		else hatch(x1 - 8, y1, 16, y2 - y1, { gap: 3.5, o: 0.35 });
	}
	// The thresholds of the doors
	for (const door of map.doors) {
		const across = door.from.y === door.to.y;
		const [a, b] = across ? [door.from.x, door.to.x].sort((p, q) => p - q) : [door.from.y, door.to.y].sort((p, q) => p - q);
		const sill = across ? rectShape(a, door.from.y - 5, b - a, 10) : rectShape(door.from.x - 5, a, 10, b - a);
		fill(sill, PAPER);
		fill(sill, PENCIL, 0.12);
		if (across) rect(a, door.from.y - 5, b - a, 10, { w: 0.9, o: 0.75, passes: 1 });
		else rect(door.from.x - 5, a, 10, b - a, { w: 0.9, o: 0.75, passes: 1 });
	}
	// Some wear on the floors
	for (const floor of floors) {
		if (floor.width < 100 || floor.floor === 'grass') continue;
		for (let i = 0; i < (floor.width * floor.height) / 60000; i++) {
			stain(
				between(floor.x + 30, floor.x + floor.width - 30),
				between(floor.y + 30, floor.y + floor.height - 30),
				between(8, 16),
				between(5, 10),
				0.05
			);
		}
	}
	for (const o of map.objects) drawObject(id, o);
	save(`maps/waterdeep/places/${id}`);
}

const wanted = process.argv.slice(2);
const server = await createServer({
	// A cache of its own: sharing the dev server's would leave it serving outdated dependencies
	cacheDir: 'node_modules/.vite-scripts',
	root: process.cwd(),
	logLevel: 'error',
	server: { middlewareMode: true },
	appType: 'custom'
});
try {
	for (const [index, id] of PLACES.entries()) {
		if (wanted.length && !wanted.includes(id)) continue;
		const file = `/src/lib/mockSources/level/waterdeep/places/${id}/map.ts`;
		if (!existsSync(`.${file}`)) {
			console.log(`${id}: no map yet`);
			continue;
		}
		const { map, floors } = await server.ssrLoadModule(file);
		draw(id, map, floors, 301 + index * 17);
	}
} catch (error) {
	console.error(error);
	process.exitCode = 1;
}
await server.close();
