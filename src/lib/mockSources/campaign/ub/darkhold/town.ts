import { SCENE_END } from '$lib/campaign/types';
import type { Character, GameMap, Item, MapObject, Point, Topic, Wall } from '$lib/engine/types';
import type { Area } from '$lib/level/types';

// Darkhold on the day the party leaves it: the castle all down the west side, shut, the market square under its
// gate with the gallows in the middle and the coach for Waterdeep waiting in its south-east corner, and round the
// square a grid of small streets between blocks of houses, with shops open onto the square and the graveyard in the
// north-east. The coach takes nobody without tickets: they are sold in the coach office, across the road from it.
// scripts/draw-darkhold-town.mjs draws it: when something moves here, move it there

export const TOWN_ID = 'darkhold-town';
export const OFFICE_ID = 'darkhold-coach-office';

// The id of the tickets the coachman asks for
export const TICKETS = 'coach-tickets';

const CASTLE_WALL = 'the wall of the castle, black stone higher than the roofs, with men looking down from it';
const TOWN_WALL = 'the town wall, the way along its top patrolled day and night';
const HOUSE_WALL = 'the wall of a house, shuttered and minding its own business';
const FENCE = 'the fence of the graveyard, iron railings bent by years of leaning mourners';

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// The four walls of a box
function box(x1: number, y1: number, x2: number, y2: number, description: string): Wall[] {
	return [
		{ from: { x: x1, y: y1 }, to: { x: x2, y: y1 }, description },
		{ from: { x: x2, y: y1 }, to: { x: x2, y: y2 }, description },
		{ from: { x: x2, y: y2 }, to: { x: x1, y: y2 }, description },
		{ from: { x: x1, y: y2 }, to: { x: x1, y: y1 }, description }
	];
}

// The blocks of houses, each a solid box with streets all round: [west, north, east, south]
export const BLOCKS: [number, number, number, number][] = [
	[1090, 420, 1500, 820],
	[1590, 420, 2100, 820],
	[2190, 420, 2600, 820],
	[2190, 900, 2600, 1250],
	[2190, 1340, 2600, 1700],
	[2690, 1090, 3400, 1400],
	[2690, 1490, 3400, 1700],
	[1090, 1790, 1500, 2200],
	[1590, 1790, 2100, 2200],
	[2190, 1790, 2600, 2200],
	[2690, 1790, 3400, 2200]
];

// The graveyard, fenced, with its gate in the middle of the south side and a path from it up the middle
const GRAVEYARD = { x1: 2690, y1: 420, x2: 3400, y2: 1000 };
const GATE: [number, number] = [3000, 3080];

// The door of the coach office, in the west front of its block, on the road east of the square
const OFFICE_DOOR = { x: 2190, from: 1480, to: 1560 };

// The headstones: rows either side of the path, clear of the mausoleum in the north-east corner
const headstones: MapObject[] = [];
for (let y = 500; y <= 900; y += 100) {
	for (let x = 2760; x <= 3340; x += 96) {
		if (x > 2960 && x < 3120) continue;
		if (x > 3130 && y < 640) continue;
		headstones.push({
			id: `headstone-${headstones.length + 1}`,
			center: { x, y },
			width: 30,
			height: 14,
			description:
				headstones.length % 3 === 0
					? 'a headstone, the name worn away'
					: headstones.length % 3 === 1
						? 'a headstone, leaning, moss in the letters'
						: 'a headstone, new, the name of someone who argued with the regime',
			cover: 1
		});
	}
}

// A shop open onto the square: a counter under an awning in front of the house, closed at both ends, with the
// keeper between it and the wall. Along the front from `from` to `to`, the counter `out` pixels from the wall
function shopfront(id: string, side: 'north' | 'south' | 'west', wall: number, from: number, to: number, counter: string): MapObject[] {
	const middle = (from + to) / 2;
	const length = to - from;
	// The counter 66 px out from the wall, the ends closing the gap between the two
	const sign = side === 'south' ? 1 : -1;
	const across = (along: number, out: number, alongSize: number, outSize: number) =>
		side === 'west'
			? { center: { x: wall + sign * out, y: along }, width: outSize, height: alongSize }
			: { center: { x: along, y: wall + sign * out }, width: alongSize, height: outSize };
	return [
		{ id: `${id}-counter`, ...across(middle, 73, length, 26), description: counter, cover: 2 },
		{ id: `${id}-end-1`, ...across(from + 13, 30, 26, 60), description: 'a stack of crates closing the end of the stall', cover: 2 },
		{ id: `${id}-end-2`, ...across(to - 13, 30, 26, 60), description: 'a stack of barrels closing the end of the stall', cover: 2 }
	];
}

const map: GameMap = {
	width: 3600,
	height: 2600,
	walls: [
		// The castle: nobody gets in, so only its outside is here. Its gatehouse stands out into the square,
		// and a tower at each end of its east wall
		...box(80, 300, 1000, 2300, CASTLE_WALL),
		...box(1000, 1180, 1070, 1420, 'the gatehouse of the castle: the portcullis is down, and the gate behind it shut'),
		...box(1000, 300, 1070, 370, 'a tower of the castle, arrow slits all the way up'),
		...box(1000, 2230, 1070, 2300, 'a tower of the castle, arrow slits all the way up'),
		// The town wall round the rest
		{ from: { x: 1000, y: 300 }, to: { x: 3500, y: 300 }, description: TOWN_WALL },
		{ from: { x: 3500, y: 300 }, to: { x: 3500, y: 2300 }, description: TOWN_WALL },
		{ from: { x: 3500, y: 2300 }, to: { x: 2190, y: 2300 }, description: TOWN_WALL },
		{ from: { x: 2190, y: 2300 }, to: { x: 2100, y: 2300 }, description: 'the town gate, barred: it opens for the coach and for nobody else' },
		{ from: { x: 2100, y: 2300 }, to: { x: 1000, y: 2300 }, description: TOWN_WALL },
		// The blocks of houses: the one of the coach office has its door in the west front
		...BLOCKS.flatMap(([x1, y1, x2, y2]) =>
			x1 === OFFICE_DOOR.x && y1 < OFFICE_DOOR.from && y2 > OFFICE_DOOR.to
				? [
						{ from: { x: x1, y: y1 }, to: { x: x2, y: y1 }, description: HOUSE_WALL },
						{ from: { x: x2, y: y1 }, to: { x: x2, y: y2 }, description: HOUSE_WALL },
						{ from: { x: x2, y: y2 }, to: { x: x1, y: y2 }, description: HOUSE_WALL },
						{ from: { x: x1, y: y2 }, to: { x: x1, y: OFFICE_DOOR.to }, description: HOUSE_WALL },
						{ from: { x: x1, y: OFFICE_DOOR.from }, to: { x: x1, y: y1 }, description: HOUSE_WALL }
					]
				: box(x1, y1, x2, y2, HOUSE_WALL)
		),
		// The graveyard fence, open at the gate
		{ from: { x: GRAVEYARD.x1, y: GRAVEYARD.y1 }, to: { x: GRAVEYARD.x2, y: GRAVEYARD.y1 }, description: FENCE },
		{ from: { x: GRAVEYARD.x2, y: GRAVEYARD.y1 }, to: { x: GRAVEYARD.x2, y: GRAVEYARD.y2 }, description: FENCE },
		{ from: { x: GRAVEYARD.x1, y: GRAVEYARD.y1 }, to: { x: GRAVEYARD.x1, y: GRAVEYARD.y2 }, description: FENCE },
		{ from: { x: GRAVEYARD.x1, y: GRAVEYARD.y2 }, to: { x: GATE[0], y: GRAVEYARD.y2 }, description: FENCE },
		{ from: { x: GATE[1], y: GRAVEYARD.y2 }, to: { x: GRAVEYARD.x2, y: GRAVEYARD.y2 }, description: FENCE }
	],
	doors: [
		{
			id: 'graveyard-gate',
			from: { x: GATE[0], y: GRAVEYARD.y2 },
			to: { x: GATE[1], y: GRAVEYARD.y2 },
			description: 'the gate of the graveyard, wrought iron, a skull worked into each half',
			state: 'open'
		},
		{
			id: 'coach-office-door',
			from: { x: OFFICE_DOOR.x, y: OFFICE_DOOR.from },
			to: { x: OFFICE_DOOR.x, y: OFFICE_DOOR.to },
			description: 'the door of the coach office, a painted coach and four on the board above it',
			state: 'closed',
			leadsTo: OFFICE_ID
		},
		// Boarding the coach ends the scene: the coachman lets nobody on without tickets
		{
			id: 'coach-door',
			from: { x: 1870, y: 1486 },
			to: { x: 1930, y: 1486 },
			description: 'the door of the coach to Waterdeep, its step let down',
			state: 'closed',
			leadsTo: SCENE_END,
			requires: { item: TICKETS, refusal: 'has no tickets: the coachman shakes his head and points at the coach office' }
		}
	],
	objects: [
		// --- The market square
		{
			id: 'gallows',
			center: { x: 1450, y: 1300 },
			width: 180,
			height: 130,
			description: 'the gallows: a platform with three nooses, kept oiled, and a notice of who is next',
			cover: 2,
			secret: {
				dc: 12,
				description: 'Under the platform, where the trap drops, coins have fallen out of pockets for years.',
				items: [gold(14)]
			}
		},
		{
			id: 'well',
			center: { x: 1750, y: 1150 },
			radius: 32,
			description: 'the well of the square, its water tasting of iron',
			cover: 2
		},
		{
			id: 'stall-greens',
			center: { x: 1300, y: 1050 },
			width: 130,
			height: 60,
			description: 'a market stall under a striped awning: turnips, cabbages, and a few things that may be turnips',
			cover: 2
		},
		{
			id: 'stall-fish',
			center: { x: 1560, y: 1010 },
			width: 130,
			height: 60,
			description: 'a market stall: river fish on wet straw, their eyes following you',
			cover: 2
		},
		{
			id: 'stall-cloth',
			center: { x: 1260, y: 1560 },
			width: 130,
			height: 60,
			description: 'a market stall of cloth, every bolt of it black, grey or dark grey',
			cover: 2
		},
		{
			id: 'stall-empty',
			center: { x: 1560, y: 1590 },
			width: 130,
			height: 60,
			description: 'an empty stall, a notice nailed to it: CLOSED BY ORDER',
			cover: 2
		},
		// --- The coach stop, in the south-east corner of the square
		{
			id: 'coach',
			center: { x: 1900, y: 1530 },
			width: 170,
			height: 76,
			description: 'the coach to Waterdeep: black, mud to the axles, WATERDEEP chalked on its door',
			cover: 3
		},
		{
			id: 'coach-horses',
			center: { x: 2022, y: 1530 },
			width: 66,
			height: 70,
			description: 'the two horses of the coach, in harness, bored',
			cover: 2
		},
		{
			id: 'coach-sign',
			center: { x: 1800, y: 1440 },
			radius: 8,
			description: 'a signpost: COACH TO WATERDEEP. TICKETS AT THE OFFICE. NO TICKET, NO SEAT, NO EXCEPTIONS',
			cover: 1
		},
		{
			id: 'coach-bench',
			center: { x: 1760, y: 1540 },
			width: 28,
			height: 100,
			description: 'a bench for those waiting for the coach, carved all over with the names of those who got away',
			cover: 1
		},
		{
			id: 'luggage',
			center: { x: 1845, y: 1612 },
			width: 60,
			height: 40,
			description: 'trunks and bags waiting to be tied on the roof of the coach',
			cover: 1,
			openable: true,
			contents: [
				{ id: 'travelling-cloak', name: 'Travelling Cloak', type: 'miscellanea', quantity: 1, weight: 2 },
				gold(6)
			]
		},
		// --- The shops open onto the square
		...shopfront('bakery', 'south', 820, 1230, 1370, 'the counter of the bakery: loaves, pies, and a tray of buns going grey'),
		...shopfront('apothecary', 'south', 820, 1780, 1920, 'the counter of the apothecary: jars, bundles of herbs, a stuffed newt'),
		...shopfront('cutler', 'west', 2190, 1010, 1150, 'the counter of the cutler: blades laid out on oiled cloth, every one of them chained down'),
		...shopfront('chandler', 'north', 1790, 1230, 1370, 'the counter of the chandler: rope, lamps, tallow, nails, anything a traveller forgot'),
		// --- The graveyard
		...headstones,
		{
			id: 'mausoleum',
			center: { x: 3270, y: 520 },
			width: 170,
			height: 120,
			description: 'the mausoleum of a family nobody mentions any more, its bronze door green and its angels headless',
			cover: 4,
			secret: {
				dc: 14,
				description: 'A stone by the door is loose: behind it, what a mourner hid and never came back for.',
				items: [
					gold(30),
					{ id: 'signet-ring', name: 'Signet Ring', type: 'miscellanea', quantity: 1, weight: 0, price: 20 }
				]
			}
		},
		{
			id: 'open-grave',
			center: { x: 2830, y: 750 },
			width: 40,
			height: 80,
			description: 'an open grave, freshly dug and one of three: Darkhold plans ahead',
			cover: 1
		},
		...(
			[
				[2740, 470, 30],
				[3350, 950, 28],
				[2745, 950, 26],
				[3150, 700, 24]
			] as const
		).map(([x, y, radius], i): MapObject => ({
			id: `graveyard-yew-${i + 1}`,
			center: { x, y },
			radius,
			description: 'a graveyard yew, old and black',
			cover: 3
		}))
	],
	backgrounds: [{ src: '/maps/darkhold/town.svg', area: { x: 60, y: 280, width: 3460, height: 2040 } }]
};

// --- Those in the streets: none of them wants trouble, least of all on a market day

const bare = { equipped: {}, carried: [] };

function townsperson(
	id: string,
	name: string,
	description: string,
	x: number,
	y: number,
	extra: Partial<Character> = {}
): Character {
	return {
		id,
		token: '/tokens/townsman.svg',
		name,
		description,
		type: 'PNG',
		size: 'medium',
		position: { x, y },
		level: 1,
		gender: 'male',
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: bare,
		gold: 5,
		mood: 'neutral',
		...extra
	};
}

const sale = (id: string, name: string, quantity: number, price: number, extra: Partial<Item> = {}): Item => ({
	id,
	name,
	type: 'miscellanea',
	quantity,
	weight: 1,
	forSale: true,
	price,
	...extra
});

const woman = { token: '/tokens/townswoman.svg', gender: 'female' as const };

// The shopkeepers trade with anybody: business is business, and today's customer may be gone tomorrow
const shopkeepers: Character[] = [
	townsperson('baker', 'Baker', 'the baker, floured to the elbows, counting her buns after each customer', 1300, 852, {
		...woman,
		mood: 'friendly',
		gold: 30,
		inventory: { equipped: {}, carried: [sale('bread', 'Loaf of Bread', 8, 1), sale('meat-pie', 'Meat Pie', 4, 2), sale('rations', 'Rations', 5, 2, { weight: 2 })] },
		topics: [
			{ id: 'coach', question: 'When does the coach leave?', answer: 'When it is full or when the coachman is drunk enough, whichever comes first. Buy your tickets at the office, across the road from it.' },
			{ id: 'gallows', question: 'Busy day at the gallows?', answer: 'Every day, since the new lot took the castle. I sell more pies on a hanging day, so I say nothing.' }
		]
	}),
	townsperson('apothecary', 'Apothecary', 'the apothecary, a thin man who smells of cloves and looks at you as at a symptom', 1850, 852, {
		mood: 'friendly',
		gold: 60,
		inventory: {
			equipped: {},
			carried: [
				sale('healing-potion', 'Potion of Healing', 3, 25, { weight: 0.5 }),
				sale('bandages', 'Bandages', 6, 1, { weight: 0.2 }),
				sale('smelling-salts', 'Smelling Salts', 2, 3, { weight: 0.2 })
			]
		},
		topics: [
			{ id: 'rival', question: 'I hear an alchemist had a bad night.', answer: 'Burgled, they say, in his own tower. I would not know. I sell cough syrup, and I mean to go on selling it.' }
		]
	}),
	townsperson('cutler', 'Cutler', 'the cutler, a broad woman with a whetstone in her apron and all her fingers, which says something', 2158, 1080, {
		...woman,
		mood: 'friendly',
		gold: 80,
		inventory: {
			equipped: {},
			carried: [
				sale('dagger', 'Dagger', 3, 4, { type: 'weapon', damage: { count: 1, sides: 4 }, strike: 'slash' }),
				sale('shortsword', 'Shortsword', 2, 12, { type: 'weapon', weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' }),
				sale('arrow', 'Arrow', 40, 0.1, { weight: 0.05 })
			]
		},
		topics: [
			{ id: 'guards', question: 'Many guards about today.', answer: 'They are looking for somebody. They always are. Buy something or move along, you are making my counter look suspicious.' }
		]
	}),
	townsperson('chandler', 'Chandler', 'the chandler, an old man who buys anything and asks where nothing came from', 1300, 1758, {
		mood: 'friendly',
		gold: 120,
		inventory: {
			equipped: {},
			carried: [sale('rope', 'Rope, 15 m', 2, 2, { weight: 10 }), sale('torch', 'Torch', 6, 1), sale('lantern', 'Lantern', 1, 6, { weight: 2 }), sale('waterskin', 'Waterskin', 3, 1)]
		},
		topics: [
			{ id: 'selling', question: 'Do you buy as well as sell?', answer: 'Everything, and I never remember a face. A traveller short of the fare could do worse than empty his pockets on my counter.' },
			{ id: 'fare', question: 'How much is the coach?', answer: 'More than last week. Ask at the office. And count your change.' }
		]
	})
];

const others: Character[] = [
	townsperson('greengrocer', 'Greengrocer', 'a stallholder with a face like one of his own turnips', 1300, 1000, {
		mood: 'friendly',
		gold: 12,
		inventory: { equipped: {}, carried: [sale('turnip', 'Turnip', 12, 0.5), sale('apple', 'Apple', 10, 0.5, { weight: 0.3 })] }
	}),
	townsperson('fishwife', 'Fishwife', 'a fishwife gutting a pike without looking at it, looking at you instead', 1560, 960, {
		...woman,
		topics: [{ id: 'news', question: 'What is the news?', answer: 'The prosecutor is for the block, the one they called Tzel. Got away, some say. Nobody gets away. Fish?' }]
	}),
	townsperson('coachman', 'Coachman', 'the coachman, wrapped in three coats, a whip under his arm and a flask in his hand', 1965, 1462, {
		gold: 15,
		topics: [
			{ id: 'seat', question: 'Room for five to Waterdeep?', answer: 'Room for anybody with a ticket. Tickets at the office, across the road, the door with the coach painted over it. I do not take coin, I only drive.' },
			{ id: 'leave', question: 'When do we leave?', answer: 'When you are aboard and I have finished this flask. Not before the second, not long after.' },
			{ id: 'gate', question: 'Will the gate open for us?', answer: 'It opens for the coach. Who is in the coach is not the gate\'s business, nor mine.' }
		]
	}),
	townsperson('gravedigger', 'Gravedigger', 'the gravedigger, leaning on his spade by a fresh hole, in no hurry at all', 2880, 760, {
		token: '/tokens/hermit.svg',
		topics: [
			{ id: 'graves', question: 'Who are the open graves for?', answer: 'I dig three every morning. By evening they are full. I do not ask the names any more, they give me a list.' },
			{ id: 'mausoleum', question: 'Whose is the mausoleum?', answer: 'The old lords, before the lot before this lot. Folk used to hide things there, in the bad years. These are the bad years again, mind.', friendlyOnly: true }
		]
	}),
	townsperson('mourner', 'Mourner', 'a woman in black at a new headstone, not crying, just reading the name again and again', 3200, 800, woman),
	townsperson('idler', 'Idler', 'an idler on the edge of the well, watching the castle gate as a job', 1790, 1195, {
		topics: [{ id: 'watching', question: 'Waiting for something?', answer: 'They post the list at noon. Who is wanted, who is caught. It is the only thing worth reading in this town.' }]
	})
];

// Held in both hands
const halberd: Item = { id: 'halberd', name: 'Halberd', type: 'twoHandedWeapon', quantity: 1, weight: 6, reach: 'long', damage: { count: 1, sides: 10 }, strike: 'slash' };

// The men of the castle at its gate: they stand there, and remember faces
const GUARDS = 'castle-guards';
const gateGuards: Character[] = [
	[1108, 1250],
	[1108, 1350]
].map(([x, y], i) =>
	townsperson(`castle-guard-${i + 1}`, 'Castle Guard', 'a guard of the castle in black mail, a halberd grounded beside him', x, y, {
		token: '/tokens/guard.svg',
		abilities: { str: 14, dex: 11, con: 13, int: 9, wis: 11, cha: 9 },
		hp: { current: 12, max: 12 },
		level: 2,
		band: GUARDS,
		attitude: 'defensive',
		inventory: {
			equipped: {
				rightHand: halberd,
				leftHand: halberd,
				body: { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 20, armor: 'chainMail' }
			},
			carried: []
		},
		topics: [{ id: 'castle', question: 'Can we go in?', answer: 'No.' }] as Topic[]
	})
);

// Coming back out of the coach office: in the road in front of its door
const outOfOffice: Point[] = [
	{ x: 2145, y: 1520 },
	{ x: 2145, y: 1455 },
	{ x: 2145, y: 1585 },
	{ x: 2080, y: 1488 },
	{ x: 2080, y: 1552 }
];

export const town: Area = {
	name: 'Darkhold, the market square',
	map,
	npcs: [...shopkeepers, ...others, ...gateGuards],
	// Among the graves, just inside the gate: a quiet place to meet for people the town is looking for
	partyStart: [
		{ x: 3040, y: 955 },
		{ x: 3000, y: 895 },
		{ x: 3080, y: 895 },
		{ x: 3000, y: 825 },
		{ x: 3080, y: 825 }
	],
	arrivals: { [OFFICE_ID]: outOfOffice }
};
