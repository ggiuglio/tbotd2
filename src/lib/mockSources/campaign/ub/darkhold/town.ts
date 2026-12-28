import { SCENE_END, type SceneOther } from '$lib/campaign/types';
import type { Character, GameMap, Item, LevelEvent, MapObject, Point, Topic, Wall } from '$lib/engine/types';
import type { Area } from '$lib/level/types';
import { TZEL_SWORD } from './hall-of-justice';

// Darkhold on the day the party leaves it: the castle all down the west side, shut, the market square under its
// gate with the gallows in the middle and the coach for Waterdeep waiting in its south-east corner, and round the
// square a grid of small streets between blocks of houses, with shops open onto the square and the graveyard in the
// north-east. The coach takes nobody without a ticket each: the coach office, across the road from it, has one left,
// at 100 gold coins, more than there is to be found in the whole town. Rondel's shop is on the south side of the
// square, and the castle has men in it. Rondel and Azeem are the party, come in by the town gate; Tzel and Morgan
// wait in front of the coach office, a team of their own, until Rondel tells them his plan: put the money together,
// buy the one ticket, and copy it at the table in his shop.
// scripts/draw-darkhold-town.mjs draws it: when something moves here, move it there

export const TOWN_ID = 'darkhold-town';
export const OFFICE_ID = 'darkhold-coach-office';
export const SHOP_ID = 'darkhold-alchemist-shop';

// The id of the one ticket the coach office sells, and of the copies of it forged in Rondel's shop: the coachman
// asks for a ticket each, so for the copies
export const TICKETS = 'coach-tickets';
export const TICKET_COPIES = 'coach-ticket-copies';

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

// The door of Rondel's shop, in the north front of its block, on the south side of the square
const SHOP_DOOR = { y: 1790, from: 1660, to: 1740 };

// The doors in the fronts of the blocks: each leaves a gap in the wall it is in
const FRONT_DOORS: { from: Point; to: Point }[] = [
	{ from: { x: OFFICE_DOOR.x, y: OFFICE_DOOR.from }, to: { x: OFFICE_DOOR.x, y: OFFICE_DOOR.to } },
	{ from: { x: SHOP_DOOR.from, y: SHOP_DOOR.y }, to: { x: SHOP_DOOR.to, y: SHOP_DOOR.y } }
];

// Whether the point is on the wall, for walls along the axes of the map
function onWall(point: Point, wall: Wall): boolean {
	const within = (value: number, a: number, b: number) => value >= Math.min(a, b) && value <= Math.max(a, b);
	if (wall.from.x === wall.to.x) return point.x === wall.from.x && within(point.y, wall.from.y, wall.to.y);
	return point.y === wall.from.y && within(point.x, wall.from.x, wall.to.x);
}

// The walls with a gap for each of the doors in them
function withDoors(walls: Wall[], doors: { from: Point; to: Point }[]): Wall[] {
	return walls.flatMap((wall) => {
		const door = doors.find((d) => onWall(d.from, wall) && onWall(d.to, wall));
		if (!door) return [wall];
		const far = (point: Point) => Math.abs(point.x - wall.from.x) + Math.abs(point.y - wall.from.y);
		const [near, away] = far(door.from) < far(door.to) ? [door.from, door.to] : [door.to, door.from];
		return [
			{ ...wall, to: near },
			{ ...wall, from: away }
		];
	});
}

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

const TOWN_GATE = 'town-gate';
const COACH_DOOR = 'coach-door';

// Tzel and Morgan, who wait in front of the coach office (see townOthers), and the plan Rondel tells them
const FUGITIVE_IDS = ['tzel', 'morgan'];
const PLAN = 'plan';

const events: LevelEvent[] = [
	// Nobody ever walks out of the gate
	{
		id: 'nobody-walks-to-waterdeep',
		trigger: { type: 'leaving', door: TOWN_GATE },
		result: [
			{
				type: 'refuse',
				text: 'looks out of the gate and thinks again: "It\'s 1500 km to Waterdeep. Maybe it\'s better to take the coach than to die in the desert..."'
			}
		]
	},
	// Nobody boards the coach until the party has the forged tickets
	{
		id: 'no-boarding-without-tickets',
		trigger: { type: 'leaving', door: COACH_DOOR },
		when: [{ type: 'lacks', items: [TICKET_COPIES], by: 'party' }],
		result: [
			{
				type: 'refuse',
				text: 'has not a ticket for each of them: the coachman counts heads, then tickets, and shakes his head'
			}
		]
	},
	// Rondel's plan wins over whichever of the two hears it, and the other with them, as they are one team
	...FUGITIVE_IDS.map(
		(npc): LevelEvent => ({
			id: `${npc}-joins`,
			trigger: { type: 'topicAnswered', npc, topic: PLAN },
			result: [{ type: 'joinParty', npc }],
			once: true
		})
	)
];

const map: GameMap = {
	events,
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
		{ from: { x: 2100, y: 2300 }, to: { x: 1000, y: 2300 }, description: TOWN_WALL },
		// The blocks of houses, with the doors of the coach office and of Rondel's shop in their fronts
		...withDoors(
			BLOCKS.flatMap(([x1, y1, x2, y2]) => box(x1, y1, x2, y2, HOUSE_WALL)),
			FRONT_DOORS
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
		{
			id: 'alchemist-shop-door',
			from: { x: SHOP_DOOR.from, y: SHOP_DOOR.y },
			to: { x: SHOP_DOOR.to, y: SHOP_DOOR.y },
			description: "the door of Rondel's shop, a brass alembic hung over it and a castle seal across the lock, already broken",
			state: 'closed',
			leadsTo: SHOP_ID
		},
		// The town gate stands open, as a way on, but nobody takes it: it is only there to be thought better of, see the events
		{
			id: TOWN_GATE,
			from: { x: 2100, y: 2300 },
			to: { x: 2190, y: 2300 },
			description: 'the town gate, wide open: beyond it the road runs off into the desert, and nobody is on it',
			state: 'closed',
			passage: true,
			leadsTo: SCENE_END
		},
		// Boarding the coach ends the scene: the coachman lets nobody on without tickets, see the events
		{
			id: COACH_DOOR,
			from: { x: 1870, y: 1486 },
			to: { x: 1930, y: 1486 },
			description: 'the door of the coach to Waterdeep, its step let down',
			state: 'closed',
			leadsTo: SCENE_END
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
				items: [gold(6)]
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
				gold(3)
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
					gold(12),
					{ id: 'signet-ring', name: 'Signet Ring', type: 'miscellanea', quantity: 1, weight: 0, price: 8 }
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

// --- Those in the streets: none of them wants trouble, least of all on a market day. Nobody has much gold: the fare
// is not to be had by selling, robbing or killing round the square. And the guards of the castle stand up for every
// one of them: lay a hand on anybody where a guard can see, and all five guards are on the party. In the back
// streets, behind the houses, nobody sees

const GUARDS = 'castle-guards';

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
		gold: 2,
		mood: 'neutral',
		guardedBy: GUARDS,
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
		gold: 8,
		inventory: { equipped: {}, carried: [sale('bread', 'Loaf of Bread', 8, 1), sale('meat-pie', 'Meat Pie', 4, 2), sale('rations', 'Rations', 5, 2, { weight: 2 })] },
		topics: [
			{ id: 'coach', question: 'When does the coach leave?', answer: 'When it is full or when the coachman is drunk enough, whichever comes first. Buy your tickets at the office, across the road from it.' },
			{ id: 'gallows', question: 'Busy day at the gallows?', answer: 'Every day, since the new lot took the castle. I sell more pies on a hanging day, so I say nothing.' }
		]
	}),
	townsperson('apothecary', 'Apothecary', 'the apothecary, a thin man who smells of cloves and looks at you as at a symptom', 1850, 852, {
		mood: 'friendly',
		gold: 12,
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
		gold: 15,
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
		gold: 20,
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
		gold: 3,
		inventory: { equipped: {}, carried: [sale('turnip', 'Turnip', 12, 0.5), sale('apple', 'Apple', 10, 0.5, { weight: 0.3 })] }
	}),
	townsperson('fishwife', 'Fishwife', 'a fishwife gutting a pike without looking at it, looking at you instead', 1560, 960, {
		...woman,
		topics: [{ id: 'news', question: 'What is the news?', answer: 'The prosecutor is for the block, the one they called Tzel. Got away, some say. Nobody gets away. Fish?' }]
	}),
	townsperson('coachman', 'Coachman', 'the coachman, wrapped in three coats, a whip under his arm and a flask in his hand', 1965, 1462, {
		gold: 3,
		topics: [
			{ id: 'seat', question: 'Room for a few more to Waterdeep?', answer: 'Ten seats, nine sold, and those nine are standing round you. Room for anybody with a ticket, one each. Tickets at the office, across the road, the door with the coach painted over it. I do not take coin, I only drive.' },
			{ id: 'leave', question: 'When do we leave?', answer: 'When you are aboard and I have finished this flask. Not before the second, not long after.' },
			{ id: 'gate', question: 'The gate is open. Why does nobody just walk out?', answer: 'Fifteen hundred kilometres of desert, that is why. They leave it open because it keeps people in better than a bar would.' }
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

// The coach has ten seats, and nine are taken: these are the nine, waiting round it with their tickets in their
// pockets. Each ticket is a real one, the same as the last the office sells
const ticket: Item = { id: TICKETS, name: 'Coach Ticket to Waterdeep', type: 'miscellanea', quantity: 1, weight: 0 };
const PASSENGER_TOPICS: Topic[] = [
	{ id: 'seat', question: 'Is there room on the coach?', answer: 'Ten seats, and nine of us with tickets. The last one is at the office, if you can afford it. I sold my house for mine.' },
	{ id: 'ticket', question: 'Would you sell your ticket?', answer: 'I would sooner sell my teeth. This is the last coach, they say. Ask at the office.' }
];
const passengers: Character[] = (
	[
		[1840, 1440, 'Merchant', 'a merchant in a good coat, one hand on the pocket where his ticket is', false],
		[1790, 1395, 'Widow', 'a widow in travelling black, sitting very straight on her trunk', true],
		[1740, 1420, 'Notary', 'a notary with a satchel of papers he would rather nobody read', false],
		[1720, 1475, 'Priest', 'a priest of a god no longer welcome at the castle, praying with his eyes open', false],
		[1715, 1520, 'Old Soldier', 'an old soldier of the last regime, out of uniform and fooling nobody', false],
		[1715, 1570, 'Seamstress', 'a seamstress with a carpet bag, counting the guards in the square under her breath', true],
		[1790, 1625, 'Jeweller', 'a jeweller with empty hands and a heavy coat lining', false],
		[1900, 1625, 'Governess', 'a governess between positions, since her employers were arrested', true],
		[1955, 1620, 'Student', 'a student who wrote a poem about the new lord and now wishes he had not', false]
	] as const
).map(([x, y, name, description, female], i) =>
	townsperson(`passenger-${i + 1}`, name, description, x, y, {
		...(female ? woman : {}),
		inventory: { equipped: {}, carried: [ticket] },
		topics: PASSENGER_TOPICS
	})
);

// Held in both hands
const halberd: Item = { id: 'halberd', name: 'Halberd', type: 'twoHandedWeapon', quantity: 1, weight: 6, reach: 'long', damage: { count: 1, sides: 10 }, strike: 'slash' };

// The men of the castle in the square, two at its gate and three among the stalls: they are after Rondel, but go
// by a description that fits half the town, and do not know him when they see him. One band: touch one of them, or
// anybody in the town (see guardedBy), and they all turn on the party and come for it wherever it is. Third level, in
// mail, with halberds: five of them are far more than the party can fight
const GUARD_TOPICS: Topic[] = [
	{ id: 'castle', question: 'Can we go in?', answer: 'No.' },
	{
		id: 'looking',
		question: 'Who are you looking for?',
		answer: 'An alchemist, Rondel lo Scuro. Dark, shifty, smells of sulphur. That is half the town, you included, so move along before I start with you.'
	}
];
const squareGuards: Character[] = (
	[
		// At the gate of the castle
		[1108, 1250, 'a guard of the castle in black mail, a halberd grounded beside him'],
		[1108, 1350, 'a guard of the castle in black mail, a halberd grounded beside him'],
		// By the gallows, by the cutler's, and outside Rondel's shop
		[1450, 1410, 'a guard of the castle under the gallows, looking the crowd over one face at a time'],
		[1960, 1110, 'a guard of the castle with a description in his hand, reading it again and looking no wiser'],
		[1590, 1735, "a guard of the castle posted by the alchemist's door, watching everybody but those who go in"]
	] as const
).map(([x, y, description], i) =>
	townsperson(`castle-guard-${i + 1}`, 'Castle Guard', description, x, y, {
		token: '/tokens/guard.svg',
		abilities: { str: 16, dex: 12, con: 15, int: 9, wis: 12, cha: 9 },
		hp: { current: 27, max: 27 },
		level: 3,
		band: GUARDS,
		attitude: 'aggressive',
		hunts: true,
		inventory: {
			equipped: {
				rightHand: halberd,
				leftHand: halberd,
				body: { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 20, armor: 'chainMail' }
			},
			carried: []
		},
		topics: GUARD_TOPICS
	})
);

// Tzel and Morgan, in front of the coach office, one on each side of its door: a team of their own, neutral, and
// nobody plays them. They are not NPCs of the level but the characters of the campaign, the same as in the other
// scenes: the scene has them here (see Scene.others), and this is only where they stand and what they are like.
// There is no taunting them and no sweet-talking them: only Rondel's plan brings them round, and then both join the
// party (see the events of the map), with their gold, which the fare cannot be made up without
const FUGITIVES = 'fugitives';
function fugitive(id: string, position: Point, answer: string, topics: Topic[], extra: Partial<SceneOther['role']> = {}): SceneOther {
	const plan: Topic = {
		id: PLAN,
		question:
			'Here is the plan. One seat left, a hundred gold coins. We put our money together and buy the one ticket, I make copies of it with the tools I have in my shop, and then we all leave.',
		answer,
		by: 'rondel'
	};
	return { id, area: TOWN_ID, position, role: { mood: 'neutral', steadfast: true, team: FUGITIVES, topics: [...topics, plan], ...extra } };
}
export const townOthers: SceneOther[] = [
	fugitive('tzel', { x: 2150, y: 1405 }, 'Forgery. Last week I would have hanged you for it. This week I am in: here is my purse.', [
		{
			id: 'here',
			question: 'What is a prosecutor doing at the coach office?',
			answer: 'Leaving. The castle changed hands this morning, and my job with it: I was to be my own next case. The coach goes to Waterdeep, and so do I.'
		},
		{
			id: 'guards',
			question: 'The square is full of guards.',
			answer: 'Looking for you, mostly. I wrote descriptions like theirs for years: they could not find the gallows with one.'
		}
	],
	// For the time being: nothing is kept from one scene to the next, so he is given here the sword he takes from his
	// desk in the Hall of Justice, whether or not that scene was played
	{ inventory: { equipped: { rightHand: TZEL_SWORD }, carried: [] } }),
	fugitive('morgan', { x: 2150, y: 1635 }, 'If your copies are as good as your cures, we are all dead. I am in anyway.', [
		{
			id: 'waterdeep',
			question: 'Are you coming to Waterdeep?',
			answer: 'Wherever the coach goes. I shot at the wrong man, and missed. I never miss twice, but he does not mean to give me the second.'
		}
	])
];

// Coming back out of the coach office: in the road in front of its door
const outOfOffice: Point[] = [
	{ x: 2145, y: 1520 },
	{ x: 2145, y: 1455 },
	{ x: 2145, y: 1585 },
	{ x: 2080, y: 1488 },
	{ x: 2080, y: 1552 }
];

// Coming back out of Rondel's shop: in the square in front of its door
const outOfShop: Point[] = [
	{ x: 1700, y: 1745 },
	{ x: 1640, y: 1745 },
	{ x: 1760, y: 1745 },
	{ x: 1670, y: 1685 },
	{ x: 1730, y: 1685 }
];

export const town: Area = {
	name: 'Darkhold, the market square',
	map,
	npcs: [...shopkeepers, ...others, ...passengers, ...squareGuards],
	// Just inside the town gate, as they came in by it
	partyStart: [
		{ x: 2145, y: 2255 },
		{ x: 2145, y: 2195 },
		{ x: 2085, y: 2250 },
		{ x: 2205, y: 2250 },
		{ x: 2145, y: 2135 }
	],
	arrivals: { [OFFICE_ID]: outOfOffice, [SHOP_ID]: outOfShop }
};
