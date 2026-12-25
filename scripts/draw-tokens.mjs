// Draws the pencil sketch tokens of the characters and monsters: node scripts/draw-tokens.mjs
// Each is a portrait in a disc, in a box of 100, shown about 38 pixels wide on the map and smaller
// in the turn order: the lines are heavy and the shapes plain so they still read at that size
import { INK, PAPER, PENCIL, THIN, beginRound, between, blob, circle, circleShape, curve, disc, dot, fill, hatch, jit, line, raw, save, shade } from './pencil.mjs';

const BOX = { x: 0, y: 0, width: 100, height: 100 };

const mirror = (points) => points.map(([x, y]) => [100 - x, y]);

function token(name, seed, draw) {
	beginRound(BOX, seed);
	fill(circleShape(50, 50, 50), PENCIL, 0.12);
	hatch(0, 0, 100, 100, { angle: -45, gap: 5, w: 1, o: 0.22, j: 0.6 });
	draw();
	circle(50, 50, 47.6, { w: 3.4, o: 0.9, j: 0.5, passes: 3 });
	save(`tokens/${name}`);
}

// --- Borin, a dwarf warrior: helmet, heavy brows, a big nose and a beard braided with iron rings

token('borin', 101, () => {
	const mail = blob([[6, 100], [12, 78], [30, 68], [70, 68], [88, 78], [94, 100]], 0.16);
	shade(mail, 6, 66, 88, 34, { gap: 3.5 });
	shade(mail, 6, 66, 88, 34, { gap: 3.5, angle: -45 });
	blob([[27, 34], [73, 34], [75, 52], [66, 58], [50, 60], [34, 58], [25, 52]]);
	const beard = blob([[23, 48], [21, 70], [31, 88], [50, 97], [69, 88], [79, 70], [77, 48], [66, 57], [50, 61], [34, 57]], 0.06);
	for (let x = 28; x <= 72; x += 5.5) {
		const top = 60 + Math.abs(x - 50) * -0.15;
		curve([[x, top], [x + (x - 50) * 0.06 + jit(1.5), 76], [50 + (x - 50) * 0.7, 93 - Math.abs(x - 50) * 0.3]], { ...THIN, w: 1.3 });
	}
	shade(beard, 54, 56, 26, 40, { o: 0.35 });
	for (const x of [40, 60]) {
		disc(x, 85, 3.2, 0.3, { w: 2 });
	}
	// The moustache, the nose over it, the eyes and the brows
	for (const points of [[[50, 56], [40, 64], [29, 60]]]) {
		curve(points, { w: 4 });
		curve(mirror(points), { w: 4 });
	}
	disc(50, 49, 6.5, 0.05, { w: 2.6 });
	for (const x of [39, 61]) dot(x, 45, 2.4, 0.95);
	line(31, 39, 45, 42, { w: 4.5, o: 0.9, j: 0.6 });
	line(69, 39, 55, 42, { w: 4.5, o: 0.9, j: 0.6 });
	const helmet = blob([[23, 37], [25, 21], [36, 9], [50, 5], [64, 9], [75, 21], [77, 37]], 0.14);
	shade(helmet, 52, 5, 26, 28, { o: 0.45 });
	line(24, 30, 76, 30, { w: 2.2, o: 0.85, j: 0.6 });
	line(50, 5, 50, 30, { w: 2.2, o: 0.85, j: 0.5 });
	for (let x = 30; x <= 70; x += 8) dot(x, 33.5, 1.4, 0.9);
});

// --- Aria, an elf thief: a dark hood, long ears, narrow eyes, and her bow over one shoulder

token('aria', 102, () => {
	curve([[78, 66], [90, 76], [93, 100]], { w: 3.4 });
	line(80, 66, 97, 96, { w: 1, o: 0.7, passes: 1 });
	const cloak = blob([[10, 100], [18, 80], [36, 70], [64, 70], [82, 80], [90, 100]], 0.32);
	shade(cloak, 10, 68, 80, 32, { gap: 3.2 });
	const hood = blob([[22, 62], [19, 36], [30, 14], [50, 5], [70, 14], [81, 36], [78, 62], [66, 74], [50, 79], [34, 74]], 0.32);
	shade(hood, 18, 4, 64, 76, { gap: 3.2, o: 0.55 });
	shade(hood, 52, 4, 30, 76, { gap: 4, angle: -45, o: 0.4 });
	const ear = [[27, 43], [5, 27], [25, 56]];
	blob(ear, 0.03, { w: 2.6 });
	blob(mirror(ear), 0.03, { w: 2.6 });
	line(24, 46, 13, 35, { ...THIN, w: 1.2 });
	line(76, 46, 87, 35, { ...THIN, w: 1.2 });
	const face = blob([[34, 34], [50, 27], [66, 34], [68, 50], [60, 66], [50, 72], [40, 66], [32, 50]]);
	shade(face, 58, 40, 12, 28, { o: 0.3 });
	// A lock of hair across the brow
	for (const lift of [0, 2.5, 5]) curve([[38, 31 + lift], [50, 31 + lift * 0.6], [64, 40 + lift * 0.4]], { ...THIN, w: 1.5 });
	for (const eye of [[[37, 47], [43, 43], [48, 47]]]) {
		curve(eye, { w: 2.6 });
		curve(mirror(eye), { w: 2.6 });
	}
	dot(43, 46.5, 2, 0.95);
	dot(57, 46.5, 2, 0.95);
	line(36, 41, 47, 39.5, { w: 1.8, o: 0.85, j: 0.4 });
	line(64, 41, 53, 39.5, { w: 1.8, o: 0.85, j: 0.4 });
	curve([[50, 48], [48.5, 56], [51.5, 57]], { ...THIN, w: 1.6 });
	curve([[44, 63], [51, 64.5], [57, 61.5]], { w: 2.2 });
});

// --- Cedric, a paladin: a great helm with a sunburst on the brow, over polished plate

token('cedric', 103, () => {
	const pauldron = [[3, 100], [7, 78], [23, 69], [35, 77], [32, 100]];
	for (const points of [pauldron, mirror(pauldron)]) {
		const shape = blob(points, 0.1);
		shade(shape, points === pauldron ? 18 : 80, 68, 18, 32, { o: 0.4 });
	}
	curve([[9, 84], [20, 77], [30, 83]], THIN);
	curve(mirror([[9, 84], [20, 77], [30, 83]]), THIN);
	blob([[30, 100], [32, 79], [50, 86], [68, 79], [70, 100]], 0.14);
	const helm = blob([[28, 13], [72, 13], [77, 30], [75, 69], [50, 81], [25, 69], [23, 30]], 0.05);
	shade(helm, 56, 13, 22, 68, { o: 0.4 });
	line(50, 34, 50, 80, { w: 3, o: 0.9, j: 0.5 });
	line(24, 33, 76, 33, { w: 2, o: 0.85, j: 0.5 });
	raw(`<path d="M29 39L47 41L47 46L29 45ZM71 39L53 41L53 46L71 45Z" fill="${PENCIL}" fill-opacity="0.92" stroke-width="1.5"/>`);
	for (const [x, y] of [[36, 56], [42, 58], [36, 63], [42, 65], [64, 56], [58, 58], [64, 63], [58, 65]]) dot(x, y, 1.5, 0.9);
	for (let x = 30; x <= 70; x += 8) dot(x, 17, 1.2, 0.85);
	// The sunburst
	disc(50, 24, 3.4, 0, { w: 2 });
	for (let i = 0; i < 8; i++) {
		const angle = (i / 8) * Math.PI * 2;
		line(50 + Math.cos(angle) * 5, 24 + Math.sin(angle) * 5, 50 + Math.cos(angle) * 8.5, 24 + Math.sin(angle) * 8.5, { w: 1.8, o: 0.9, passes: 1, over: 0 });
	}
});

// --- The innkeeper: round and balding, worried brows, a moustache, a bead of sweat, an apron

token('innkeeper', 104, () => {
	blob([[5, 100], [11, 82], [32, 74], [68, 74], [89, 82], [95, 100]], 0.1);
	const apron = blob([[35, 100], [37, 83], [63, 83], [65, 100]]);
	line(38, 83, 43, 72, { w: 2.2, o: 0.85, j: 0.4 });
	line(62, 83, 57, 72, { w: 2.2, o: 0.85, j: 0.4 });
	fill(circleShape(46, 93, 4), PENCIL, 0.22);
	fill(circleShape(56, 90, 2.5), PENCIL, 0.2);
	shade(apron, 52, 83, 14, 17, { o: 0.3 });
	disc(21, 46, 5.5, 0.05, { w: 2.4 });
	disc(79, 46, 5.5, 0.05, { w: 2.4 });
	fill(circleShape(50, 44, 29), PAPER);
	circle(50, 44, 29, { ...INK, j: 0.9 });
	hatch(60, 30, 20, 40, { shape: circleShape(50, 44, 28), gap: 4, w: 1.1, o: 0.3 });
	// What hair is left, over the ears
	for (const side of [1, -1]) {
		for (let i = 0; i < 5; i++) {
			const x = 50 - side * (27 - i * 1.5);
			const y = 36 - i * 3.6;
			curve([[x, y + 4], [x - side * 4, y], [x + side * 1, y - 4]], { ...THIN, w: 1.8 });
		}
	}
	for (const x of [40, 60]) {
		disc(x, 43, 4, 0, { w: 2 });
		dot(x + 0.5, 43.5, 1.7, 0.95);
	}
	line(32, 37, 45, 31.5, { w: 3, o: 0.9, j: 0.5 });
	line(68, 37, 55, 31.5, { w: 3, o: 0.9, j: 0.5 });
	circle(50, 51, 4.5, { w: 2.2, o: 0.85, j: 0.4, from: 0.3, sweep: 2.6, passes: 1 });
	curve([[50, 57], [43, 61], [36, 58]], { w: 3.2 });
	curve([[50, 57], [57, 61], [64, 58]], { w: 3.2 });
	curve([[42, 66], [46, 64], [50, 66.5], [54, 64], [58, 66]], { w: 2 });
	curve([[38, 71], [50, 76], [62, 71]], { ...THIN, w: 1.4 });
	// The bead of sweat
	blob([[72, 18], [76, 27], [72, 31], [68, 27]], 0, { w: 1.8, step: 40 });
});

// --- The mad hermit: wild hair, one eye wider than the other, a scraggly beard, rags and a thighbone

token('hermit', 105, () => {
	// The thighbone he waves
	raw(`<line x1="80" y1="96" x2="90" y2="60" stroke-width="7" stroke-opacity="0.9"/>`);
	for (const [x, y] of [[87, 57], [93, 59]]) disc(x, y, 4, 0, { w: 2 });
	raw(`<line x1="80" y1="96" x2="90" y2="61" stroke="${PAPER}" stroke-width="3.6"/>`);
	const rags = blob([[13, 100], [21, 84], [36, 76], [64, 76], [79, 84], [87, 100]], 0.18);
	shade(rags, 13, 76, 74, 24, { gap: 3.5 });
	curve([[30, 100], [34, 92], [38, 98], [42, 90], [46, 97]], { ...THIN, step: 40 });
	// Hair standing every way
	const hair = [];
	for (let i = 0; i <= 26; i++) {
		const angle = Math.PI * 0.82 + (i / 26) * Math.PI * 1.36;
		const far = i % 2 === 0 ? between(24, 28) : between(38, 46);
		hair.push([50 + Math.cos(angle) * far, 42 + Math.sin(angle) * far * 0.95]);
	}
	const mane = blob(hair, 0.12, { w: 2.4, step: 40, j: 0.6 });
	shade(mane, 4, 0, 92, 62, { gap: 4.5, o: 0.35 });
	const beard = blob([[37, 56], [32, 74], [39, 91], [50, 98], [60, 90], [67, 74], [63, 56], [50, 63]], 0.05, { j: 1.5 });
	for (let x = 37; x <= 63; x += 4.5) curve([[x, 64], [x + jit(3), 78], [50 + (x - 50) * 0.5 + jit(2), 93]], { ...THIN, w: 1.2, j: 1 });
	const face = blob([[36, 30], [50, 25], [64, 30], [66, 46], [60, 59], [50, 64], [40, 59], [34, 46]]);
	shade(face, 35, 48, 8, 12, { gap: 3, o: 0.45 });
	shade(face, 58, 48, 8, 12, { gap: 3, o: 0.45 });
	disc(42, 42, 6, 0, { w: 2.2 });
	disc(59, 42.5, 4.4, 0, { w: 2.2 });
	dot(42.5, 42.5, 1.6, 0.95);
	dot(58.5, 43, 1.4, 0.95);
	curve([[34, 35], [40, 32], [45, 35.5]], { w: 2.2 });
	curve([[55, 37], [60, 35], [65, 37.5]], { w: 2.2 });
	curve([[50, 44], [48, 53], [52, 54]], { ...THIN, w: 1.8 });
	// A crooked grin with a tooth or two
	raw(`<path d="M43 58Q50 56 58 59Q52 65 43 58Z" fill="${PENCIL}" fill-opacity="0.9" stroke-width="1.6"/>`);
	raw(`<rect x="47" y="57.6" width="2.6" height="2.8" fill="${PAPER}" stroke="none"/>`);
	raw(`<rect x="52.5" y="58.2" width="2.2" height="2.4" fill="${PAPER}" stroke="none"/>`);
});

// --- The goblins: one head, and what each carries

function goblin(squint) {
	blob([[22, 100], [28, 85], [40, 78], [60, 78], [72, 85], [78, 100]], 0.28);
	const ear = [[30, 42], [2, 28], [9, 39], [4, 46], [28, 58]];
	for (const points of [ear, mirror(ear)]) {
		blob(points, 0.18, { w: 2.6, step: 40 });
	}
	curve([[26, 47], [12, 37]], { ...THIN, w: 1.3 });
	curve([[74, 47], [88, 37]], { ...THIN, w: 1.3 });
	const head = blob([[28, 30], [39, 16], [61, 16], [72, 30], [75, 48], [64, 66], [50, 73], [36, 66], [25, 48]], 0.18);
	shade(head, 56, 16, 20, 56, { o: 0.45 });
	for (const [x, y] of [[41, 21], [56, 19], [63, 25]]) circle(x, y, 1.5, { w: 1, o: 0.6, j: 0.2, passes: 1 });
	// Slanted eyes with slit pupils under an angry brow
	const eye = [[31, 40], [40, 36], [47, 43], [39, 47]];
	blob(eye, 0, { w: 2, step: 40 });
	line(39.5, 38, 39.5, 46, { w: 2.2, o: 0.95, passes: 1, over: 0 });
	if (squint) {
		curve([[53, 43], [61, 41.5], [69, 40]], { w: 3 });
	} else {
		blob(mirror(eye), 0, { w: 2, step: 40 });
		line(60.5, 38, 60.5, 46, { w: 2.2, o: 0.95, passes: 1, over: 0 });
	}
	line(29, 33, 47, 39, { w: 4, o: 0.92, j: 0.5 });
	line(71, 33, 53, 39, { w: 4, o: 0.92, j: 0.5 });
	curve([[50, 43], [45.5, 54], [52.5, 56]], { w: 2.4 });
	// A wide grin full of teeth
	const grin = [[35, 59], [50, 62], [65, 59], [58, 67], [50, 69], [42, 67]];
	blob(grin, 0, { w: 2.2, step: 40 });
	curve([[38, 61], [41, 66], [44, 61.5], [47, 67], [50, 62], [53, 67], [56, 61.5], [59, 66], [62, 61]], { w: 1.4, j: 0.3, passes: 1 });
}

token('goblin', 106, () => {
	// A notched blade
	blob([[81, 100], [79, 38], [84, 26], [89, 38], [88, 58], [84.5, 61], [88, 65], [87, 100]], 0.05, { w: 2.2, step: 40 });
	line(84, 36, 84, 96, { ...THIN, w: 1 });
	goblin(false);
});

token('goblin-pike', 107, () => {
	// A pike, and a necklace of teeth
	line(87, 100, 81, 16, { w: 4.2, o: 0.9, j: 0.5 });
	blob([[76.5, 20], [80, 1], [86, 19], [81.5, 23]], 0.06, { w: 2.2, step: 40 });
	goblin(false);
	curve([[36, 80], [39, 87], [42, 82], [46, 90], [50, 84], [54, 90], [58, 82], [61, 87], [64, 80]], { w: 1.8, j: 0.3 });
});

token('goblin-archer', 108, () => {
	// A shortbow on one side, arrows over the other shoulder
	curve([[17, 100], [5, 72], [8, 42], [19, 18]], { w: 3.6 });
	line(17, 100, 19, 18, { w: 1, o: 0.75, passes: 1, over: 0 });
	for (const [x, lean] of [[74, 5], [79, 8], [84, 11]]) {
		line(x, 86, x + lean, 54, { w: 1.6, o: 0.85, j: 0.3 });
		for (const dy of [0, 4]) {
			line(x + lean - 3, 56 + dy + 3, x + lean, 54 + dy, { w: 1.2, o: 0.8, passes: 1, over: 0 });
			line(x + lean + 3, 56 + dy + 3, x + lean, 54 + dy, { w: 1.2, o: 0.8, passes: 1, over: 0 });
		}
	}
	goblin(true);
});

// --- The ogre: a slab of a head, a heavy brow, tusks, a scar, and its club behind one shoulder

token('ogre', 109, () => {
	const club = blob([[73, 62], [69, 22], [77, 6], [91, 7], [96, 24], [89, 62]], 0.22);
	shade(club, 69, 5, 28, 58, { gap: 3.5 });
	for (const [x, y] of [[80, 16], [87, 30], [78, 34]]) circle(x, y, 2.4, { w: 1.4, o: 0.8, j: 0.3 });
	const shoulders = blob([[-2, 100], [1, 74], [22, 62], [78, 62], [99, 74], [102, 100]], 0.24);
	shade(shoulders, 0, 60, 100, 40, { gap: 3.5 });
	disc(21, 44, 6.5, 0.14, { w: 2.4 });
	disc(79, 44, 6.5, 0.14, { w: 2.4 });
	const head = blob([[26, 34], [32, 14], [50, 7], [68, 14], [74, 34], [79, 54], [70, 75], [50, 83], [30, 75], [21, 54]], 0.14);
	shade(head, 58, 8, 22, 76, { o: 0.45 });
	for (const [x, y] of [[40, 17], [58, 14], [64, 24], [33, 26]]) circle(x, y, 1.8, { w: 1.1, o: 0.65, j: 0.2, passes: 1 });
	curve([[29, 37], [41, 41], [50, 38.5], [59, 41], [71, 37]], { w: 5.5, j: 0.5 });
	for (const x of [41, 59]) dot(x, 46.5, 2.6, 0.95);
	curve([[44, 50], [41.5, 58], [50, 60.5], [58.5, 58], [56, 50]], { w: 2.6 });
	dot(46.5, 57, 1.3, 0.9);
	dot(53.5, 57, 1.3, 0.9);
	// The underbite and its tusks
	curve([[33, 69], [50, 66.5], [67, 69]], { w: 3 });
	const tusk = [[37, 70], [35.5, 57], [41.5, 61], [43, 70]];
	blob(tusk, 0, { w: 2.2, step: 40 });
	blob(mirror(tusk), 0, { w: 2.2, step: 40 });
	curve([[37, 75], [50, 77.5], [63, 75]], { ...THIN, w: 1.6 });
	// The scar through one brow
	line(33, 25, 43, 53, { w: 1.6, o: 0.85, j: 0.4 });
	for (const t of [0.2, 0.45, 0.7]) line(31 + t * 10, 26 + t * 28, 36 + t * 10, 24.5 + t * 28, { w: 1.2, o: 0.8, passes: 1, over: 0 });
});

// --- The orc guard: a low brow, small eyes, one tusk whole and one broken, a topknot, his club over a shoulder

token('orc', 110, () => {
	const club = blob([[70, 66], [74, 26], [82, 12], [93, 16], [92, 32], [84, 66]], 0.2);
	shade(club, 70, 10, 24, 58, { gap: 3.5 });
	for (const [x, y] of [[80, 20], [88, 26], [83, 34]]) {
		line(x, y, x + 5, y - 4, { w: 2, o: 0.9, passes: 1, over: 0 });
	}
	const hide = blob([[4, 100], [9, 78], [27, 68], [73, 68], [91, 78], [96, 100]], 0.2);
	shade(hide, 4, 66, 92, 34, { gap: 3.5 });
	curve([[20, 82], [26, 90], [22, 98]], { ...THIN, w: 1.3 });
	curve([[80, 82], [74, 90], [78, 98]], { ...THIN, w: 1.3 });
	const ear = [[25, 40], [10, 34], [14, 44], [25, 54]];
	blob(ear, 0.16, { w: 2.4, step: 40 });
	blob(mirror(ear), 0.16, { w: 2.4, step: 40 });
	const head = blob([[27, 30], [36, 16], [50, 13], [64, 16], [73, 30], [76, 50], [68, 70], [50, 77], [32, 70], [24, 50]], 0.2);
	shade(head, 58, 13, 20, 64, { o: 0.45 });
	// The topknot, tied with a cord
	blob([[44, 15], [42, 5], [50, 1], [58, 5], [56, 15]], 0.45, { w: 2.2, step: 40 });
	line(44, 13, 56, 13, { w: 2.2, o: 0.9, passes: 1 });
	// A heavy brow over small mean eyes, a flat nose
	curve([[29, 38], [40, 35], [48, 39.5]], { w: 4.5 });
	curve([[52, 39.5], [60, 35], [71, 38]], { w: 4.5 });
	for (const x of [40, 60]) {
		disc(x, 44, 3.6, 0, { w: 1.8 });
		dot(x, 44.5, 1.5, 0.95);
	}
	curve([[46, 48], [44, 56], [50, 58], [56, 56], [54, 48]], { w: 2.4 });
	dot(47.5, 55, 1.2, 0.9);
	dot(52.5, 55, 1.2, 0.9);
	// The jaw, a tusk whole on one side and broken on the other
	curve([[35, 66], [50, 63.5], [65, 66]], { w: 3 });
	blob([[37, 67], [35, 55], [41.5, 59], [43, 67]], 0, { w: 2.2, step: 40 });
	blob([[57, 67], [58, 61], [63, 61.5], [63, 67]], 0, { w: 2.2, step: 40 });
	// A scar across the cheek
	line(60, 50, 70, 60, { w: 1.6, o: 0.85, j: 0.3 });
	for (const t of [0.25, 0.55, 0.85]) line(59 + t * 10, 54 + t * 10, 63 + t * 10, 50 + t * 10, { w: 1.1, o: 0.8, passes: 1, over: 0 });
});

// --- The alchemist: a thin old face under a hood, spectacles, a long wispy beard, and a flask held up

token('alchemist', 111, () => {
	const robe = blob([[8, 100], [14, 80], [32, 70], [68, 70], [86, 80], [92, 100]], 0.16);
	shade(robe, 8, 68, 84, 32, { gap: 4 });
	const hood = blob([[20, 64], [18, 36], [28, 14], [50, 5], [72, 14], [82, 36], [80, 64], [66, 58], [50, 60], [34, 58]], 0.3);
	shade(hood, 18, 5, 64, 60, { gap: 3.5, o: 0.4 });
	const face = blob([[34, 26], [50, 19], [66, 26], [67, 44], [61, 58], [50, 63], [39, 58], [33, 44]]);
	shade(face, 58, 22, 10, 36, { gap: 3, o: 0.35 });
	// The beard, long and thin, over the robe
	const beard = blob([[38, 54], [36, 70], [42, 86], [50, 96], [58, 86], [64, 70], [62, 54], [50, 61]], 0.04, { j: 1.2 });
	for (let x = 40; x <= 60; x += 4) curve([[x, 60], [x + jit(2), 74], [50 + (x - 50) * 0.4, 90]], { ...THIN, w: 1.1, j: 0.8 });
	void beard;
	// Spectacles, and the eyes behind them
	for (const x of [42, 58]) {
		circle(x, 40, 6, { w: 2, o: 0.9, j: 0.2, passes: 2 });
		dot(x, 40.5, 1.6, 0.95);
	}
	line(48, 40, 52, 40, { w: 1.8, o: 0.9, passes: 1 });
	curve([[35, 32], [41, 30], [47, 32.5]], { w: 2 });
	curve([[53, 32.5], [59, 30], [65, 32]], { w: 2 });
	curve([[50, 43], [47.5, 51], [52, 52]], { ...THIN, w: 1.8 });
	curve([[44, 56], [50, 57.5], [56, 56]], { ...THIN, w: 1.6 });
	// The flask in his hand, with something bubbling in it
	const flask = blob([[78, 98], [72, 88], [72, 78], [77, 72], [77, 62], [85, 62], [85, 72], [90, 78], [90, 88], [84, 98]], 0.04, { w: 2.4, step: 40 });
	shade(flask, 70, 82, 22, 18, { gap: 2.8, o: 0.55 });
	for (const [x, y, r] of [[80, 78, 1.8], [84, 72, 1.3], [81, 67, 1]]) circle(x, y, r, { w: 1, o: 0.8, j: 0.1, passes: 1 });
});

// --- Rondel lo Scuro, a gnome wizard: a tall dark hat gone crooked at the tip, big ears, a round nose, a pointed beard

token('rondel', 112, () => {
	const robe = blob([[14, 100], [20, 86], [36, 79], [64, 79], [80, 86], [86, 100]], 0.4);
	shade(robe, 14, 78, 72, 22, { gap: 3.2 });
	const ear = [[30, 52], [8, 40], [14, 55], [29, 64]];
	blob(ear, 0.04, { w: 2.6, step: 40 });
	blob(mirror(ear), 0.04, { w: 2.6, step: 40 });
	curve([[27, 56], [16, 48]], { ...THIN, w: 1.3 });
	curve([[73, 56], [84, 48]], { ...THIN, w: 1.3 });
	const face = blob([[30, 46], [50, 42], [70, 46], [72, 60], [64, 74], [50, 79], [36, 74], [28, 60]]);
	shade(face, 60, 46, 12, 30, { o: 0.3 });
	// The beard, to a point over the robe
	blob([[37, 71], [42, 86], [50, 97], [58, 86], [63, 71], [50, 76]], 0.05, { j: 1.2 });
	for (const x of [43, 47, 53, 57]) curve([[x, 76], [x + jit(1.5), 85], [50 + (x - 50) * 0.3, 93]], { ...THIN, w: 1.1 });
	// Bushy brows, bright eyes, the nose and a moustache under it
	for (const x of [41, 59]) {
		disc(x, 56, 3.6, 0, { w: 1.8 });
		dot(x + 0.4, 56.4, 1.7, 0.95);
	}
	curve([[33, 51], [40, 48], [46, 51.5]], { w: 3.6 });
	curve([[54, 51.5], [60, 48], [67, 51]], { w: 3.6 });
	curve([[50, 70], [43, 74], [36, 70]], { w: 3 });
	curve([[50, 70], [57, 74], [64, 70]], { w: 3 });
	disc(50, 64, 6.5, 0.05, { w: 2.6 });
	// The hat: a wide brim and a tall cone, its tip fallen to one side, a band with a buckle
	const cone = blob([[30, 44], [38, 22], [47, 7], [62, 2], [72, 8], [61, 11], [64, 24], [70, 44]], 0.62, { step: 30 });
	shade(cone, 28, 0, 46, 46, { gap: 3, o: 0.5 });
	const brim = blob([[10, 45], [28, 39], [50, 37], [72, 39], [90, 45], [72, 50], [50, 51], [28, 50]], 0.62, { step: 30 });
	shade(brim, 10, 36, 80, 16, { gap: 3, angle: -45, o: 0.45 });
	raw(`<path d="M32 38Q50 34 68 38L67 33Q50 29 33 33Z" fill="${PAPER}" fill-opacity="0.85" stroke-width="1.4"/>`);
	raw(`<rect x="46" y="30.5" width="8" height="6.5" fill="${PENCIL}" fill-opacity="0.9" stroke="none"/>`);
	raw(`<rect x="48.2" y="32.3" width="3.6" height="3" fill="${PAPER}" stroke="none"/>`);
	for (const [x, y] of [[44, 20], [56, 17], [52, 26]]) dot(x, y, 1.1, 0.9);
});

// --- Azeem, a ranger: dark skin, cropped hair under a headband, a short beard, leather, and a bow and arrows on his back

token('azeem', 113, () => {
	// The bow over one shoulder, the arrows over the other
	curve([[20, 100], [7, 74], [9, 46], [21, 24]], { w: 3.6 });
	line(20, 100, 21, 24, { w: 1, o: 0.75, passes: 1, over: 0 });
	for (const [x, lean] of [[76, 4], [81, 7], [86, 10]]) {
		line(x, 84, x + lean, 50, { w: 1.6, o: 0.85, j: 0.3 });
		for (const dy of [0, 4]) {
			line(x + lean - 3, 55 + dy, x + lean, 52 + dy, { w: 1.2, o: 0.8, passes: 1, over: 0 });
			line(x + lean + 3, 55 + dy, x + lean, 52 + dy, { w: 1.2, o: 0.8, passes: 1, over: 0 });
		}
	}
	const leather = blob([[6, 100], [12, 80], [31, 71], [69, 71], [88, 80], [94, 100]], 0.22);
	shade(leather, 6, 70, 88, 30, { gap: 4 });
	// The strap of the quiver, and the stitching of the collar
	line(70, 72, 34, 100, { w: 4, o: 0.9, j: 0.4 });
	curve([[36, 74], [50, 82], [64, 74]], { w: 2.2 });
	blob([[41, 62], [59, 62], [61, 76], [50, 80], [39, 76]], 0.5);
	disc(26, 44, 4.6, 0.5, { w: 2.2 });
	disc(74, 44, 4.6, 0.5, { w: 2.2 });
	const face = blob([[29, 30], [38, 16], [50, 12], [62, 16], [71, 30], [72, 48], [64, 64], [50, 70], [36, 64], [28, 48]], 0.5);
	shade(face, 58, 14, 16, 54, { gap: 3, o: 0.4 });
	// Cropped hair, and the headband across the brow
	const hair = blob([[28, 30], [31, 17], [41, 9], [50, 7], [59, 9], [69, 17], [72, 30], [61, 24], [50, 22], [39, 24]], 0.82, { step: 30 });
	void hair;
	raw(`<path d="M28 31Q50 23 72 31L72 36Q50 28 28 36Z" fill="${PAPER}" fill-opacity="0.9" stroke-width="1.5"/>`);
	curve([[72, 33], [80, 37], [78, 45]], { w: 2 });
	// The beard along the jaw, around the mouth
	raw(`<path d="M30 49Q32 63 41 68Q50 73 59 68Q68 63 70 49Q64 58 58 56Q50 53 42 56Q36 58 30 49Z" fill="${PENCIL}" fill-opacity="0.72" stroke-width="1.6"/>`);
	// Eyes bright in a dark face, level brows, a broad nose, a firm mouth
	for (const x of [41, 59]) {
		raw(`<ellipse cx="${x}" cy="42.5" rx="4.6" ry="3" fill="${PAPER}" stroke-width="1.6"/>`);
		dot(x, 42.7, 2, 0.98);
	}
	line(34, 37.5, 47, 37.5, { w: 3.2, o: 0.95, j: 0.4 });
	line(66, 37.5, 53, 37.5, { w: 3.2, o: 0.95, j: 0.4 });
	curve([[45, 51], [47, 46], [50, 52.5], [53, 46], [55, 51]], { w: 2.2 });
	curve([[50, 41], [49, 47]], { ...THIN, w: 1.4 });
	line(44, 60, 56, 60, { w: 2.4, o: 0.95, j: 0.3 });
});

// --- Tzel, a thief: dark hair falling over one eye, a sharp face with half a smile, a scarf, and a dagger held up

token('tzel', 114, () => {
	// The dagger
	blob([[83, 70], [81, 40], [85, 26], [89, 40], [87, 70]], 0.03, { w: 2.2, step: 40 });
	line(85, 34, 85, 68, { ...THIN, w: 1 });
	line(77, 71, 93, 71, { w: 3.6, o: 0.92, j: 0.3 });
	line(85, 72, 85, 86, { w: 4.6, o: 0.92, j: 0.3 });
	const coat = blob([[8, 100], [14, 82], [32, 74], [68, 74], [86, 82], [92, 100]], 0.42);
	shade(coat, 8, 72, 84, 28, { gap: 3.2 });
	// The hair behind the face, down to the shoulders
	const back = blob([[24, 70], [20, 40], [28, 16], [50, 7], [72, 16], [80, 40], [76, 70], [64, 76], [36, 76]], 0.8, { step: 30 });
	void back;
	const face = blob([[34, 30], [50, 24], [66, 30], [68, 48], [61, 64], [50, 71], [39, 64], [32, 48]]);
	shade(face, 58, 30, 12, 38, { o: 0.3 });
	// The scarf, wound up to the chin
	const scarf = blob([[30, 72], [36, 64], [50, 70], [64, 64], [70, 72], [66, 84], [50, 88], [34, 84]], 0.2);
	shade(scarf, 30, 64, 40, 24, { gap: 3, angle: -45, o: 0.45 });
	curve([[34, 76], [50, 81], [66, 76]], { ...THIN, w: 1.4 });
	// One eye narrowed, a slanted brow, a thin nose, half a smile
	curve([[53, 45], [58, 42], [64, 45]], { w: 2.6 });
	dot(58.5, 44.8, 2.1, 0.95);
	line(53, 38.5, 66, 37, { w: 2.6, o: 0.92, j: 0.4 });
	curve([[37, 46], [41, 44], [45, 46]], { w: 2.4 });
	dot(41.5, 46, 1.8, 0.95);
	curve([[50, 44], [48, 54], [52, 55]], { ...THIN, w: 1.7 });
	curve([[43, 61], [50, 62], [58, 58.5]], { w: 2.3 });
	line(58, 58.5, 60, 56.5, { ...THIN, w: 1.4 });
	// The fringe, swept across the brow and down over one eye
	blob([[28, 44], [26, 26], [36, 12], [52, 8], [68, 13], [75, 28], [73, 42], [66, 30], [56, 25], [48, 28], [42, 38], [38, 50], [33, 56]], 0.8, { step: 30 });
	for (const [a, b] of [[[40, 14], [32, 40]], [[48, 12], [38, 34]], [[58, 12], [66, 26]]]) curve([a, b], { w: 1.2, o: 0.5, passes: 1 });
});

// --- Meriadoc il Magnifico, a sorcerer: a wide hat with a great feather, a curled moustache and a pointed beard,
// a high collar, and his longbow behind one shoulder

token('meriadoc', 115, () => {
	curve([[14, 100], [5, 74], [7, 40], [16, 14]], { w: 3 });
	line(14, 100, 16, 14, { w: 1, o: 0.75, passes: 1, over: 0 });
	const doublet = blob([[8, 100], [14, 82], [32, 74], [68, 74], [86, 82], [92, 100]], 0.3);
	shade(doublet, 8, 72, 84, 28, { gap: 3.5 });
	line(50, 80, 50, 100, { w: 1.6, o: 0.85, j: 0.3 });
	for (const y of [85, 92]) dot(50, y, 1.6, 0.95);
	// The collar, standing up on both sides of the face
	const collar = [[30, 78], [24, 54], [36, 62], [46, 80]];
	blob(collar, 0.04, { w: 2.4, step: 40 });
	blob(mirror(collar), 0.04, { w: 2.4, step: 40 });
	// Hair in waves down to the collar
	blob([[27, 66], [25, 40], [34, 30], [66, 30], [75, 40], [73, 66], [66, 70], [34, 70]], 0.6, { step: 30 });
	const face = blob([[34, 36], [50, 32], [66, 36], [67, 52], [60, 66], [50, 71], [40, 66], [33, 52]]);
	shade(face, 58, 36, 12, 32, { o: 0.3 });
	// One brow raised, the moustache curled up at the ends, a small pointed beard
	for (const x of [42, 58]) dot(x, 48, 2, 0.95);
	curve([[36, 44], [42, 42.5], [47, 44]], { w: 2.4 });
	curve([[53, 42], [59, 39], [65, 41.5]], { w: 2.4 });
	curve([[50, 47], [48, 55], [52, 56]], { ...THIN, w: 1.7 });
	curve([[50, 59], [43, 62], [37, 59], [35, 55]], { w: 2.6 });
	curve([[50, 59], [57, 62], [63, 59], [65, 55]], { w: 2.6 });
	curve([[45, 64.5], [50, 66], [55, 64.5]], { ...THIN, w: 1.6 });
	blob([[46, 68], [50, 79], [54, 68]], 0.7, { w: 1.8, step: 40 });
	// The hat: a wide brim tilted to one side, a low crown, and the feather sweeping back over it
	const crown = blob([[30, 32], [33, 16], [46, 9], [60, 10], [70, 17], [72, 32]], 0.45, { step: 30 });
	shade(crown, 30, 8, 44, 26, { gap: 3, o: 0.45 });
	const brim = blob([[6, 40], [26, 29], [50, 27], [76, 26], [96, 30], [78, 38], [50, 39], [26, 41]], 0.45, { step: 30 });
	shade(brim, 6, 26, 90, 16, { gap: 3, angle: -45, o: 0.4 });
	const feather = blob([[62, 30], [58, 16], [66, 4], [82, 1], [95, 8], [86, 12], [78, 22], [70, 30]], 0.02, { w: 2, step: 30 });
	void feather;
	curve([[64, 29], [70, 16], [90, 6]], { ...THIN, w: 1.4 });
	for (const t of [0.2, 0.4, 0.6, 0.8]) {
		const x = 66 + t * 24;
		const y = 24 - t * 18;
		line(x, y, x - 5, y - 4, { w: 1, o: 0.7, passes: 1, over: 0 });
		line(x, y, x + 2, y + 6, { w: 1, o: 0.7, passes: 1, over: 0 });
	}
});

// --- Morgan "The Sniper", a thief: a hood, a scarf up over the nose, one eye shut to take aim, the longbow and
// the arrows behind the shoulders

token('morgan', 116, () => {
	curve([[86, 100], [95, 74], [93, 40], [84, 14]], { w: 3 });
	line(86, 100, 84, 14, { w: 1, o: 0.75, passes: 1, over: 0 });
	for (const [x, lean] of [[24, -4], [19, -7], [14, -10]]) {
		line(x, 84, x + lean, 50, { w: 1.6, o: 0.85, j: 0.3 });
		for (const dy of [0, 4]) {
			line(x + lean - 3, 55 + dy, x + lean, 52 + dy, { w: 1.2, o: 0.8, passes: 1, over: 0 });
			line(x + lean + 3, 55 + dy, x + lean, 52 + dy, { w: 1.2, o: 0.8, passes: 1, over: 0 });
		}
	}
	const cloak = blob([[10, 100], [18, 80], [36, 71], [64, 71], [82, 80], [90, 100]], 0.5);
	shade(cloak, 10, 70, 80, 30, { gap: 3.2 });
	const hood = blob([[23, 66], [20, 38], [30, 15], [50, 6], [70, 15], [80, 38], [77, 66], [64, 76], [50, 80], [36, 76]], 0.5);
	shade(hood, 20, 6, 60, 74, { gap: 3.2, o: 0.5 });
	const face = blob([[34, 36], [50, 28], [66, 36], [67, 52], [60, 66], [50, 71], [40, 66], [33, 52]]);
	void face;
	// The scarf, over the nose and the mouth
	const scarf = blob([[32, 51], [42, 49], [50, 46], [58, 49], [68, 51], [66, 66], [58, 74], [50, 77], [42, 74], [34, 66]], 0.28);
	shade(scarf, 32, 46, 36, 32, { gap: 3, angle: -45, o: 0.45 });
	curve([[36, 58], [50, 61], [64, 58]], { ...THIN, w: 1.3 });
	curve([[38, 66], [50, 69], [62, 66]], { ...THIN, w: 1.3 });
	// One eye open and sharp, the other shut, under level brows
	raw(`<path d="M37 43Q43 38.5 49 43Q43 46.5 37 43Z" fill="${PAPER}" stroke-width="1.8"/>`);
	dot(43, 42.8, 2.2, 0.98);
	curve([[52, 43.5], [58, 45.5], [64, 43]], { w: 2.8 });
	line(35, 37.5, 48, 37, { w: 2.8, o: 0.92, j: 0.4 });
	line(65, 38.5, 52, 38, { w: 2.8, o: 0.92, j: 0.4 });
	// The shadow of the hood across the brow
	shade(face, 34, 28, 32, 9, { gap: 2.6, o: 0.5 });
});

// --- The guards of the Hall of Justice: one face under a kettle helmet, a leather jerkin, a spear behind the shoulder

function guardFace() {
	const face = blob([[33, 40], [50, 37], [67, 40], [68, 56], [61, 70], [50, 75], [39, 70], [32, 56]]);
	shade(face, 58, 38, 12, 36, { o: 0.3 });
	// Flat brows, small eyes, a broad nose and a mouth set in a line, stubble on the jaw
	line(36, 48, 46, 49, { w: 3.4, o: 0.92, j: 0.4 });
	line(54, 49, 64, 48, { w: 3.4, o: 0.92, j: 0.4 });
	for (const x of [41.5, 58.5]) dot(x, 53, 1.9, 0.95);
	curve([[50, 52], [47.5, 61], [52.5, 62]], { ...THIN, w: 1.8 });
	line(43, 67, 57, 67, { w: 2.4, o: 0.9, j: 0.3 });
	for (let i = 0; i < 16; i++) dot(between(38, 62), between(68, 73), 0.6, 0.6);
}

token('guard', 117, () => {
	// The spear
	line(86, 100, 82, 22, { w: 3.2, o: 0.9, j: 0.3 });
	blob([[78, 24], [81.5, 4], [86, 24], [82, 29]], 0.1, { w: 2.2, step: 40 });
	const jerkin = blob([[6, 100], [12, 82], [30, 73], [70, 73], [88, 82], [94, 100]], 0.3);
	shade(jerkin, 6, 72, 88, 28, { gap: 3.5 });
	for (const x of [24, 76]) for (const y of [84, 93]) dot(x, y, 1.5, 0.9);
	guardFace();
	// The helmet: a round crown over a wide brim, a rivet in front
	const crown = blob([[29, 36], [31, 20], [41, 10], [50, 8], [59, 10], [69, 20], [71, 36]], 0.18, { step: 30 });
	shade(crown, 52, 8, 20, 28, { o: 0.45 });
	const brim = blob([[18, 41], [30, 34], [50, 32], [70, 34], [82, 41], [70, 43], [50, 41], [30, 43]], 0.3, { step: 30 });
	void brim;
	dot(50, 22, 1.8, 0.9);
	line(50, 9, 50, 32, { ...THIN, w: 1.3 });
});

// --- The captain of the guard: the same helmet with a crest of horsehair, a heavy moustache, mail, a cloak pinned at the shoulder

token('guard-captain', 118, () => {
	const mail = blob([[6, 100], [12, 82], [30, 73], [70, 73], [88, 82], [94, 100]], 0.16);
	shade(mail, 6, 72, 88, 28, { gap: 3.2 });
	shade(mail, 6, 72, 88, 28, { gap: 3.2, angle: -45 });
	const cloak = blob([[6, 100], [12, 82], [30, 73], [40, 76], [30, 100]], 0.45, { step: 30 });
	shade(cloak, 6, 72, 36, 28, { gap: 3, o: 0.5 });
	disc(34, 78, 4, 0.05, { w: 2 });
	guardFace();
	// The moustache, over the mouth and down past its corners
	blob([[50, 63], [41, 62.5], [35, 70], [40, 68], [50, 67.5], [60, 68], [65, 70], [59, 62.5]], 0.75, { w: 2, step: 30 });
	const crown = blob([[29, 36], [31, 20], [41, 10], [50, 8], [59, 10], [69, 20], [71, 36]], 0.18, { step: 30 });
	shade(crown, 52, 8, 20, 28, { o: 0.45 });
	const brim = blob([[18, 41], [30, 34], [50, 32], [70, 34], [82, 41], [70, 43], [50, 41], [30, 43]], 0.3, { step: 30 });
	void brim;
	// The crest, front to back over the crown
	const crest = blob([[36, 12], [42, 2], [50, 0], [58, 2], [64, 12], [58, 10], [50, 9], [42, 10]], 0.7, { w: 2, step: 30 });
	void crest;
	for (const x of [41, 46, 50, 54, 59]) line(x, 9.5, x + (x - 50) * 0.15, 2.5, { w: 1, o: 0.6, passes: 1, over: 0 });
});

// --- A prisoner: a shaved head, hollow cheeks and sunken eyes, rags, and an iron collar with a link of its chain

token('prisoner', 119, () => {
	const rags = blob([[10, 100], [17, 84], [33, 77], [67, 77], [83, 84], [90, 100]], 0.1);
	shade(rags, 10, 76, 80, 24, { gap: 4, o: 0.4 });
	for (const x of [26, 44, 61, 74]) curve([[x, 84], [x + jit(3), 92], [x + jit(2), 100]], { ...THIN, w: 1.2 });
	// The collar
	const collar = blob([[33, 72], [50, 76], [67, 72], [68, 80], [50, 85], [32, 80]], 0.4, { w: 2.4, step: 30 });
	void collar;
	disc(50, 89, 4.5, 0, { w: 2.2 });
	const ear = [[29, 44], [22, 42], [22, 52], [30, 56]];
	blob(ear, 0, { w: 2.2, step: 40 });
	blob(mirror(ear), 0, { w: 2.2, step: 40 });
	const head = blob([[30, 40], [32, 22], [41, 12], [50, 10], [59, 12], [68, 22], [70, 40], [67, 56], [59, 70], [50, 74], [41, 70], [33, 56]]);
	shade(head, 58, 12, 13, 60, { o: 0.3 });
	// Stubble over the scalp and the jaw
	for (let i = 0; i < 40; i++) dot(between(35, 65), between(13, 26), 0.6, 0.55);
	for (let i = 0; i < 26; i++) dot(between(40, 60), between(63, 72), 0.6, 0.55);
	// Sunken eyes under worried brows, a thin nose, the cheeks hollow, the mouth turned down
	for (const x of [41, 59]) {
		disc(x, 45, 4.6, 0.3, { w: 1.4, passes: 1 });
		dot(x, 45.5, 1.7, 0.95);
	}
	curve([[35, 40], [41, 37], [46, 39.5]], { w: 2.2 });
	curve([[54, 39.5], [59, 37], [65, 40]], { w: 2.2 });
	curve([[50, 44], [48.5, 55], [52, 56]], { ...THIN, w: 1.6 });
	curve([[37, 52], [39, 60], [42, 64]], { ...THIN, w: 1.3 });
	curve([[63, 52], [61, 60], [58, 64]], { ...THIN, w: 1.3 });
	curve([[44, 63.5], [50, 61.5], [56, 63.5]], { w: 2.2 });
});

// --- The people of Darkhold: a man in a flat cap and a woman in a headscarf, both keeping their eyes down

token('townsman', 120, () => {
	const coat = blob([[8, 100], [16, 84], [34, 77], [66, 77], [84, 84], [92, 100]], 0.22);
	shade(coat, 8, 76, 84, 24, { gap: 4, o: 0.45 });
	// A scarf knotted at the throat
	blob([[38, 74], [50, 78], [62, 74], [58, 86], [50, 82], [42, 86]], 0.05, { w: 2.2, step: 30 });
	guardFace();
	// The cap, pulled down, its peak over the eyes
	const cap = blob([[27, 40], [29, 24], [40, 15], [56, 14], [68, 20], [73, 34], [72, 41], [50, 36]], 0.3);
	shade(cap, 27, 14, 46, 27, { gap: 3.5, o: 0.5 });
	blob([[24, 41], [50, 35], [62, 37], [44, 45], [27, 46]], 0.45, { w: 2.4, step: 30 });
});

token('townswoman', 121, () => {
	const shawl = blob([[8, 100], [15, 84], [33, 76], [67, 76], [85, 84], [92, 100]], 0.16);
	shade(shawl, 8, 76, 84, 24, { gap: 4, angle: -45, o: 0.4 });
	curve([[36, 78], [50, 92], [64, 78]], { w: 2.2 });
	// The headscarf, tied under the chin, round a narrow face
	const scarf = blob([[24, 50], [26, 28], [38, 14], [50, 11], [62, 14], [74, 28], [76, 50], [70, 68], [58, 80], [50, 83], [42, 80], [30, 68]], 0.26);
	shade(scarf, 24, 11, 52, 72, { gap: 4, o: 0.4 });
	const face = blob([[35, 42], [50, 36], [65, 42], [65, 56], [59, 68], [50, 73], [41, 68], [35, 56]]);
	shade(face, 58, 38, 9, 34, { o: 0.25 });
	// Thin brows, tired eyes, a small mouth kept shut
	curve([[38, 46.5], [42, 45], [46.5, 46.5]], { ...THIN, w: 1.8 });
	curve([[53.5, 46.5], [58, 45], [62, 46.5]], { ...THIN, w: 1.8 });
	for (const x of [42.5, 57.5]) dot(x, 51, 1.8, 0.95);
	curve([[50, 50], [48.5, 58], [52, 59]], { ...THIN, w: 1.5 });
	curve([[45, 65], [50, 66], [55, 65]], { w: 2.2 });
	blob([[45, 80], [50, 77], [55, 80], [53, 86], [47, 86]], 0.3, { w: 2, step: 30 });
});
