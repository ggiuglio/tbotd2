// Draws the pencil sketches of the levels of Waterdeep: node scripts/waterdeep/draw.mjs [id...]
// From the shapes trace.py leaves in scripts/waterdeep/shapes, so run that first; writes static/maps/waterdeep/<id>.svg.
// Buildings are hatched and split into houses, the water rippled, the trees scribbled; the streets are bare paper.
// The fine shading is in SVG patterns rather than strokes, or a picture this large would weigh megabytes
import { readFileSync, readdirSync } from 'node:fs';
import { PAPER, PENCIL, begin, between, circle, f, fill, jit, rand, raw, save, stroke } from '../pencil.mjs';

const SHAPES = new URL('./shapes/', import.meta.url);
// The places the party can go into, from places.py: their names are written on the building, behind the door
const PLACES = JSON.parse(readFileSync(new URL('../../src/lib/mocks/levels/waterdeep/places.json', import.meta.url))).places;

// The outline of a shape and its holes as one SVG path, holes cut out
function pathOf({ outer, holes }) {
	const ring = (points) => `M${points.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join('L')}Z`;
	return `<path fill-rule="evenodd" d="${[outer, ...holes].map(ring).join('')}"/>`;
}

function inside([x, y], ring) {
	let result = false;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		const [xi, yi] = ring[i];
		const [xj, yj] = ring[j];
		if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) result = !result;
	}
	return result;
}
const inShape = (point, shape) => inside(point, shape.outer) && !shape.holes.some((hole) => inside(point, hole));

// Cobbles for the streets: rows of rounded stones laid like bricks, a little uneven, over a tile large enough
// not to look like a grid
function cobbles() {
	const size = 240;
	const rowHeight = 20;
	let stones = '';
	for (let y = 0; y < size; y += rowHeight) {
		let x = (y / rowHeight) % 2 ? -between(10, 20) : 0;
		while (x < size) {
			const w = between(24, 38);
			const h = rowHeight - between(3, 6);
			const left = x + between(1, 3);
			const top = y + between(1, 3);
			stones += `M${f(left + 4)} ${f(top)}h${f(w - 8)}q4 0 4 4v${f(h - 8)}q0 4-4 4h${f(8 - w)}q-4 0-4-4v${f(8 - h)}q0-4 4-4z`;
			x += w + between(1, 3);
		}
	}
	return `<pattern id="cobbles" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="${stones}" fill="none" stroke="${PENCIL}" stroke-opacity="0.16" stroke-width="1.1"/></pattern>`;
}

// Grass in the yards: short tufts scattered over a tile
function grass() {
	const size = 200;
	let tufts = '';
	for (let i = 0; i < 26; i++) {
		const x = rand() * size;
		const y = rand() * size;
		tufts += `M${f(x)} ${f(y)}l-3-7M${f(x + 3)} ${f(y)}l1-8M${f(x + 6)} ${f(y)}l4-6`;
	}
	return `<pattern id="grass" width="${size}" height="${size}" patternUnits="userSpaceOnUse"><path d="${tufts}" stroke="${PENCIL}" stroke-opacity="0.3" stroke-width="1.1" stroke-linecap="round"/></pattern>`;
}

// The font of the game, put in the picture itself: a picture shown as an image cannot load one from the page.
// Kalam (SIL Open Font License), letters of the Latin alphabet only
const FONT = readFileSync(new URL('./kalam-bold-latin.woff2', import.meta.url)).toString('base64');
const fontFace = () => `<style>@font-face{font-family:Kalam;font-weight:700;src:url(data:font/woff2;base64,${FONT}) format('woff2')}</style>`;

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Patterns, in map pixels: the two slopes of the roofs (the one in shade hatched closer), ripples for the water,
// cobbles for the streets, grass for the yards
const patterns = () => `
<pattern id="sunny" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V14" stroke="${PENCIL}" stroke-width="1.1" stroke-opacity="0.28"/></pattern>
<pattern id="shade" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="${PENCIL}" stroke-width="1.3" stroke-opacity="0.5"/></pattern>
<pattern id="waves" width="90" height="46" patternUnits="userSpaceOnUse"><path d="M4 12q9-7 18 0t18 0M48 35q9-7 18 0t18 0" fill="none" stroke="${PENCIL}" stroke-width="1.3" stroke-opacity="0.35" stroke-linecap="round"/></pattern>
${cobbles()}
${grass()}`;

function draw(id) {
	const { width, height, shapes, yards, houses, labels } = JSON.parse(readFileSync(new URL(`${id}.json`, SHAPES)));
	const MAP = { x: 0, y: 0, width, height };
	begin(MAP, [...id].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) >>> 0);
	raw(`<defs>${fontFace()}${patterns()}</defs>`);

	// The ground: cobbles over the whole sheet, covered where something else stands
	raw(`<rect x="0" y="0" width="${width}" height="${height}" fill="url(#cobbles)" stroke="none"/>`);

	const of = (kind) => shapes.filter((s) => s.kind === kind);

	for (const water of of('water')) {
		const shape = pathOf(water);
		fill(shape, PAPER);
		fill(shape, PENCIL, 0.06);
		raw(shape.replace('/>', ' fill="url(#waves)" stroke="none"/>'));
		// The shore, twice: the line and a fainter one just off it
		for (const ring of [water.outer, ...water.holes]) {
			stroke(ring, { w: 1.8, o: 0.7, j: 1, passes: 1, step: 30, closed: true });
		}
	}

	for (const trees of of('trees')) {
		const shape = pathOf(trees);
		fill(shape, PAPER);
		fill(shape, PENCIL, 0.05);
		// Crowns on a loose grid, each a scribbled circle
		const xs = trees.outer.map(([x]) => x);
		const ys = trees.outer.map(([, y]) => y);
		for (let y = Math.min(...ys) + 14; y < Math.max(...ys); y += 30) {
			for (let x = Math.min(...xs) + 14; x < Math.max(...xs); x += 32) {
				const point = [x + jit(9), y + jit(9)];
				if (!inShape(point, trees)) continue;
				circle(point[0], point[1], between(11, 19), { w: 1.2, o: 0.55, j: 1.5, passes: 1 });
			}
		}
		for (const ring of [trees.outer, ...trees.holes]) {
			stroke(ring, { w: 1.2, o: 0.45, j: 1.2, passes: 1, step: 30, closed: true });
		}
	}

	// The houses: one by one along every street, each roof with a sunny slope towards the street and one in shade
	// behind its ridge; behind them in a large block, a yard
	const buildings = of('building');
	for (const building of buildings) fill(pathOf(building), PAPER);
	for (const yard of yards) {
		const shape = pathOf(yard);
		fill(shape, '#8a7a4a', 0.06);
		raw(shape.replace('/>', ' fill="url(#grass)" stroke="none"/>'));
	}
	for (const house of houses) {
		raw(pathOf({ outer: house.outline, holes: [] }).replace('/>', ' fill="url(#sunny)" stroke="none"/>'));
		for (const back of house.back) raw(pathOf(back).replace('/>', ' fill="url(#shade)" stroke="none"/>'));
	}
	for (const house of houses) {
		stroke(house.outline, { w: 1.5, o: 0.75, j: 0.5, passes: 1, step: 40, closed: true });
		for (const ridge of house.ridge) stroke(ridge, { w: 1.3, o: 0.6, j: 0.4, passes: 1, step: 40 });
	}
	for (const building of buildings) {
		for (const ring of [building.outer, ...building.holes]) {
			stroke(ring, { w: 3, o: 0.9, j: 0.8, passes: 1, step: 30, closed: true });
		}
	}

	// The names of the streets and places, where the map of the city writes them: along the middle of the street,
	// as large as fits in it, on a halo of paper so the cobbles do not hide them
	for (const label of labels) {
		const size = Math.min(110, Math.max(50, label.height * 0.42));
		raw(
			`<text x="${f(label.x)}" y="${f(label.y)}" transform="rotate(${label.angle} ${f(label.x)} ${f(label.y)})" ` +
				`font-family="Kalam" font-weight="700" font-size="${f(size)}" text-anchor="middle" dominant-baseline="central" ` +
				`fill="${PENCIL}" fill-opacity="0.62" stroke="${PAPER}" stroke-width="${f(size * 0.18)}" stroke-opacity="0.85" ` +
				`paint-order="stroke" letter-spacing="${f(size * 0.04)}">${escape(label.text)}</text>`
		);
	}

	// The places, their name on the front of the building like a painted sign: dark, on a board of paper
	for (const place of PLACES.filter((p) => p.tile === id)) {
		const { x, y, angle } = place.label;
		const size = 44;
		raw(
			`<text x="${f(x)}" y="${f(y)}" transform="rotate(${angle} ${f(x)} ${f(y)})" ` +
				`font-family="Kalam" font-weight="700" font-size="${size}" text-anchor="middle" dominant-baseline="central" ` +
				`fill="${PENCIL}" stroke="${PAPER}" stroke-width="${f(size * 0.3)}" stroke-linejoin="round" ` +
				`paint-order="stroke">${escape(place.name)}</text>`
		);
	}

	save(`maps/waterdeep/${id}`);
}

const ids = process.argv.slice(2);
const all = readdirSync(SHAPES)
	.filter((name) => name.endsWith('.json'))
	.map((name) => name.slice(0, -'.json'.length));
for (const id of ids.length ? ids : all) draw(id);
