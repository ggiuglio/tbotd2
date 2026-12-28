import type { Character, GameMap, Item } from '$lib/engine/types';
import type { Area } from '$lib/level/types';
import { TICKET_COPIES, TICKETS, TOWN_ID } from './town';

// Rondel's shop, on the south side of the market square: the shop in front, with the door from the square in its
// north wall and the counter right across it, and behind the counter the door to the laboratory, where the real
// business was done: the table with the forgery kit is in its far corner. The castle got here first: five guards
// are turning the place over, three in the shop and two in the laboratory, and they attack Rondel on sight. The three
// in the shop are too much for Rondel and Azeem alone: it takes the four of them.
// scripts/draw-darkhold-town.mjs draws it: when something moves here, move it there

// The id of the forgery kit
export const FORGERY_KIT = 'forgery-kit';

const SHOP_WALL = "the wall of Rondel's shop, panelled dark, with a framed licence that is not quite genuine";
const LAB_WALL = 'the wall of the laboratory, stained by years of fumes, the one window bricked up';
const PASSAGE_WALL = 'the thick wall between the shop and the laboratory';

const potion = (quantity: number): Item => ({ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity, weight: 0.5 });
const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

const FORGERY_TABLE = 'forgery-table';
const FORGE = 'forge-tickets';
const forging = { type: 'objectAction', object: FORGERY_TABLE, action: FORGE } as const;

const map: GameMap = {
	// Forging the tickets takes the forgery kit and the real ticket in hand, and gives three copies of it
	events: [
		{
			id: 'nothing-to-forge-with',
			trigger: forging,
			when: [{ type: 'lacks', items: [TICKETS, FORGERY_KIT], by: 'actor' }],
			result: [
				{ type: 'refuse', text: 'has nothing to work with: copies need the forgery kit in hand, and a real coach ticket to copy' }
			]
		},
		{
			id: 'tickets-forged',
			trigger: forging,
			result: [
				{
					type: 'give',
					items: [{ id: TICKET_COPIES, name: 'Forged Coach Ticket to Waterdeep', type: 'miscellanea', quantity: 3, weight: 0 }]
				}
			]
		}
	],
	width: 1100,
	height: 660,
	walls: [
		// The shop
		{ from: { x: 100, y: 100 }, to: { x: 290, y: 100 }, description: SHOP_WALL },
		{ from: { x: 370, y: 100 }, to: { x: 560, y: 100 }, description: SHOP_WALL },
		{ from: { x: 560, y: 100 }, to: { x: 560, y: 400 }, description: SHOP_WALL },
		{ from: { x: 560, y: 480 }, to: { x: 560, y: 560 }, description: SHOP_WALL },
		{ from: { x: 560, y: 560 }, to: { x: 100, y: 560 }, description: SHOP_WALL },
		{ from: { x: 100, y: 560 }, to: { x: 100, y: 100 }, description: SHOP_WALL },
		// The doorway between the two
		{ from: { x: 560, y: 400 }, to: { x: 600, y: 400 }, description: PASSAGE_WALL },
		{ from: { x: 560, y: 480 }, to: { x: 600, y: 480 }, description: PASSAGE_WALL },
		// The laboratory, with a wall of its own 40 px from the shop's
		{ from: { x: 600, y: 400 }, to: { x: 600, y: 100 }, description: LAB_WALL },
		{ from: { x: 600, y: 100 }, to: { x: 1000, y: 100 }, description: LAB_WALL },
		{ from: { x: 1000, y: 100 }, to: { x: 1000, y: 560 }, description: LAB_WALL },
		{ from: { x: 1000, y: 560 }, to: { x: 600, y: 560 }, description: LAB_WALL },
		{ from: { x: 600, y: 560 }, to: { x: 600, y: 480 }, description: LAB_WALL }
	],
	doors: [
		{
			id: 'shop-way-out',
			from: { x: 290, y: 100 },
			to: { x: 370, y: 100 },
			description: 'the door of the shop, out to the market square',
			state: 'closed',
			leadsTo: TOWN_ID
		},
		{
			id: 'laboratory-door',
			from: { x: 560, y: 400 },
			to: { x: 560, y: 480 },
			description: 'the door to the laboratory, STAFF ONLY painted on it, the staff being Rondel',
			state: 'closed'
		}
	],
	objects: [
		// --- The shop: the customers' side north of the counter, Rondel's side south of it
		{
			id: 'shop-counter',
			center: { x: 270, y: 330 },
			width: 340,
			height: 30,
			description: 'the counter of the shop, from the west wall almost across: scales, a bell, a sign saying NO CREDIT, NO REFUNDS, NO QUESTIONS',
			cover: 3
		},
		{
			id: 'remedy-shelves',
			center: { x: 114, y: 210 },
			width: 28,
			height: 170,
			description: 'shelves of remedies for sale, half of them swept to the floor: the labels are in Rondel\'s hand, the cures mostly in his imagination',
			cover: 2,
			openable: true,
			contents: [{ id: 'smelling-salts', name: 'Smelling Salts', type: 'miscellanea', quantity: 2, weight: 0.2 }]
		},
		{
			id: 'display-table',
			center: { x: 470, y: 200 },
			width: 90,
			height: 50,
			description: 'a display table of tonics in coloured bottles, the dearest ones at the front',
			cover: 2,
			openable: true,
			contents: [potion(2)]
		},
		{
			id: 'price-board',
			center: { x: 470, y: 112 },
			width: 130,
			height: 18,
			description: 'the price board: every price has been chalked out and written higher',
			cover: 0
		},
		{
			id: 'back-shelves',
			center: { x: 250, y: 544 },
			width: 280,
			height: 28,
			description: 'the shelves behind the counter, for what is not sold to just anybody: the guards have pulled out every jar',
			cover: 2,
			openable: true,
			contents: [
				{ id: 'alchemist-fire', name: "Alchemist's Fire", type: 'miscellanea', quantity: 2, weight: 1 },
				{ id: 'antidote', name: 'Antidote', type: 'miscellanea', quantity: 1, weight: 0.5 }
			]
		},
		{
			id: 'cash-box',
			center: { x: 140, y: 390 },
			width: 44,
			height: 32,
			description: 'the cash box of the shop, its lid forced and its tray empty: the guards got to it first',
			cover: 1,
			openable: true,
			contents: [],
			secret: {
				dc: 12,
				description: 'The box has a false bottom, as anything of Rondel\'s has: the guards did not think of it.',
				items: [gold(15)]
			}
		},
		{ id: 'shop-stool', center: { x: 400, y: 380 }, radius: 12, description: 'a high stool, kicked over', cover: 1 },

		// --- The laboratory
		{
			id: 'lab-bench',
			center: { x: 790, y: 126 },
			width: 260,
			height: 44,
			description: 'the workbench, along the north wall: alembics, retorts and burners, one still warm',
			cover: 2
		},
		{
			id: 'recipe-bookcase',
			center: { x: 660, y: 250 },
			width: 28,
			height: 150,
			description: "a bookcase of recipe books, some in Rondel's hand and rather more in the hands of his late competitors",
			cover: 4
		},
		{
			id: 'lab-cauldron',
			center: { x: 940, y: 270 },
			radius: 30,
			description: 'a copper cauldron, cold, with a ladle standing up in whatever set in it',
			cover: 2
		},
		{
			id: 'reagent-chest',
			center: { x: 680, y: 530 },
			width: 50,
			height: 34,
			description: 'a chest of reagents, each drawer labelled in a cipher',
			cover: 1,
			openable: true,
			contents: [potion(1), { id: 'acid-vial', name: 'Vial of Acid', type: 'miscellanea', quantity: 2, weight: 0.5 }]
		},
		{
			id: FORGERY_TABLE,
			center: { x: 915, y: 500 },
			width: 120,
			height: 60,
			description: 'a table under the only good lamp, covered with a cloth: inks, blank seals and a small press are under it',
			cover: 2,
			openable: true,
			contents: [
				{ id: FORGERY_KIT, name: 'Forgery Kit', type: 'miscellanea', quantity: 1, weight: 3 },
				{ id: 'blank-pass', name: 'Blank Travel Pass', type: 'miscellanea', quantity: 5, weight: 0 }
			],
			// The plan: one real ticket, bought with everybody's money, and a copy of it for each of the others, see the events
			actions: [
				{
					id: FORGE,
					label: 'Forge copies of the ticket',
					result: 'lays the ticket under the lamp and goes to work with ink, seal and press: three more tickets for the coach to Waterdeep, better than the real one'
				}
			]
		},
		{ id: 'mouse-cage', center: { x: 965, y: 140 }, radius: 16, description: 'a cage of white mice, the survivors of the last batch', cover: 1 }
	],
	sections: [
		{ id: 'shop', name: 'the shop', view: 'display', areas: [{ x: 100, y: 100, width: 460, height: 460 }] },
		{
			id: 'laboratory',
			name: 'the laboratory',
			view: 'hide',
			door: 'laboratory-door',
			areas: [
				{ x: 600, y: 100, width: 400, height: 460 },
				{ x: 560, y: 400, width: 40, height: 80 }
			]
		}
	],
	backgrounds: [
		{ src: '/maps/darkhold/alchemist-shop.svg', area: { x: 90, y: 90, width: 480, height: 480 } },
		{ src: '/maps/darkhold/alchemist-laboratory.svg', area: { x: 560, y: 90, width: 450, height: 480 } }
	]
};

const shortsword: Item = { id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' };
const leatherArmor: Item = { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' };

// The guards sent for Rondel: they know his face, so they are hostile. One band: they are in this together
const SEARCHERS = 'shop-guards';

function searcher(id: string, name: string, description: string, x: number, y: number, extra: Partial<Character> = {}): Character {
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
		gold: 2,
		mood: 'hostile',
		attitude: 'aggressive',
		band: SEARCHERS,
		...extra
	};
}

// The three in the shop are the castle's heavy men, in mail: each takes more than one of Rondel's fires to put
// down, and together they hit harder than two people can stand for long
const longsword: Item = { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' };
const chainMail: Item = { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 20, armor: 'chainMail' };
const heavy: Partial<Character> = {
	level: 2,
	abilities: { str: 15, dex: 11, con: 14, int: 9, wis: 10, cha: 9 },
	hp: { current: 15, max: 15 },
	inventory: { equipped: { rightHand: longsword, body: chainMail }, carried: [] }
};

const guards: Character[] = [
	// In the shop: one behind the counter, going through the shelves on the south wall, and two on the customers' side
	searcher('shop-guard-1', 'Guard', 'a guard of the castle in mail emptying jars onto the floor, one by one, to see what is in them', 300, 480, heavy),
	searcher('shop-guard-3', 'Guard', 'a guard of the castle in mail sweeping remedies off the shelves with the flat of his sword', 180, 270, heavy),
	searcher('shop-guard-4', 'Guard', 'a guard of the castle in mail holding a tonic up to the light, his other hand on his sword', 480, 275, heavy),
	// In the laboratory: one at the bench, one at the books
	searcher('shop-guard-2', 'Guard', 'a guard of the castle sniffing at a retort, and regretting it', 790, 190),
	searcher(
		'shop-guard-sergeant',
		'Sergeant of the Guard',
		'a sergeant of the castle shaking out recipe books by the spine, a warrant with Rondel\'s name on it in his belt',
		720,
		250,
		{
			level: 2,
			abilities: { str: 13, dex: 11, con: 12, int: 11, wis: 12, cha: 12 },
			hp: { current: 12, max: 12 },
			gold: 4,
			inventory: {
				equipped: { rightHand: shortsword, body: leatherArmor },
				carried: [
					{ id: 'warrant', name: 'Warrant for Rondel lo Scuro', type: 'miscellanea', quantity: 1, weight: 0 }
				]
			}
		}
	)
];

export const alchemistShop: Area = {
	name: "Rondel's shop",
	map,
	npcs: guards,
	// Just inside the door, on the customers' side of the counter
	partyStart: [
		{ x: 330, y: 160 },
		{ x: 270, y: 160 },
		{ x: 390, y: 160 },
		{ x: 300, y: 225 },
		{ x: 360, y: 225 }
	]
};
