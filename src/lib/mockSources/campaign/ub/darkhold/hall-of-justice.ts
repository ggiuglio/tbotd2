import { SCENE_END } from '$lib/campaign/types';
import type { Character, GameMap, Item, LevelEvent, MapObject, Rect, Topic, Wall } from '$lib/engine/types';
import type { Area } from '$lib/level/types';

// The Hall of Justice of Darkhold, on the day its prosecutors are let go. Two floors on one map, joined by stairs:
// - above, Tzel's office (north-west), where he starts with the captain of the guard and one of his men, both
//   neutral until he attacks or opens the door; the corridor outside it, with the offices of his former colleagues, the
//   main door at its east end held by two guards with spears, a side corridor north down which three more guards
//   come from their guardroom, and opposite it the door of the stairs down
// - below, the prison: a corridor with a cell of three prisoners on each side, and the torture chamber at its end,
//   where the drain in the floor hides the way out
// The guards are one band: when one turns hostile they all do, and those who hunt follow Tzel wherever he goes,
// the prison included. scripts/draw-hall-of-justice.mjs draws it: when something moves here, move it there

export const HALL_ID = 'darkhold-hall-of-justice';

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// The inside of Tzel's office, up to its door: where the captain keeps him
const OFFICE: Rect = { x: 200, y: 140, width: 400, height: 330 };
const OFFICE_DOOR = 'office-door';

// The captain and his man, who keep Tzel in his office
const CAPTAIN = 'guard-captain';
const OFFICE_GUARD = 'office-guard';
const KEEPERS = [CAPTAIN, OFFICE_GUARD];

const OFFICE_WALL = "the panelled wall of Tzel's office, hung with his commendations";
const CORRIDOR_WALL = 'the wall of the corridor, grey plaster over stone, a notice board with fresh proclamations nailed over the old ones';
const PASSAGE_WALL = 'the thick stone of a doorway';
const COLLEAGUE_WALL = 'the wall of an office emptied in a hurry, lighter squares where the pictures hung';
const GUARDROOM_WALL = 'the bare wall of the guardroom, pegs for cloaks and helmets';
const STAIRS_WALL = 'the wall of the stairs down to the prison, damp and darker with every step';
const PRISON_WALL = 'the wall of the prison, sweating stone with iron rings set in it';
const CELL_WALL = 'the wall of a cell, scratched with tallies of days';
const CHAMBER_WALL = 'the wall of the torture chamber, hung with hooks, chains and things with screws';

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });
const healingPotion = (quantity: number): Item => ({
	id: 'healing-potion',
	name: 'Potion of Healing',
	type: 'miscellanea',
	quantity,
	weight: 0.5
});

const CELL_DOORS = ['cell-door-north', 'cell-door-south'];

// The way out, under the grate of the drain: found by inspecting it, see Discovery.door. It lies across the drain,
// and can be taken with the guards at Tzel's heels, once the grate is forced open: Strength against 15
const drainPassage = {
	id: 'drain-passage',
	from: { x: 2006, y: 1140 },
	to: { x: 2034, y: 1140 },
	description: 'the heavy iron grate over the shaft under the drain, where rungs go down to the sewers and out of the Hall',
	state: 'locked' as const,
	noLock: true,
	breakDC: 15,
	passage: true,
	escape: true,
	leadsTo: SCENE_END
};

// Tzel's own sword, kept in his desk: a longsword better than the guards'
export const TZEL_SWORD: Item = {
	id: 'longsword',
	name: "Tzel's Sword",
	kind: 'Longsword',
	type: 'weapon',
	quantity: 1,
	weight: 3,
	damage: { count: 1, sides: 8 },
	attackBonus: 1,
	damageBonus: 1,
	strike: 'slash'
};

const objects: MapObject[] = [
	// --- Tzel's office
	{
		id: 'tzel-desk',
		center: { x: 400, y: 230 },
		width: 140,
		height: 60,
		description: "Tzel's desk, dark oak, every case file squared to its edge",
		cover: 2,
		openable: true,
		contents: [
			{
				id: 'brass-key',
				name: 'Keys of the Cells',
				type: 'miscellanea',
				quantity: 1,
				weight: 0.5,
				unlocks: CELL_DOORS
			}
		],
		secret: {
			dc: 10,
			description: 'a hidden compartment under the top, sprung by a catch only its owner would look for',
			items: [TZEL_SWORD]
		}
	},
	{
		id: 'bookcase-law',
		center: { x: 222, y: 250 },
		width: 30,
		height: 120,
		description: 'a bookcase of the laws of Darkhold, forty volumes and not one of them ever stopped anybody',
		cover: 4,
		secret: {
			dc: 12,
			description: 'a hollow volume of the Statutes on Poisoning, and what it holds',
			items: [healingPotion(1)]
		}
	},
	{
		id: 'bookcase-evidence',
		center: { x: 222, y: 390 },
		width: 30,
		height: 100,
		description: 'a bookcase of case files, with a shelf of evidence in tagged bags',
		cover: 4,
		openable: true,
		contents: [
			{ id: 'thieves-tools', name: "Thieves' Tools", type: 'miscellanea', quantity: 1, weight: 1, lockpickBonus: 4 },
			{ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }
		]
	},
	{
		id: 'bookcase-records',
		center: { x: 578, y: 250 },
		width: 30,
		height: 120,
		description: 'a bookcase of trial records, the acquittals on one short shelf',
		cover: 4,
		secret: {
			dc: 14,
			description: 'a purse pushed behind the records of a trial that ended unexpectedly well for the accused',
			items: [gold(30)]
		}
	},
	{
		id: 'bookcase-ledgers',
		center: { x: 578, y: 390 },
		width: 30,
		height: 100,
		description: 'a bookcase of ledgers, with a bottle kept for verdicts behind its glass door, and on the bottom shelf the leather armor Tzel wears to the less friendly hearings',
		cover: 4,
		openable: true,
		contents: [
			{ id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' },
			{ id: 'ale', name: 'Bottle of Brandy', type: 'miscellanea', quantity: 1, weight: 1 }
		]
	},
	{
		id: 'visitor-chair',
		center: { x: 490, y: 300 },
		radius: 14,
		description: 'the chair for visitors, lower than the one behind the desk and much less comfortable',
		cover: 1,
		actions: [{ id: 'sit', label: 'Sit', result: 'sits where the accused usually sit, and finds the view from there not to his liking' }]
	},

	// --- The corridor
	{
		id: 'corridor-bench',
		center: { x: 850, y: 623 },
		width: 120,
		height: 24,
		description: 'a bench where witnesses waited to be called, polished by years of nervous sitting',
		cover: 1
	},

	// --- The offices of the colleagues: south-west, south and, locked, north
	{
		id: 'office-a-desk',
		center: { x: 330, y: 830 },
		width: 120,
		height: 50,
		description: 'a desk with its drawers pulled out and emptied on the floor',
		cover: 2
	},
	{
		id: 'office-a-cabinet',
		center: { x: 438, y: 750 },
		width: 30,
		height: 90,
		description: 'a filing cabinet forced open with something flat and heavy',
		cover: 3,
		openable: true,
		contents: [gold(12)]
	},
	{
		id: 'office-b-desk',
		center: { x: 660, y: 830 },
		width: 120,
		height: 50,
		description: 'a desk with a letter of resignation on it, started and not finished',
		cover: 2
	},
	{
		id: 'office-b-stand',
		center: { x: 770, y: 730 },
		radius: 16,
		description: 'a wooden stand with the jerkin a bailiff wore to make arrests',
		cover: 1,
		openable: true,
		contents: [{ id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }]
	},
	{
		id: 'office-c-desk',
		center: { x: 800, y: 300 },
		width: 120,
		height: 50,
		description: 'the desk of the chief prosecutor, cleared of everything but a ring left by a cup',
		cover: 2
	},
	{
		id: 'office-c-cabinet',
		center: { x: 916, y: 330 },
		width: 30,
		height: 100,
		description: 'a cabinet of polished walnut, the one thing in the Hall nobody has dared to break into yet',
		cover: 4,
		openable: true,
		contents: [healingPotion(2), gold(20)]
	},

	// --- The guardroom
	{
		id: 'guardroom-table',
		center: { x: 1170, y: 152 },
		radius: 30,
		description: 'a round table with a game of dice left in the middle of a throw',
		cover: 2
	},
	{
		id: 'weapon-rack',
		center: { x: 1170, y: 60 },
		width: 110,
		height: 22,
		description: 'a weapon rack, most of its pegs empty this morning',
		cover: 1,
		openable: true,
		contents: [
			{ id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' },
			{ id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 }
		]
	},

	// --- The prison
	{
		id: 'prison-stool',
		center: { x: 1130, y: 1162 },
		radius: 11,
		description: "the jailer's stool, and under it the jailer's bottle, empty",
		cover: 1
	},
	{
		id: 'cell-north-bucket',
		center: { x: 1185, y: 825 },
		radius: 10,
		description: 'a bucket nobody would look into twice',
		cover: 0
	},
	{
		id: 'cell-south-bucket',
		center: { x: 1615, y: 1245 },
		radius: 10,
		description: 'a bucket nobody would look into twice',
		cover: 0
	},

	// --- The torture chamber
	{
		id: 'rack',
		center: { x: 1960, y: 1010 },
		width: 130,
		height: 54,
		description: 'the rack, its ropes new and its rollers well oiled: somebody here loves their work',
		cover: 2
	},
	{
		id: 'tool-table',
		center: { x: 2090, y: 943 },
		width: 150,
		height: 30,
		description: 'a table of tools laid out by size on a clean cloth',
		cover: 1
	},
	{
		id: 'chamber-brazier',
		center: { x: 2165, y: 1040 },
		radius: 16,
		description: 'a brazier with irons resting in the coals',
		cover: 1
	},
	{
		id: 'iron-maiden',
		center: { x: 2160, y: 1235 },
		radius: 24,
		description: 'an iron maiden standing open, as if to ask who is next',
		cover: 4
	},
	{
		id: 'strap-chair',
		center: { x: 1890, y: 1235 },
		radius: 18,
		description: 'a heavy chair with straps for the wrists, the ankles and the head',
		cover: 2
	},
	{
		id: 'drain',
		center: { x: 2020, y: 1140 },
		radius: 14,
		description: 'the drain in the middle of the floor, an iron grate where the gutters meet to carry the blood away',
		cover: 0,
		secret: {
			dc: 10,
			description:
				'that the grate is not set in the stone but only rusted in its frame, and under it a shaft with iron rungs goes down to the sewers, wide enough for a man: with enough strength the grate would come up',
			door: drainPassage
		}
	}
];

// Tzel gets fired: the captain and his man let him be as long as he stays in his office. As soon as he opens its door
// or is found out of it, with one of the two there to see it, both turn hostile, and the rest of the guards with
// them, as they are one band. It happens once: either way out of the room does it
const events: LevelEvent[] = [
	// As the scene starts the captain says what he came for
	{
		id: 'the-captain-brings-the-news',
		trigger: { type: 'entered' },
		result: [
			{
				type: 'dialogue',
				lines: [
					{ by: 'tzel', text: 'To what do I owe the visit, captain?' },
					{
						by: CAPTAIN,
						text: 'Change of management, prosecutor. The Council was dissolved at dawn, most of it in acid. Your post is abolished, and so are you: fired, and beheaded, effective immediately.'
					},
					{ by: 'tzel', text: 'I assume there is a procedure for appeals.' },
					{ by: CAPTAIN, text: 'There is. You wrote it yourself: appeals are heard after the sentence is carried out.' },
					{ by: 'tzel', text: 'And my colleagues?' },
					{
						by: CAPTAIN,
						text: 'The clever ones left in the night. The others are downstairs, three to a cell, waiting their turn after yours.'
					},
					{ by: 'tzel', text: 'May I at least put my papers in order?' },
					{
						by: CAPTAIN,
						text: 'Take your time, the block is not going anywhere. But you do it in this room: one foot out of that door and we skip the ceremony.'
					}
				]
			}
		],
		once: true
	},
	{
		id: 'tzel-opens-the-office-door',
		trigger: { type: 'doorOpened', doors: [OFFICE_DOOR] },
		when: [{ type: 'watching', npcs: KEEPERS }],
		result: [
			{ type: 'tell', text: 'has one foot out of the door: the guards skip the ceremony!' },
			{ type: 'turnHostile', npcs: KEEPERS }
		],
		once: true
	},
	{
		id: 'tzel-leaves-the-office',
		trigger: { type: 'leftArea', area: OFFICE },
		when: [{ type: 'watching', npcs: KEEPERS }],
		result: [
			{ type: 'tell', text: 'is seen out of the office: the guards skip the ceremony!' },
			{ type: 'turnHostile', npcs: KEEPERS }
		],
		once: true
	}
];

const map: GameMap = {
	events,
	width: 2300,
	height: 1500,
	walls: [
		// Tzel's office: its door in the south wall, and the doorway through to the corridor
		wall(200, 140, 600, 140, 'the wall behind the desk, a tall window in it barred since this morning'),
		wall(600, 140, 600, 460, OFFICE_WALL),
		wall(200, 140, 200, 460, OFFICE_WALL),
		wall(200, 460, 360, 460, OFFICE_WALL),
		wall(440, 460, 600, 460, OFFICE_WALL),
		wall(360, 460, 360, 500, PASSAGE_WALL),
		wall(440, 460, 440, 500, PASSAGE_WALL),

		// The corridor, west to east: Tzel's doorway, the door of the office north, the side corridor and the main
		// door at the end; south the doors of two offices and of the stairs
		wall(200, 500, 360, 500, CORRIDOR_WALL),
		wall(440, 500, 760, 500, CORRIDOR_WALL),
		wall(840, 500, 980, 500, CORRIDOR_WALL),
		wall(1080, 500, 1300, 500, CORRIDOR_WALL),
		wall(200, 500, 200, 640, 'the end of the corridor, a portrait of the old Council turned to face the wall'),
		wall(200, 640, 300, 640, CORRIDOR_WALL),
		wall(380, 640, 620, 640, CORRIDOR_WALL),
		wall(700, 640, 990, 640, CORRIDOR_WALL),
		wall(1070, 640, 1300, 640, CORRIDOR_WALL),
		wall(1300, 500, 1300, 530, CORRIDOR_WALL),
		wall(1300, 610, 1300, 640, CORRIDOR_WALL),

		// The side corridor north, and the guardroom it comes from
		wall(980, 40, 980, 500, GUARDROOM_WALL),
		wall(980, 40, 1260, 40, GUARDROOM_WALL),
		wall(1260, 40, 1260, 230, GUARDROOM_WALL),
		wall(1080, 230, 1260, 230, GUARDROOM_WALL),
		wall(1080, 230, 1080, 500, GUARDROOM_WALL),

		// The office south-west
		wall(300, 640, 300, 680, PASSAGE_WALL),
		wall(380, 640, 380, 680, PASSAGE_WALL),
		wall(200, 680, 300, 680, COLLEAGUE_WALL),
		wall(380, 680, 460, 680, COLLEAGUE_WALL),
		wall(200, 680, 200, 920, COLLEAGUE_WALL),
		wall(460, 680, 460, 920, COLLEAGUE_WALL),
		wall(200, 920, 460, 920, COLLEAGUE_WALL),

		// The office south
		wall(620, 640, 620, 680, PASSAGE_WALL),
		wall(700, 640, 700, 680, PASSAGE_WALL),
		wall(520, 680, 620, 680, COLLEAGUE_WALL),
		wall(700, 680, 800, 680, COLLEAGUE_WALL),
		wall(520, 680, 520, 920, COLLEAGUE_WALL),
		wall(800, 680, 800, 920, COLLEAGUE_WALL),
		wall(520, 920, 800, 920, COLLEAGUE_WALL),

		// The office north, the chief prosecutor's
		wall(760, 460, 760, 500, PASSAGE_WALL),
		wall(840, 460, 840, 500, PASSAGE_WALL),
		wall(660, 460, 760, 460, COLLEAGUE_WALL),
		wall(840, 460, 940, 460, COLLEAGUE_WALL),
		wall(660, 200, 660, 460, COLLEAGUE_WALL),
		wall(940, 200, 940, 460, COLLEAGUE_WALL),
		wall(660, 200, 940, 200, COLLEAGUE_WALL),

		// The stairs down, from their door in the corridor to the prison
		wall(990, 640, 990, 1040, STAIRS_WALL),
		wall(1070, 640, 1070, 1040, STAIRS_WALL),

		// The corridor of the prison, the stairs coming down at its west end and the torture chamber at the east one
		wall(990, 1040, 990, 1180, PRISON_WALL),
		wall(1070, 1040, 1250, 1040, PRISON_WALL),
		wall(1330, 1040, 1800, 1040, PRISON_WALL),
		wall(990, 1180, 1470, 1180, PRISON_WALL),
		wall(1550, 1180, 1800, 1180, PRISON_WALL),
		wall(1800, 1040, 1800, 1050, PRISON_WALL),
		wall(1800, 1130, 1800, 1180, PRISON_WALL),

		// The cell north
		wall(1250, 1000, 1250, 1040, PASSAGE_WALL),
		wall(1330, 1000, 1330, 1040, PASSAGE_WALL),
		wall(1160, 1000, 1250, 1000, CELL_WALL),
		wall(1330, 1000, 1420, 1000, CELL_WALL),
		wall(1160, 800, 1160, 1000, CELL_WALL),
		wall(1420, 800, 1420, 1000, CELL_WALL),
		wall(1160, 800, 1420, 800, CELL_WALL),

		// The cell south
		wall(1470, 1180, 1470, 1220, PASSAGE_WALL),
		wall(1550, 1180, 1550, 1220, PASSAGE_WALL),
		wall(1380, 1220, 1470, 1220, CELL_WALL),
		wall(1550, 1220, 1640, 1220, CELL_WALL),
		wall(1380, 1220, 1380, 1440, CELL_WALL),
		wall(1640, 1220, 1640, 1440, CELL_WALL),
		wall(1380, 1440, 1640, 1440, CELL_WALL),

		// The torture chamber
		wall(1800, 1050, 1840, 1050, PASSAGE_WALL),
		wall(1800, 1130, 1840, 1130, PASSAGE_WALL),
		wall(1840, 920, 1840, 1050, CHAMBER_WALL),
		wall(1840, 1130, 1840, 1280, CHAMBER_WALL),
		wall(1840, 920, 2200, 920, CHAMBER_WALL),
		wall(2200, 920, 2200, 1280, CHAMBER_WALL),
		wall(1840, 1280, 2200, 1280, CHAMBER_WALL)
	],
	doors: [
		{
			id: OFFICE_DOOR,
			from: { x: 360, y: 460 },
			to: { x: 440, y: 460 },
			description: 'the door of the office, PROSECUTOR painted on its glass and a workman already scraping at the letters',
			state: 'closed'
		},
		// The way out through the front, for who can fight his way to it: nobody leaves with enemies about
		{
			id: 'main-door',
			from: { x: 1300, y: 530 },
			to: { x: 1300, y: 610 },
			description: 'the main door of the Hall of Justice, out to the square',
			state: 'closed',
			leadsTo: SCENE_END
		},
		{
			id: 'office-a-door',
			from: { x: 300, y: 640 },
			to: { x: 380, y: 640 },
			description: "the door of a colleague's office, left ajar by whoever went through it last",
			state: 'closed'
		},
		{
			id: 'office-b-door',
			from: { x: 620, y: 640 },
			to: { x: 700, y: 640 },
			description: "the door of a colleague's office, its name plate unscrewed",
			state: 'closed'
		},
		{
			id: 'office-c-door',
			from: { x: 760, y: 500 },
			to: { x: 840, y: 500 },
			description: "the door of the chief prosecutor's office, sealed with the wax of the new regime",
			state: 'locked',
			lockDC: 14,
			breakDC: 20
		},
		{
			id: 'stairs-door',
			from: { x: 990, y: 640 },
			to: { x: 1070, y: 640 },
			description: 'the door of the stairs down to the prison, iron-bound, a smell of damp coming from under it',
			state: 'closed'
		},
		{
			id: 'cell-door-north',
			from: { x: 1250, y: 1040 },
			to: { x: 1330, y: 1040 },
			description: 'the door of a cell, thick oak with a barred hatch',
			state: 'locked',
			lockDC: 15,
			breakDC: 22
		},
		{
			id: 'cell-door-south',
			from: { x: 1470, y: 1180 },
			to: { x: 1550, y: 1180 },
			description: 'the door of a cell, thick oak with a barred hatch',
			state: 'locked',
			lockDC: 15,
			breakDC: 22
		},
		{
			id: 'chamber-door',
			from: { x: 1800, y: 1050 },
			to: { x: 1800, y: 1130 },
			description: 'the door at the end of the prison, padded on the inside to keep the noise in',
			state: 'closed'
		}
	],
	objects,
	// Each room with the doorway that leads into it
	sections: [
		{ id: 'office', name: "Tzel's office", view: 'display', areas: [{ x: 200, y: 140, width: 400, height: 320 }] },
		{
			id: 'corridor',
			name: 'the corridor',
			view: 'hide',
			door: OFFICE_DOOR,
			areas: [
				{ x: 360, y: 460, width: 80, height: 40 },
				{ x: 200, y: 500, width: 1100, height: 140 },
				{ x: 980, y: 40, width: 280, height: 190 },
				{ x: 980, y: 230, width: 100, height: 270 }
			]
		},
		{
			id: 'office-a',
			name: "a colleague's office",
			view: 'hide',
			door: 'office-a-door',
			areas: [
				{ x: 300, y: 640, width: 80, height: 40 },
				{ x: 200, y: 680, width: 260, height: 240 }
			]
		},
		{
			id: 'office-b',
			name: "a colleague's office",
			view: 'hide',
			door: 'office-b-door',
			areas: [
				{ x: 620, y: 640, width: 80, height: 40 },
				{ x: 520, y: 680, width: 280, height: 240 }
			]
		},
		{
			id: 'office-c',
			name: "the chief prosecutor's office",
			view: 'hide',
			door: 'office-c-door',
			areas: [
				{ x: 760, y: 460, width: 80, height: 40 },
				{ x: 660, y: 200, width: 280, height: 260 }
			]
		},
		{
			id: 'prison',
			name: 'the prison',
			view: 'hide',
			door: 'stairs-door',
			areas: [
				{ x: 990, y: 640, width: 80, height: 400 },
				{ x: 990, y: 1040, width: 810, height: 140 }
			]
		},
		{
			id: 'cell-north',
			name: 'a cell',
			view: 'hide',
			door: 'cell-door-north',
			areas: [
				{ x: 1250, y: 1000, width: 80, height: 40 },
				{ x: 1160, y: 800, width: 260, height: 200 }
			]
		},
		{
			id: 'cell-south',
			name: 'a cell',
			view: 'hide',
			door: 'cell-door-south',
			areas: [
				{ x: 1470, y: 1180, width: 80, height: 40 },
				{ x: 1380, y: 1220, width: 260, height: 220 }
			]
		},
		{
			id: 'chamber',
			name: 'the torture chamber',
			view: 'hide',
			door: 'chamber-door',
			areas: [
				{ x: 1800, y: 1050, width: 40, height: 80 },
				{ x: 1840, y: 920, width: 360, height: 360 }
			]
		}
	],
	// The floor above and the prison, each blank outside its rooms
	backgrounds: [
		{ src: '/maps/darkhold/hall-upper.svg', area: { x: 190, y: 30, width: 1120, height: 900 } },
		{ src: '/maps/darkhold/hall-prison.svg', area: { x: 980, y: 640, width: 1230, height: 810 } }
	]
};

const leatherArmor: Item = { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' };
const shortsword: Item = { id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' };
// Held in both hands, and long enough to strike from behind a comrade
const spear: Item = {
	id: 'pike',
	name: 'Spear',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 6,
	reach: 'long',
	damage: { count: 1, sides: 8 },
	strike: 'poke'
};

// The guards of the new regime, one band: neutral as long as Tzel behaves, all hostile as soon as one of them is.
// In mail and heavy boots they are slower than a man running for his life
const GUARDS = 'hall-guards';
// The two teams of the hall are at war: the guards cut down a prisoner out of his cell. The prisoners side
// with Tzel and go for the guards with their bare fists
const PRISONERS = 'hall-prisoners';

function guard(id: string, name: string, description: string, x: number, y: number, extra: Partial<Character>): Character {
	return {
		id,
		token: '/tokens/guard.svg',
		name,
		description,
		type: 'PNG',
		size: 'medium',
		position: { x, y },
		level: 1,
		gender: 'male',
		abilities: { str: 13, dex: 11, con: 12, int: 9, wis: 10, cha: 9 },
		hp: { current: 9, max: 9 },
		baseMovement: 6,
		inventory: { equipped: { rightHand: shortsword, body: leatherArmor }, carried: [] },
		gold: 3,
		mood: 'neutral',
		team: GUARDS,
		foes: [PRISONERS],
		band: GUARDS,
		...extra
	};
}

const GUARD_TOPICS: Topic[] = [
	{ id: 'orders', question: 'What are your orders?', answer: 'Nobody in, nobody out. You are the nobody out.' },
	{ id: 'pay', question: 'Whatever they pay you, I can pay more.', answer: 'They pay on time. The old Council still owes me for the winter.' }
];

// The captain, in front of the desk: he lets Tzel put his things in order, as long as he does it in this room
const captain: Character = {
	...guard(
		CAPTAIN,
		'Captain Varrin',
		'the captain of the guard in a studded jerkin, a warrant in one hand and the other resting on the hilt of his sword',
		400,
		325,
		{}
	),
	token: '/tokens/guard-captain.svg',
	level: 2,
	abilities: { str: 13, dex: 11, con: 12, int: 11, wis: 12, cha: 13 },
	hp: { current: 12, max: 12 },
	inventory: {
		equipped: {
			rightHand: { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' },
			body: leatherArmor
		},
		carried: []
	},
	gold: 15,
	attitude: 'aggressive',
	// What he has to say he says as the scene starts, see the events
	hunts: true
};

// His man, by the door of the office
const officeGuard = guard(
	OFFICE_GUARD,
	'Guard',
	'a guard leaning by the door, looking at the bookcases as if working out what they would fetch',
	478,
	422,
	{ attitude: 'aggressive', hunts: true, topics: GUARD_TOPICS }
);

// The two at the main door: they hold it, and only strike who comes within a move of them
const doorGuards = [
	guard('door-guard-1', 'Door Guard', 'a guard planted in front of the main door, his spear level', 1255, 545, {}),
	guard('door-guard-2', 'Door Guard', 'a guard planted in front of the main door, chewing something and never blinking', 1255, 595, {})
].map((g): Character => ({
	...g,
	inventory: { equipped: { rightHand: spear, leftHand: spear, body: leatherArmor }, carried: [] },
	attitude: 'defensive',
	topics: [{ id: 'door', question: 'I was just on my way out.', answer: 'No, you were not.' }]
}));

// The three in the guardroom at the end of the side corridor, about to come down it: after the alarm they come for
// Tzel wherever he is. From there it takes them more than a round to reach the corridor, which leaves a man who runs
// at once just the time to get through the door of the stairs opposite before they close the way
const patrol = [
	guard('patrol-guard-1', 'Guard', 'a guard on his way out of the guardroom, buckling his belt as he walks', 1100, 95, {}),
	guard('patrol-guard-2', 'Guard', 'a guard with a broken nose, in no hurry', 1228, 200, {}),
	guard('patrol-guard-3', 'Guard', 'a young guard, his helmet too big for him, trying to keep up with the other two', 1228, 105, {})
].map((g): Character => ({ ...g, attitude: 'aggressive', hunts: true, topics: GUARD_TOPICS }));

// The prisoners, three to a cell, a team of their own: friendly to Tzel, and at war with the guards
function prisoner(id: string, name: string, description: string, x: number, y: number, topics: Topic[], gender: Character['gender'] = 'male'): Character {
	return {
		id,
		token: '/tokens/prisoner.svg',
		name,
		description,
		type: 'PNG',
		size: 'medium',
		position: { x, y },
		level: 1,
		gender,
		abilities: { str: 9, dex: 10, con: 9, int: 11, wis: 10, cha: 10 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 0,
		mood: 'friendly',
		team: PRISONERS,
		foes: [GUARDS],
		// Out of their cell they go for the guards, bare fists and all, wherever in the hall those are
		attitude: 'aggressive',
		hunts: true,
		topics
	};
}

const prisoners: Character[] = [
	// The cell north
	prisoner('prisoner-clerk', 'Old Clerk', 'an old clerk of the court in what is left of his robe, ink still on his cuffs', 1215, 880, [
		{
			id: 'out',
			question: 'Is there another way out of here?',
			answer:
				'Thirty years I kept the accounts of this place. Every month, so much for lime, so much for rope, and so much for unblocking the drain in the chamber at the end. A drain that blocks is a drain that goes somewhere, prosecutor. Look at it closely.'
		},
		{ id: 'why', question: 'What are you in for?', answer: 'For knowing what everybody was paid. It was a virtue last week.' }
	]),
	prisoner('prisoner-judge', 'Judge Halvard', 'a judge without his wig, much smaller than he looked on the bench', 1300, 840, [
		{ id: 'tzel', question: 'Your Honour.', answer: 'Tzel! You will tell them I always found for the prosecution. Always! It must count for something.' },
		{ id: 'guards', question: 'How many guards are there?', answer: 'Two on the main door with spears, they never leave it. The rest go where the shouting is.' }
	]),
	prisoner('prisoner-scribe', 'Scribe', 'a young scribe hugging her knees in the corner, reciting statutes under her breath', 1380, 925, [
		{ id: 'help', question: 'The door is open. Go.', answer: 'Go where? Up those stairs? You first, prosecutor. I will see how it goes for you.' }
	], 'female'),

	// The cell south
	prisoner('prisoner-smuggler', 'Smuggler', 'a wiry smuggler Tzel sent down himself, last spring', 1430, 1380, [
		{ id: 'remember', question: 'Do I know you?', answer: 'Ten years, you asked for. And now look at us, neighbours. There is justice after all.' },
		{
			id: 'locks',
			question: 'How good are these locks?',
			answer: 'The cells? A patient man with the right tools opens them. The jailer keeps a spare set of keys upstairs, in some office, they say.'
		}
	]),
	prisoner('prisoner-councillor', 'Councillor Brisk', 'a councillor of the old regime, still wearing one of his rings of office', 1520, 1320, [
		{ id: 'council', question: 'Councillor. What happened?', answer: 'We were outvoted. With crossbows.' },
		{ id: 'reward', question: 'What is it worth to you, to get out?', answer: 'Everything I own. Which, as of this morning, is this ring and a strong opinion.' }
	]),
	prisoner('prisoner-executioner', 'Former Executioner', 'the former executioner, a big sad man who has seen his own tools carried past the door', 1600, 1390, [
		{
			id: 'chamber',
			question: 'What is at the end of the corridor?',
			answer: 'My old room. Do not let them take you there. Mind you, I kept it clean: everything ran to the drain in the middle, and the drain never once backed up.'
		}
	])
];

export const hall: Area = {
	name: 'The Hall of Justice',
	map,
	npcs: [captain, officeGuard, ...doorGuards, ...patrol, ...prisoners],
	// Behind his desk
	partyStart: [
		{ x: 400, y: 175 },
		{ x: 340, y: 172 },
		{ x: 460, y: 172 },
		{ x: 290, y: 175 },
		{ x: 510, y: 175 }
	]
};
