// Draws the picture behind the home page: the title and an owlbear in a clearing, in pencil. Run: node scripts/draw-home.mjs
import {
	begin,
	between,
	blob,
	circle,
	circleShape,
	curve,
	disc,
	dot,
	ellipseShape,
	fill,
	hatch,
	jit,
	line,
	PAPER,
	PENCIL,
	rand,
	save,
	shade,
	stroke
} from './pencil.mjs';

const W = 1600;
const H = 1000;
const TAU = Math.PI * 2;
const HEAVY = { w: 5, o: 0.9, j: 1.6, passes: 3, step: 22 };
const LIGHT = { w: 2, o: 0.6, j: 1.2, passes: 1, step: 18 };

// Points round an egg shape: wider below the middle when bulge is positive
function egg(cx, cy, rx, ry, bulge = 0, count = 18) {
	return Array.from({ length: count }, (_, i) => {
		const a = (i / count) * TAU;
		const wide = 1 + bulge * Math.sin(a);
		return [cx + Math.cos(a) * rx * wide, cy + Math.sin(a) * ry];
	});
}

// A feather: a U open upwards, the way they overlap down a chest
function feather(x, y, r, options = {}) {
	circle(x, y, r, { w: 2.2, o: 0.6, j: 1, passes: 1, from: 0.15, sweep: Math.PI - 0.3, ...options });
}

// A pine, far off: a trunk and ragged boughs
function pine(x, base, height, o) {
	line(x, base, x, base - height, { w: 2.5, o, passes: 1 });
	for (let y = base - height + 14, half = 10; y < base - 20; y += between(16, 24), half += between(7, 11)) {
		stroke(
			[
				[x - half, y + between(8, 14)],
				[x - half * 0.4, y + 3],
				[x, y - 4],
				[x + half * 0.4, y + 3],
				[x + half, y + between(8, 14)]
			],
			{ w: 2, o, j: 2.2, passes: 2, step: 12 }
		);
		hatch(x - half, y, half * 2, 12, { angle: 70, gap: 5, w: 1, o: o * 0.6 });
	}
}

begin({ x: 0, y: 0, width: W, height: H }, 2026);

// --- The wood behind, faint, and the ground
for (let i = 0; i < 16; i++) {
	const x = 40 + i * 104 + jit(30);
	// Thinner where the owlbear stands
	if (x > 700 && x < 1560) continue;
	// Low on the left, where the title is written above them
	pine(x, 700 + jit(25), x < 900 ? between(220, 310) : between(280, 440), between(0.22, 0.4));
}
for (let i = 0; i < 9; i++) pine(120 + i * 180 + jit(50), 660 + jit(15), between(160, 240), 0.16);
curve(
	[
		[0, 760],
		[300, 742],
		[620, 770],
		[980, 770],
		[1300, 744],
		[W, 762]
	],
	{ w: 3, o: 0.6, j: 3, passes: 2 }
);
hatch(0, 770, W, 230, { angle: 8, gap: 16, w: 1.2, o: 0.22, j: 2 });
for (let i = 0; i < 90; i++) {
	const x = between(20, W - 20);
	const y = between(775, H - 20);
	for (let k = -1; k <= 1; k++) line(x + k * 4, y, x + k * 7 + jit(3), y - between(10, 22), { w: 1.4, o: 0.5, passes: 1 });
}
// Its shadow
fill(ellipseShape(1130, 892, 420, 50), PENCIL, 0.2);
hatch(750, 842, 760, 92, { shape: ellipseShape(1130, 888, 380, 46), angle: 12, gap: 6, w: 1.4, o: 0.4 });

// --- The title, lettered by hand in the top left corner
const LETTERS = {
	T: [[[0, 0], [1, 0]], [[0.5, 0], [0.5, 1]]],
	H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]],
	E: [[[1, 0], [0, 0], [0, 1], [1, 1]], [[0, 0.5], [0.8, 0.5]]],
	B: [[[0, 0], [0, 1]], [[0, 0], [0.7, 0], [0.9, 0.12], [0.9, 0.38], [0.7, 0.5], [0, 0.5]], [[0.7, 0.5], [1, 0.64], [1, 0.86], [0.75, 1], [0, 1]]],
	I: [[[0.5, 0], [0.5, 1]], [[0.15, 0], [0.85, 0]], [[0.15, 1], [0.85, 1]]],
	O: [[[0.5, 0], [0.15, 0.12], [0, 0.5], [0.15, 0.88], [0.5, 1], [0.85, 0.88], [1, 0.5], [0.85, 0.12], [0.5, 0]]],
	F: [[[1, 0], [0, 0], [0, 1]], [[0, 0.5], [0.75, 0.5]]],
	D: [[[0, 0], [0, 1]], [[0, 0], [0.6, 0], [0.95, 0.25], [1, 0.5], [0.95, 0.75], [0.6, 1], [0, 1]]],
	R: [[[0, 1], [0, 0], [0.7, 0], [0.95, 0.14], [0.95, 0.38], [0.7, 0.52], [0, 0.52]], [[0.5, 0.52], [1, 1]]],
	A: [[[0, 1], [0.5, 0], [1, 1]], [[0.2, 0.62], [0.8, 0.62]]],
	G: [[[0.95, 0.2], [0.7, 0], [0.3, 0], [0.03, 0.25], [0, 0.5], [0.03, 0.75], [0.3, 1], [0.7, 1], [0.97, 0.78], [1, 0.52], [0.55, 0.52]]],
	N: [[[0, 1], [0, 0], [1, 1], [1, 0]]]
};

// A line of the title from the point, the letters this wide and tall: heavy strokes gone over, never quite straight
function lettering(text, x, y, width, height) {
	const GAP = width * 0.3;
	const SPACE = width * 0.7;
	for (const letter of text) {
		if (letter === ' ') {
			x += SPACE;
			continue;
		}
		const lean = jit(2.5);
		const drop = jit(3);
		for (const part of LETTERS[letter]) {
			const points = part.map(([px, py]) => [x + px * width + (1 - py) * lean, y + drop + py * height]);
			stroke(points, { w: 9, o: 0.92, j: 1.4, passes: 3, step: 16 });
			stroke(points, { w: 2, o: 0.5, j: 3, passes: 1, step: 16 });
		}
		x += width + GAP;
	}
}
lettering('THE BITE OF', 220, 96, 50, 92);
lettering('THE DRAGON', 220, 222, 50, 92);
// Underlined in one go
curve(
	[
		[214, 338],
		[420, 330],
		[640, 340],
		[850, 332]
	],
	{ w: 4, o: 0.8, j: 2.5, passes: 2 }
);

// --- The owlbear, reared up and facing us: the hind paws, the body, the arms spread to maul, then the head
const CX = 1130;

for (const side of [-1, 1]) {
	const x = CX + side * 140;
	const foot = blob(egg(x, 850, 98, 52, 0.1), 0.24, HEAVY);
	shade(foot, x - 100, 798, 200, 104, { angle: side * 50, gap: 7, w: 1.6, o: 0.45 });
	for (const k of [-1, 0, 1]) {
		const tx = x + k * 44;
		blob(
			[
				[tx - 12, 874],
				[tx + 12, 874],
				[tx + side * 4, 928]
			],
			0.65,
			{ ...HEAVY, w: 3.5, step: 12 }
		);
	}
}

// Heavier at the shoulders than at the haunches, and shaggy all round
const outline = egg(CX, 610, 290, 275, -0.14, 24);
for (let i = 0; i < 150; i++) {
	const a = rand() * TAU;
	const wide = 1 - 0.14 * Math.sin(a);
	const x = CX + Math.cos(a) * 286 * wide;
	const y = 610 + Math.sin(a) * 271;
	line(x, y, x + Math.cos(a) * between(14, 30) + jit(4), y + Math.sin(a) * between(8, 20) + between(8, 20), { w: 2.6, o: 0.8, passes: 1 });
}
const body = blob(outline, 0.14, HEAVY);
shade(body, CX - 340, 330, 180, 560, { angle: 80, gap: 8, w: 1.9, o: 0.48, j: 1.5 });
shade(body, CX + 160, 330, 180, 560, { angle: 100, gap: 8, w: 1.9, o: 0.48, j: 1.5 });
// A ruff of feathers at the throat, then fur: long, matted strokes down the belly
for (let row = 0; row < 3; row++) {
	const y = 478 + row * 40;
	const half = 130 - row * 30;
	const r = 25;
	for (let x = CX - half + (row % 2 ? r : 0); x <= CX + half; x += r * 2) feather(x + jit(3), y + jit(3), r);
}
for (let i = 0; i < 260; i++) {
	const x = CX + jit(210);
	const y = between(560, 850);
	if (Math.hypot((x - CX) / 215, (y - 660) / 215) > 1) continue;
	const lean = (x - CX) / 16;
	line(x, y, x + lean + jit(3), y + between(18, 36), { w: between(1.6, 2.6), o: 0.55, passes: 1 });
}

for (const side of [-1, 1]) {
	const at = (dx, y) => [CX + side * dx, y];
	const arm = blob(
		[at(205, 400), at(330, 400), at(430, 490), at(458, 630), at(412, 704), at(340, 690), at(332, 580), at(280, 530), at(200, 510)],
		0.3,
		HEAVY
	);
	shade(arm, CX + side * 330 - 135, 390, 270, 330, { angle: 90 - side * 28, gap: 7, w: 1.9, o: 0.55, j: 1.5 });
	// Shaggy along the outside
	for (let k = 0; k < 9; k++) {
		const [x, y] = at(350 + k * 13, 412 + k * 30);
		line(x, y, x + side * between(16, 30), y + between(14, 28), { w: 2.6, o: 0.8, passes: 1 });
	}
	// Claws, long and hooked inwards
	for (let k = 0; k < 4; k++) {
		const [tx] = at(348 + k * 27, 0);
		blob(
			[
				[tx - 11, 688],
				[tx + 11, 688],
				[tx - side * 4, 740],
				[tx - side * 22, 790]
			],
			0.7,
			{ ...HEAVY, w: 3.5, step: 12 }
		);
	}
}

// The head, low between the shoulders: a bear's round ears, an owl's face
for (const side of [-1, 1]) {
	disc(CX + side * 150, 158, 50, 0.32, HEAVY);
	disc(CX + side * 150, 162, 26, 0.6, { ...HEAVY, w: 3 });
}
const head = blob(egg(CX, 290, 196, 165, 0.08, 20), 0.16, HEAVY);
shade(head, CX - 200, 120, 400, 100, { angle: 90, gap: 7, w: 1.7, o: 0.45, j: 1.5 });
for (let i = 0; i < 40; i++) {
	const a = Math.PI * (0.05 + 0.9 * rand());
	const x = CX + Math.cos(a) * 196 * (1 + 0.08 * Math.sin(a));
	const y = 290 + Math.sin(a) * 163;
	line(x, y, x + Math.cos(a) * 16 + jit(4), y + between(14, 28), { w: 2.4, o: 0.8, passes: 1 });
}
for (const side of [-1, 1]) {
	const ex = CX + side * 82;
	const ey = 276;
	// The disc of feathers round the eye, dark under it
	fill(circleShape(ex, ey, 70), PAPER, 0.6);
	circle(ex, ey, 70, { w: 2.4, o: 0.6, j: 1.6, passes: 2 });
	for (let k = 0; k < 24; k++) {
		const a = (k / 24) * TAU + jit(0.05);
		line(ex + Math.cos(a) * 38, ey + Math.sin(a) * 38, ex + Math.cos(a) * 68, ey + Math.sin(a) * 68, { w: 1.6, o: 0.5, passes: 1 });
	}
	hatch(ex - 50, ey + 14, 100, 50, { shape: circleShape(ex, ey + 8, 52), angle: 60, gap: 4, w: 1.5, o: 0.5 });
	// A small hard eye
	disc(ex, ey + 8, 27, 0, { ...HEAVY, w: 4 });
	fill(circleShape(ex - side * 6, ey + 12, 12), PENCIL, 0.95);
	fill(circleShape(ex - side * 6 - 4, ey + 8, 3.2), PAPER);
	// The brow, a dark slab slanting down to the beak and over the top of the eye
	const brow = blob(
		[
			[CX + side * 8, 246],
			[ex + side * 30, 208],
			[ex + side * 96, 176],
			[ex + side * 98, 214],
			[ex + side * 16, 270],
			[CX + side * 14, 292]
		],
		0.62,
		{ ...HEAVY, w: 4 }
	);
	shade(brow, CX - 200, 170, 400, 130, { angle: 90 + side * 30, gap: 5, w: 1.6, o: 0.6 });
}
// The beak wide open: the dark of the throat, the lower half dropped, the upper one hooked over it
blob(
	[
		[CX - 34, 350],
		[CX + 34, 350],
		[CX + 28, 430],
		[CX, 452],
		[CX - 28, 430]
	],
	0.88,
	{ ...HEAVY, w: 3.5 }
);
blob(
	[
		[CX - 30, 424],
		[CX + 30, 424],
		[CX + 14, 458],
		[CX, 474],
		[CX - 14, 458]
	],
	0.42,
	HEAVY
);
const beak = blob(
	[
		[CX - 46, 300],
		[CX, 272],
		[CX + 46, 300],
		[CX + 36, 356],
		[CX + 12, 384],
		[CX + 2, 418],
		[CX - 12, 384],
		[CX - 36, 356]
	],
	0.5,
	HEAVY
);
shade(beak, CX, 272, 50, 150, { angle: 60, gap: 5, w: 1.6, o: 0.6 });
line(CX, 284, CX, 340, { w: 2, o: 0.6, passes: 1 });
for (const side of [-1, 1]) dot(CX + side * 12, 312, 3, 0.9);
// A scar across the left brow
line(CX - 150, 196, CX - 96, 262, { w: 3, o: 0.9, passes: 2 });
for (const t of [0.25, 0.5, 0.75]) line(CX - 150 + 54 * t - 9, 196 + 66 * t + 6, CX - 150 + 54 * t + 9, 196 + 66 * t - 6, { w: 2, o: 0.8, passes: 1 });

// Leaves on the wind
for (let i = 0; i < 14; i++) {
	const x = between(60, W - 60);
	const y = between(380, 700);
	if (Math.abs(x - CX) < 480) continue;
	const a = rand() * TAU;
	stroke(
		[
			[x, y],
			[x + Math.cos(a) * 9 - Math.sin(a) * 4, y + Math.sin(a) * 9 + Math.cos(a) * 4],
			[x + Math.cos(a) * 18, y + Math.sin(a) * 18],
			[x + Math.cos(a) * 9 + Math.sin(a) * 4, y + Math.sin(a) * 9 - Math.cos(a) * 4]
		],
		{ ...LIGHT, closed: true, o: 0.4 }
	);
}

save('home/owlbear');
