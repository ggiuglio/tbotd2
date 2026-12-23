// Draws the pencil sketches of the alchemist's tower, in Darkhold: node scripts/draw-mage-tower.mjs
// The garden, then the two floors of the tower. They line up with the walls, doors and objects in
// src/lib/mockSources/campaign/ub/darkhold/tower-garden.ts and tower.ts: when those move, move them here too
import {
	PAPER,
	PENCIL,
	begin,
	beginRound,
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
	pebbles,
	rand,
	raw,
	rect,
	rectShape,
	save,
	stain,
	straw,
	stroke
} from './pencil.mjs';

const TAU = Math.PI * 2;
const at = (c, r, degrees) => [c.x + Math.cos((degrees * Math.PI) / 180) * r, c.y + Math.sin((degrees * Math.PI) / 180) * r];
// The ring between two circles, to clip shading to it
const ringShape = (c, outer, inner) =>
	`<path clip-rule="evenodd" fill-rule="evenodd" d="M${c.x - outer} ${c.y}a${outer} ${outer} 0 1 0 ${2 * outer} 0a${outer} ${outer} 0 1 0 ${-2 * outer} 0ZM${c.x - inner} ${c.y}a${inner} ${inner} 0 1 0 ${2 * inner} 0a${inner} ${inner} 0 1 0 ${-2 * inner} 0Z"/>`;

// A box seen from above, filled and outlined
function box(cx, cy, width, height, tone = 0.06, options = {}) {
	const x = cx - width / 2;
	const y = cy - height / 2;
	fill(rectShape(x, y, width, height), PAPER);
	if (tone) fill(rectShape(x, y, width, height), PENCIL, tone);
	rect(x, y, width, height, { w: 1.5, o: 0.9, j: 0.5, passes: 3, ...options });
	return { x, y };
}

// ============================================================================================
// The garden: 2000 by 1600, its wall from (100, 100) to (1900, 1500), the gate in the south from x 960 to 1040

{
	const MAP = { x: 0, y: 0, width: 2000, height: 1600 };
	const WALL = { left: 100, top: 100, right: 1900, bottom: 1500 };
	const GATE = [960, 1040];
	const TOWER = { x: 1000, y: 700 };
	const TOWER_RADIUS = 320;
	begin(MAP, 301);

	// --- Outside the wall: a dark cobbled lane all round
	fill(rectShape(0, 0, MAP.width, MAP.height), PENCIL, 0.2);
	for (let i = 0; i < 300; i++) {
		const x = between(0, MAP.width);
		const y = between(0, MAP.height);
		if (x > WALL.left - 20 && x < WALL.right + 20 && y > WALL.top - 20 && y < WALL.bottom + 20) continue;
		circle(x, y, between(4, 8), { w: 0.7, o: 0.35, j: 1.2, passes: 1 });
	}

	// --- The lawn: rough grass, darker under the trees
	fill(rectShape(WALL.left, WALL.top, WALL.right - WALL.left, WALL.bottom - WALL.top), PAPER);
	fill(rectShape(WALL.left, WALL.top, WALL.right - WALL.left, WALL.bottom - WALL.top), PENCIL, 0.05);
	for (let i = 0; i < 1300; i++) {
		const x = between(WALL.left + 10, WALL.right - 10);
		const y = between(WALL.top + 10, WALL.bottom - 10);
		for (const lean of [-0.5, 0, 0.45]) {
			const length = between(4, 8);
			line(x, y, x + Math.sin(lean) * length, y - Math.cos(lean) * length, { w: 0.6, o: 0.38, j: 0.3, passes: 1, over: 0 });
		}
	}

	// --- The gravel: from the gate to the tower, round it to the door on its west side, and out to the fountain and the bench
	const gravel = (shape, x, y, width, height, count) => {
		fill(shape, PAPER);
		fill(shape, PENCIL, 0.03);
		raw(`<clipPath id="gravel-${x}-${y}">${shape}</clipPath><g clip-path="url(#gravel-${x}-${y})">`);
		pebbles(x, y, width, height, count);
		for (let i = 0; i < count; i++) dot(between(x, x + width), between(y, y + height), 0.6, 0.35);
		raw('</g>');
	};
	const ringOut = TOWER_RADIUS + 48;
	gravel(ringShape(TOWER, ringOut, TOWER_RADIUS - 2), TOWER.x - ringOut, TOWER.y - ringOut, 2 * ringOut, 2 * ringOut, 480);
	gravel(rectShape(965, 1010, 70, 490), 965, 1010, 70, 490, 140);
	gravel(rectShape(505, 735, TOWER.x - ringOut - 495, 50), 505, 735, TOWER.x - ringOut - 495, 50, 40);
	gravel(rectShape(TOWER.x + ringOut - 10, 735, 1495 - TOWER.x - ringOut + 10, 50), TOWER.x + ringOut - 10, 735, 1495 - TOWER.x - ringOut + 10, 50, 40);
	for (const [x1, y1, x2, y2] of [
		[965, TOWER.y + ringOut - 4, 965, 1500],
		[1035, TOWER.y + ringOut - 4, 1035, 1500]
	]) {
		line(x1, y1, x2, y2, { w: 0.9, o: 0.5, j: 1 });
	}
	circle(TOWER.x, TOWER.y, TOWER_RADIUS + 48, { w: 0.9, o: 0.5, j: 1.2 });

	// --- Flower beds along the wall, gone to seed
	for (const [x, y, rx, ry] of [
		[850, 140, 170, 22],
		[1150, 140, 170, 22],
		[140, 600, 22, 130],
		[1860, 700, 22, 150],
		[700, 1460, 150, 22],
		[1300, 1460, 150, 22]
	]) {
		fill(ellipseShape(x, y, rx, ry), PAPER);
		fill(ellipseShape(x, y, rx, ry), PENCIL, 0.1);
		circle(x, y, Math.min(rx, ry), { w: 0.6, o: 0.3, j: 1, passes: 1 });
		stroke(
			Array.from({ length: 25 }, (_, i) => [x + Math.cos((i / 24) * TAU) * rx, y + Math.sin((i / 24) * TAU) * ry]),
			{ w: 1, o: 0.7, j: 1.2, step: 30 }
		);
		for (let i = 0; i < (rx * ry) / 90; i++) {
			const angle = rand() * TAU;
			const far = Math.sqrt(rand()) * 0.85;
			const fx = x + Math.cos(angle) * rx * far;
			const fy = y + Math.sin(angle) * ry * far;
			circle(fx, fy, between(2, 3.5), { w: 0.7, o: 0.6, j: 0.4, passes: 1 });
			dot(fx, fy, 0.8, 0.7);
		}
	}

	// --- The garden wall: a thick band of stone on the lines of the map, spikes along its top
	const band = 14;
	for (const [x, y, width, height] of [
		[WALL.left - band, WALL.top - band, WALL.right - WALL.left + 2 * band, band],
		[WALL.left - band, WALL.bottom, GATE[0] - WALL.left + band, band],
		[GATE[1], WALL.bottom, WALL.right - GATE[1] + band, band],
		[WALL.left - band, WALL.top, band, WALL.bottom - WALL.top],
		[WALL.right, WALL.top, band, WALL.bottom - WALL.top]
	]) {
		fill(rectShape(x, y, width, height), PAPER);
		fill(rectShape(x, y, width, height), PENCIL, 0.25);
		rect(x, y, width, height, { w: 1.6, o: 0.9, j: 0.4, passes: 2 });
		const long = width > height;
		for (let along = 0; along < (long ? width : height); along += between(18, 30)) {
			if (long) line(x + along, y + 1, x + along, y + height - 1, { w: 0.7, o: 0.5, passes: 1, over: 0 });
			else line(x + 1, y + along, x + width - 1, y + along, { w: 0.7, o: 0.5, passes: 1, over: 0 });
		}
		for (let along = 8; along < (long ? width : height); along += 16) {
			if (long) dot(x + along, y + height / 2, 1.3, 0.85);
			else dot(x + width / 2, y + along, 1.3, 0.85);
		}
	}
	// Shade along the inside of the wall
	hatch(WALL.left, WALL.top, WALL.right - WALL.left, 10, { o: 0.3 });
	hatch(WALL.left, WALL.top, 10, WALL.bottom - WALL.top, { o: 0.3 });
	// The gate: iron bars across the gap, and its posts
	for (let x = GATE[0] + 6; x < GATE[1] - 2; x += 9) line(x, WALL.bottom + 1, x, WALL.bottom + band - 1, { w: 1.8, o: 0.85, passes: 1, over: 0 });
	line(GATE[0], WALL.bottom + band / 2, GATE[1], WALL.bottom + band / 2, { w: 1.4, o: 0.8, passes: 1 });
	for (const x of [GATE[0] - 8, GATE[1] + 8]) {
		fill(rectShape(x - 9, WALL.bottom - 3, 18, band + 6), PAPER);
		fill(rectShape(x - 9, WALL.bottom - 3, 18, band + 6), PENCIL, 0.35);
		rect(x - 9, WALL.bottom - 3, 18, band + 6, { w: 1.6, o: 0.9, j: 0.3 });
	}

	// --- The trees: a dark crown of foliage over a shadow cast to the south-east
	function tree(x, y, r, cone) {
		fill(ellipseShape(x + r * 0.35, y + r * 0.4, r * 1.05, r * 0.95), PENCIL, 0.12);
		const crown = [];
		const bumps = cone ? 18 : 13;
		for (let i = 0; i <= bumps * 2; i++) {
			const angle = (i / (bumps * 2)) * TAU;
			const far = r * (i % 2 ? 1 : cone ? 0.9 : 0.84) + jit(r * 0.04);
			crown.push([x + Math.cos(angle) * far, y + Math.sin(angle) * far]);
		}
		const shape = circleShape(x, y, r);
		fill(shape, PAPER);
		fill(shape, PENCIL, cone ? 0.24 : 0.18);
		stroke(crown, { w: 1.4, o: 0.85, j: 0.8, step: 6, closed: true });
		hatch(x - r, y - r * 0.1, 2 * r, r * 1.1, { shape, angle: 45, gap: 3.2, o: 0.45 });
		for (let i = 0; i < r / 3; i++) {
			const angle = rand() * TAU;
			const far = Math.sqrt(rand()) * r * 0.7;
			circle(x + Math.cos(angle) * far, y + Math.sin(angle) * far, between(3, 6), { w: 0.6, o: 0.45, j: 0.6, passes: 1, from: rand() * TAU, sweep: 3.5 });
		}
		if (cone) {
			for (let k = 0; k < 8; k++) {
				const angle = (k / 8) * TAU + jit(0.1);
				line(x, y, x + Math.cos(angle) * r * 0.8, y + Math.sin(angle) * r * 0.8, { w: 0.6, o: 0.4, passes: 1, over: 0 });
			}
		}
	}
	[
		[260, 260, 44],
		[560, 190, 34],
		[1440, 190, 38],
		[1740, 280, 46],
		[240, 800, 36],
		[1760, 820, 40],
		[330, 1300, 40],
		[1660, 1330, 44],
		[640, 1240, 32],
		[1360, 1240, 32],
		[300, 520, 30],
		[1720, 560, 32]
	].forEach(([x, y, r], i) => tree(x, y, r, i % 2 === 1));

	// --- The fountain, an object at (460, 760) with radius 50: a dry basin, cracked, round a hooded statue
	{
		const [cx, cy] = [460, 760];
		fill(circleShape(cx, cy, 50), PAPER);
		fill(circleShape(cx, cy, 50), PENCIL, 0.1);
		fill(circleShape(cx, cy, 39), PENCIL, 0.04);
		circle(cx, cy, 50, { w: 2, o: 0.9, j: 0.6, passes: 3 });
		circle(cx, cy, 39, { w: 1.2, o: 0.75, j: 0.5 });
		for (let i = 0; i < 4; i++) crack(cx + jit(20), cy + jit(20), between(10, 22));
		stain(cx + 8, cy + 10, 14, 9, 0.12);
		fill(circleShape(cx, cy, 12), PAPER);
		fill(circleShape(cx, cy, 12), PENCIL, 0.3);
		circle(cx, cy, 12, { w: 1.4, o: 0.9, j: 0.3 });
		circle(cx, cy - 4, 5, { w: 1, o: 0.85, j: 0.2, passes: 1 });
		circle(cx + 8, cy + 3, 3, { w: 1, o: 0.85, j: 0.2, passes: 1 });
	}

	// --- The bench, an object at (1540, 760), 90 by 28: stone slab on two legs
	{
		const { x, y } = box(1540, 760, 90, 28, 0.12);
		for (const lx of [x + 10, x + 70]) hatch(lx, y + 2, 10, 24, { gap: 2.5, o: 0.4 });
		crack(x + 40, y + 6, 14, 1.3);
	}

	// --- The brazier, an object at (560, 640) with radius 14, glowing coals, and the guard's things by it
	{
		const [cx, cy] = [560, 640];
		stain(cx, cy + 4, 24, 18, 0.1);
		fill(circleShape(cx, cy, 14), PAPER);
		fill(circleShape(cx, cy, 14), PENCIL, 0.2);
		circle(cx, cy, 14, { w: 2, o: 0.9, j: 0.3, passes: 3 });
		for (let i = 0; i < 9; i++) {
			const angle = rand() * TAU;
			const far = rand() * 8;
			fill(circleShape(cx + Math.cos(angle) * far, cy + Math.sin(angle) * far, between(1.5, 3)), PENCIL, 0.75);
		}
		for (const angle of [0.4, 2.5, 4.6]) line(...at({ x: cx, y: cy }, 14, (angle * 180) / Math.PI), ...at({ x: cx, y: cy }, 20, (angle * 180) / Math.PI), { w: 2, o: 0.85 });
		straw(510, 662, 22, 12, 16);
		crate(502, 608, 10, 15);
	}

	// --- The tower from above: a cone of slates, darker on its north-east side, and the step at its door
	{
		const shape = circleShape(TOWER.x, TOWER.y, TOWER_RADIUS);
		fill(ellipseShape(TOWER.x + 50, TOWER.y + 60, TOWER_RADIUS, TOWER_RADIUS * 0.96), PENCIL, 0.16);
		fill(shape, PAPER);
		fill(shape, PENCIL, 0.14);
		for (let r = TOWER_RADIUS - 18; r > 24; r -= 18) {
			circle(TOWER.x, TOWER.y, r, { w: 0.7, o: 0.45, j: 0.4, passes: 1 });
			const count = Math.round((TAU * r) / 22);
			const offset = rand() * TAU;
			for (let k = 0; k < count; k++) {
				const angle = offset + (k / count) * TAU;
				line(TOWER.x + Math.cos(angle) * r, TOWER.y + Math.sin(angle) * r, TOWER.x + Math.cos(angle) * (r + 18), TOWER.y + Math.sin(angle) * (r + 18), {
					w: 0.5,
					o: 0.32,
					passes: 1,
					over: 0
				});
			}
		}
		// The shaded half, and the ridges running up to the point
		hatch(TOWER.x - TOWER_RADIUS, TOWER.y - TOWER_RADIUS, 2 * TOWER_RADIUS, 2 * TOWER_RADIUS, {
			shape: `<path d="M${TOWER.x} ${TOWER.y}L${at(TOWER, TOWER_RADIUS + 2, -150).join(' ')}A${TOWER_RADIUS + 2} ${TOWER_RADIUS + 2} 0 0 1 ${at(TOWER, TOWER_RADIUS + 2, 30).join(' ')}Z"/>`,
			gap: 3.6,
			o: 0.4
		});
		for (let k = 0; k < 12; k++) {
			line(TOWER.x, TOWER.y, ...at(TOWER, TOWER_RADIUS, k * 30 + 15), { w: 1.2, o: 0.7, j: 0.6 });
		}
		circle(TOWER.x, TOWER.y, TOWER_RADIUS, { w: 3, o: 0.95, j: 0.6, passes: 3 });
		circle(TOWER.x, TOWER.y, TOWER_RADIUS - 8, { w: 1, o: 0.6, j: 0.5, passes: 1 });
		fill(circleShape(TOWER.x, TOWER.y, 14), PAPER);
		fill(circleShape(TOWER.x, TOWER.y, 14), PENCIL, 0.5);
		circle(TOWER.x, TOWER.y, 14, { w: 1.8, o: 0.9, j: 0.2 });
		// The doorstep, the door being on the west side, between 170 and 190 degrees
		const [sx, sy1] = at(TOWER, TOWER_RADIUS, 190);
		const [, sy2] = at(TOWER, TOWER_RADIUS, 170);
		box(sx - 9, (sy1 + sy2) / 2, 16, sy2 - sy1 + 14, 0.1, { passes: 2 });
		stain(TOWER.x - TOWER_RADIUS - 50, TOWER.y, 16, 34, 0.08);
	}

	save('maps/darkhold/tower-garden');
}

// ============================================================================================
// The ground floor of the tower: the laboratory, a disc of radius 260 round (400, 430), the door out in the west, and the stairs east,
// 80 wide, up to the door of the upper floor at x 943

const GROUND = { x: 400, y: 430 };
const UPPER = { x: 1200, y: 430 };
const R = 260;
const STAIRS_HALF = 40;
const STAIRS_FROM = GROUND.x + Math.sqrt(R * R - STAIRS_HALF * STAIRS_HALF);
const STAIRS_TO = UPPER.x - Math.sqrt(R * R - STAIRS_HALF * STAIRS_HALF);

// Shading inside a round wall, and the wall itself as a heavy line
function roundEdge(c) {
	hatch(c.x - R, c.y - R, 2 * R, 2 * R, { shape: ringShape(c, R, R - 12), gap: 3, o: 0.42 });
	circle(c.x, c.y, R, { w: 2.6, o: 0.95, j: 0.8, passes: 3 });
}

{
	const AREA = { x: 130, y: 160, width: 820, height: 540 };
	begin(AREA, 302);
	// Solid stone all round
	fill(rectShape(AREA.x, AREA.y, AREA.width, AREA.height), PENCIL, 0.5);
	hatch(AREA.x, AREA.y, AREA.width, AREA.height, { angle: -45, gap: 4, o: 0.35 });

	const floor = `${circleShape(GROUND.x, GROUND.y, R)}${rectShape(STAIRS_FROM - 10, GROUND.y - STAIRS_HALF, STAIRS_TO - STAIRS_FROM + 20, 2 * STAIRS_HALF)}`;
	raw(`<clipPath id="ground-floor">${floor}</clipPath>`);
	fill(circleShape(GROUND.x, GROUND.y, R), PAPER);
	fill(rectShape(STAIRS_FROM - 10, GROUND.y - STAIRS_HALF, STAIRS_TO - STAIRS_FROM + 20, 2 * STAIRS_HALF), PAPER);
	raw('<g clip-path="url(#ground-floor)">');
	flagstones(GROUND.x - R, GROUND.y - R, 2 * R, 2 * R);
	// The stairs, going up east: a step every 18 pixels, worn in the middle
	for (let x = STAIRS_FROM; x < STAIRS_TO; x += 18) {
		line(x, GROUND.y - STAIRS_HALF, x, GROUND.y + STAIRS_HALF, { w: 1.1, o: 0.75, j: 0.4 });
		hatch(x, GROUND.y - STAIRS_HALF, 5, 2 * STAIRS_HALF, { gap: 2.5, o: 0.3 });
	}
	stain((STAIRS_FROM + STAIRS_TO) / 2, GROUND.y, (STAIRS_TO - STAIRS_FROM) / 2 - 10, 14, 0.06);
	raw('</g>');
	for (const y of [GROUND.y - STAIRS_HALF, GROUND.y + STAIRS_HALF]) line(STAIRS_FROM, y, STAIRS_TO, y, { w: 2.6, o: 0.95, j: 0.6, passes: 3 });
	roundEdge(GROUND);
	// Draw the wall again over the mouth of the stairs, where it is open
	fill(rectShape(STAIRS_FROM - 14, GROUND.y - STAIRS_HALF + 2, 16, 2 * STAIRS_HALF - 4), PAPER);
	flagstones(STAIRS_FROM - 14, GROUND.y - STAIRS_HALF + 2, 16, 2 * STAIRS_HALF - 4);

	// Shelves of jars round the north and the south of the wall, clear of the door in the west and the stairs in the east
	for (let degrees = 20; degrees < 345; degrees += 2.2) {
		if (degrees > 160 && degrees < 200) continue;
		if (degrees > 255 && degrees < 285) continue;
		const [x1, y1] = at(GROUND, R - 13, degrees);
		const [x2, y2] = at(GROUND, R - 30, degrees);
		if (Math.round(degrees * 10) % 3 === 0) line(x1, y1, x2, y2, { w: 0.6, o: 0.5, passes: 1, over: 0 });
		if (rand() < 0.55) {
			const [jx, jy] = at(GROUND, R - between(17, 26), degrees);
			circle(jx, jy, between(2.5, 4.5), { w: 0.8, o: 0.75, j: 0.3, passes: 1 });
		}
	}
	for (const [from, to] of [
		[20, 160],
		[200, 345]
	]) {
		stroke(
			Array.from({ length: 40 }, (_, i) => at(GROUND, R - 32, from + (i / 39) * (to - from))),
			{ w: 1.1, o: 0.75, j: 0.6, step: 20 }
		);
	}

	// The workbench, an object at (400, 300), 170 by 50: flasks, alembics, a book left open
	{
		const { x, y } = box(400, 300, 170, 50, 0.08);
		for (let i = 0; i < 9; i++) {
			const fx = x + 12 + i * 17 + jit(3);
			const fy = y + between(12, 38);
			fill(circleShape(fx, fy, between(4, 6)), PAPER);
			circle(fx, fy, between(4, 6), { w: 1, o: 0.85, j: 0.2, passes: 1 });
			if (rand() < 0.5) dot(fx, fy, 1.6, 0.6);
		}
		stroke(
			[
				[x + 40, y + 20],
				[x + 60, y + 10],
				[x + 85, y + 22]
			],
			{ w: 1, o: 0.8, j: 0.3, step: 40 }
		);
		box(x + 130, y + 26, 28, 20, 0.02, { w: 1, passes: 1 });
		line(x + 130, y + 16, x + 130, y + 36, { w: 0.8, o: 0.7, passes: 1, over: 0 });
	}

	// The cauldron, an object at (420, 610) with radius 32, over a dying fire
	{
		const [cx, cy] = [420, 610];
		stain(cx, cy, 44, 40, 0.12);
		for (let i = 0; i < 10; i++) {
			const angle = (i / 10) * TAU;
			line(...at({ x: cx, y: cy }, 30, (angle * 180) / Math.PI), ...at({ x: cx, y: cy }, 42, (angle * 180) / Math.PI + jit(8)), { w: 1.6, o: 0.6, j: 0.5 });
		}
		fill(circleShape(cx, cy, 32), PAPER);
		fill(circleShape(cx, cy, 32), PENCIL, 0.25);
		fill(circleShape(cx, cy, 24), PENCIL, 0.45);
		circle(cx, cy, 32, { w: 2.4, o: 0.95, j: 0.4, passes: 3 });
		circle(cx, cy, 24, { w: 1.2, o: 0.8, j: 0.4 });
		for (const [bx, by, br] of [
			[cx - 6, cy - 4, 4],
			[cx + 7, cy + 5, 3],
			[cx + 2, cy - 10, 2.5]
		]) {
			fill(circleShape(bx, by, br), PAPER, 0.6);
			circle(bx, by, br, { w: 0.8, o: 0.8, j: 0.2, passes: 1 });
		}
	}

	// The chest, an object at (545, 540), 50 by 34, bound in brass
	{
		const { x, y } = box(545, 540, 50, 34, 0.12);
		for (const bx of [x + 10, x + 40]) line(bx, y, bx, y + 34, { w: 2.2, o: 0.8, passes: 1, over: 0 });
		box(545, y + 30, 8, 7, 0.4, { w: 1, passes: 1 });
	}

	// The crate of bottles, an object at (255, 590), 36 by 36
	crate(255, 590, 18, 0);
	straw(290, 610, 18, 10, 12);
	// A rug inside the door, in the west
	{
		const [cx, cy] = [212, 430];
		fill(ellipseShape(cx, cy, 30, 70), PAPER);
		fill(ellipseShape(cx, cy, 30, 70), PENCIL, 0.1);
		stroke(
			Array.from({ length: 25 }, (_, i) => [cx + Math.cos((i / 24) * TAU) * 30, cy + Math.sin((i / 24) * TAU) * 70]),
			{ w: 1.1, o: 0.75, j: 0.5, step: 20 }
		);
		stroke(
			Array.from({ length: 25 }, (_, i) => [cx + Math.cos((i / 24) * TAU) * 21, cy + Math.sin((i / 24) * TAU) * 58]),
			{ w: 0.7, o: 0.5, j: 0.4, step: 20, passes: 1 }
		);
	}

	save('maps/darkhold/tower-ground');
}

// ============================================================================================
// The upper floor: the study and the bedroom, a disc of radius 260 round (1200, 430)

{
	beginRound({ x: UPPER.x - R, y: UPPER.y - R, width: 2 * R, height: 2 * R }, 303);
	// Boards running north to south
	for (let x = UPPER.x - R; x < UPPER.x + R; ) {
		const wide = between(24, 32);
		line(x, UPPER.y - R, x, UPPER.y + R, { w: 0.9, o: 0.5, j: 0.6 });
		for (let y = UPPER.y - R + between(20, 200); y < UPPER.y + R; y += between(140, 300)) {
			line(x, y, x + wide, y, { w: 0.9, o: 0.5, passes: 1, over: 0 });
		}
		for (let i = 0; i < 3; i++) {
			const gx = between(x + 4, x + wide - 4);
			const gy = between(UPPER.y - R, UPPER.y + R - 80);
			line(gx, gy, gx + jit(1.5), gy + between(40, 140), { w: 0.5, o: 0.22, j: 0.9, passes: 1 });
		}
		x += wide;
	}
	roundEdge(UPPER);

	// The rug in the middle: a border and a star in it
	{
		const [cx, cy] = [1200, 440];
		fill(rectShape(cx - 110, cy - 70, 220, 140), PAPER);
		fill(rectShape(cx - 110, cy - 70, 220, 140), PENCIL, 0.12);
		rect(cx - 110, cy - 70, 220, 140, { w: 1.2, o: 0.8, j: 0.5 });
		rect(cx - 98, cy - 58, 196, 116, { w: 0.8, o: 0.55, j: 0.4, passes: 1 });
		const star = [];
		for (let i = 0; i <= 10; i++) {
			const r = i % 2 ? 18 : 42;
			star.push(at({ x: cx, y: cy }, r, -90 + i * 36));
		}
		stroke(star, { w: 1, o: 0.7, j: 0.4, step: 40 });
		for (let x = cx - 108; x < cx + 110; x += 6) {
			line(x, cy - 70, x, cy - 76, { w: 0.5, o: 0.4, passes: 1, over: 0 });
			line(x, cy + 70, x, cy + 76, { w: 0.5, o: 0.4, passes: 1, over: 0 });
		}
	}

	// The desk, an object at (1250, 300), 120 by 56: papers everywhere, the candle, the inkwell
	{
		const { x, y } = box(1250, 300, 120, 56, 0.14);
		for (let i = 0; i < 7; i++) {
			const px = x + between(14, 96);
			const py = y + between(10, 40);
			const turn = between(-25, 25);
			fill(rectShape(px - 9, py - 6, 18, 12, turn), PAPER);
			raw(`<rect x="${(px - 9).toFixed(1)}" y="${(py - 6).toFixed(1)}" width="18" height="12" transform="rotate(${turn.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)})" stroke-width="0.8" stroke-opacity="0.8"/>`);
			for (const dy of [-2, 1, 4]) line(px - 6, py + dy, px + 5, py + dy, { w: 0.4, o: 0.4, passes: 1, over: 0 });
		}
		fill(circleShape(x + 100, y + 14, 5), PAPER);
		circle(x + 100, y + 14, 5, { w: 1, o: 0.85, j: 0.2, passes: 1 });
		dot(x + 100, y + 14, 1.6, 0.9);
		stain(x + 100, y + 14, 12, 12, 0.05);
		fill(circleShape(x + 16, y + 44, 4), PENCIL, 0.8);
		line(x + 16, y + 44, x + 26, y + 34, { w: 0.8, o: 0.8, passes: 1 });
	}

	// The globe, an object at (1090, 360) with radius 18
	{
		const [cx, cy] = [1090, 360];
		fill(circleShape(cx, cy, 18), PAPER);
		fill(circleShape(cx, cy, 18), PENCIL, 0.06);
		circle(cx, cy, 18, { w: 1.6, o: 0.9, j: 0.2, passes: 2 });
		circle(cx, cy, 13, { w: 0.6, o: 0.5, j: 0.2, passes: 1 });
		line(cx - 18, cy, cx + 18, cy, { w: 0.6, o: 0.5, passes: 1 });
		line(cx, cy - 18, cx, cy + 18, { w: 0.6, o: 0.5, passes: 1 });
		for (let i = 0; i < 6; i++) dot(cx + jit(11), cy + jit(11), 0.8, 0.7);
	}

	// The bed, an object at (1330, 545), 120 by 70: its pillow at the east, the sheets thrown back
	{
		const { x, y } = box(1330, 545, 120, 70, 0.05);
		box(x + 104, y + 35, 22, 52, 0.02, { w: 1.1, passes: 2 });
		stroke(
			[
				[x + 20, y + 4],
				[x + 40, y + 30],
				[x + 28, y + 50],
				[x + 50, y + 66]
			],
			{ w: 1, o: 0.7, j: 0.6, step: 40 }
		);
		hatch(x + 2, y + 2, 34, 66, { gap: 3, o: 0.3 });
		for (const [px, py] of [
			[x, y],
			[x + 120, y],
			[x, y + 70],
			[x + 120, y + 70]
		]) {
			fill(circleShape(px, py, 4.5), PAPER);
			circle(px, py, 4.5, { w: 1.3, o: 0.9, j: 0.2, passes: 1 });
		}
	}

	// The bookcase, an object at (1075, 540), 30 by 110: the spines of the books
	{
		const { x, y } = box(1075, 540, 30, 110, 0.2);
		for (let by = y + 4; by < y + 106; by += between(4, 7)) {
			line(x + 4, by, x + 26 - between(0, 6), by, { w: 0.8, o: 0.7, passes: 1, over: 0 });
		}
	}

	save('maps/darkhold/tower-upper');
}
