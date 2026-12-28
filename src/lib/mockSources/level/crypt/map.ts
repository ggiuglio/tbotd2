import type { GameMap, Item, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// Temporary hardcoded map, to be replaced by a real map source.
// The three levels of the adventure share one map, joined by stairs. Each is a section, revealed
// when the door leading into it is first opened:
// - the inn (north-west), the Drunken Calf in the Southern Ward of Waterdeep, its front door opening on its street
// - the crypt under the cellar (south-west), with the mad hermit and the locked chest
// - the goblin lair (south-east) behind a hard lock, and the ogre's den beyond it

const gold = (quantity: number): Item => ({
	id: 'gold-coin',
	name: 'Gold Coin',
	type: 'miscellanea',
	quantity,
	weight: 0.02
});

// A burial niche in the crypt's south wall, its slab firmly in place
const niche = (id: string, x: number) => ({
	id,
	center: { x, y: 1330 },
	radius: 18,
	cover: 0 as const,
	description: 'a burial niche sealed with a stone slab'
});

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

export const map: GameMap = {
	width: 2000,
	height: 1450,
	walls: [
		// The inn: common room, the front door west (out to its street in Waterdeep), the cellar door south
		wall(100, 100, 800, 100, 'a smoke-blackened wall hung with antlers and old lanterns'),
		wall(800, 100, 800, 600, 'a wall of rough planks, creaking in the wind'),
		wall(100, 100, 100, 250, 'a wide hearth, the fire burning low'),
		wall(100, 470, 100, 600, 'a shuttered window rattling in its frame'),
		wall(100, 600, 560, 600, 'a plank wall scratched with tally marks and initials'),
		wall(640, 600, 800, 600, 'a plank wall with a faded notice pinned to it'),

		// Stairs down from the cellar door to the crypt
		wall(560, 600, 560, 800, 'worn stone steps going down into the dark'),
		wall(640, 600, 640, 800, 'worn stone steps going down into the dark'),

		// The crypt: open to the stairs north, the iron door east
		wall(200, 800, 560, 800, 'a rough-hewn wall carved with the names of the dead'),
		wall(640, 800, 1000, 800, 'a rough-hewn wall carved with the names of the dead'),
		wall(200, 800, 200, 1350, 'a damp stone wall slick with moss'),
		wall(200, 1350, 1000, 1350, 'a row of burial niches in the south wall, each holding a shrouded body'),
		wall(1000, 800, 1000, 1040, 'a cold stone wall, scratched by something with claws'),
		wall(1000, 1120, 1000, 1350, 'a cold stone wall'),

		// Stairs down from the iron door to the lair
		wall(1000, 1040, 1150, 1040, 'steep steps, slick with something dark'),
		wall(1000, 1120, 1150, 1120, 'steep steps, slick with something dark'),

		// The goblin lair: open to the stairs west, the plank door east
		wall(1150, 700, 1600, 700, 'a cave wall daubed with crude goblin paintings'),
		wall(1150, 700, 1150, 1040, 'a cave wall black with soot'),
		wall(1150, 1120, 1150, 1350, 'a cave wall black with soot'),
		wall(1150, 1350, 1600, 1350, 'a cave wall hung with stolen pots and pans'),
		wall(1600, 700, 1600, 960, 'a wall of piled rocks'),
		wall(1600, 1080, 1600, 1350, 'a wall of piled rocks'),

		// The ogre's den, behind its own wall 40 pixels east of the lair's so nothing is reached across
		// (see docs/level-design.md), and the short passage through the rock from the plank door
		wall(1600, 960, 1640, 960, 'the rock of a short passage, worn smooth by a huge shoulder'),
		wall(1600, 1080, 1640, 1080, 'the rock of a short passage, worn smooth by a huge shoulder'),
		wall(1640, 700, 1640, 960, 'a wall of piled rocks'),
		wall(1640, 1080, 1640, 1350, 'a wall of piled rocks'),
		wall(1640, 700, 1940, 700, 'a low cave roof, the rock gouged by something huge'),
		wall(1940, 700, 1940, 1350, 'a cave wall streaked with old blood'),
		wall(1640, 1350, 1940, 1350, 'a cave wall stinking of rot')
	],
	doors: [
		// Out to the street of Waterdeep the Drunken Calf is on, see Door.leadsTo: both leaves, as wide as they are drawn
		{
			id: 'inn-front-door',
			from: { x: 100, y: 250 },
			to: { x: 100, y: 470 },
			description: "the inn's front door, barred against the rain",
			state: 'closed',
			leadsTo: streetOf('drunken-calf')
		},
		{
			id: 'cellar-door',
			from: { x: 560, y: 600 },
			to: { x: 640, y: 600 },
			description: 'the cellar door, scratched deep on this side',
			state: 'closed'
		},
		// Hard for anyone but the thief, with her tools
		{
			id: 'lair-door',
			from: { x: 1000, y: 1040 },
			to: { x: 1000, y: 1120 },
			description: 'a heavy iron door with a complicated lock',
			state: 'locked',
			lockDC: 18,
			breakDC: 23
		},
		// Wide enough for the ogre
		{
			id: 'den-door',
			from: { x: 1600, y: 960 },
			to: { x: 1600, y: 1080 },
			description: 'a crude door of lashed planks, gnawed at the edges',
			state: 'closed'
		}
	],
	// Each with the stairs leading down into it
	sections: [
		{ id: 'inn', name: 'the inn', view: 'display', areas: [{ x: 100, y: 100, width: 700, height: 500 }] },
		{
			id: 'crypt',
			name: 'the crypt',
			view: 'hide',
			door: 'cellar-door',
			areas: [
				{ x: 560, y: 600, width: 80, height: 200 },
				{ x: 200, y: 800, width: 800, height: 550 }
			]
		},
		{
			id: 'lair',
			name: 'the goblin lair',
			view: 'hide',
			door: 'lair-door',
			areas: [
				{ x: 1000, y: 1040, width: 150, height: 80 },
				{ x: 1150, y: 700, width: 450, height: 650 }
			]
		},
		{
			id: 'den',
			name: "the ogre's den",
			view: 'hide',
			door: 'den-door',
			areas: [
				{ x: 1600, y: 960, width: 40, height: 120 },
				{ x: 1640, y: 700, width: 300, height: 650 }
			]
		}
	],
	// One per section, drawn by the scripts/draw-*.mjs to match its walls and objects. A picture covers
	// the box around its section's areas, and is blank outside them
	backgrounds: [
		{ src: '/maps/inn.svg', area: { x: 100, y: 100, width: 700, height: 500 } },
		{ src: '/maps/crypt.svg', area: { x: 200, y: 600, width: 800, height: 750 } },
		{ src: '/maps/lair.svg', area: { x: 1000, y: 700, width: 600, height: 650 } },
		{ src: '/maps/den.svg', area: { x: 1600, y: 700, width: 340, height: 650 } }
	],
	objects: [
		// The inn
		{
			id: 'inn-bar',
			center: { x: 650, y: 230 },
			width: 240,
			height: 60,
			cover: 2,
			description: 'the bar counter, sticky with spilled ale'
		},
		{
			id: 'inn-table-1',
			center: { x: 330, y: 230 },
			radius: 35,
			cover: 1,
			description: 'a round table with three empty tankards',
			actions: [{ id: 'drink', label: 'Finish a tankard', result: 'drains the dregs: warm, flat, and very welcome' }]
		},
		{
			id: 'inn-table-2',
			center: { x: 380, y: 460 },
			radius: 35,
			cover: 1,
			description: 'a long table carved with dice games',
			secret: { dc: 13, description: 'a pouch wedged under the tabletop', items: [gold(6)] }
		},
		{
			id: 'inn-hearthstone',
			center: { x: 125, y: 170 },
			radius: 15,
			cover: 0,
			description: 'a cracked hearthstone, warm from the fire',
			secret: {
				dc: 15,
				description: 'the stone lifts: someone hid their savings beneath it',
				items: [gold(10), { id: 'silver-ring', name: 'Silver Ring', type: 'ring', quantity: 1, weight: 0, price: 20 }]
			}
		},
		{
			id: 'inn-crate',
			center: { x: 740, y: 550 },
			radius: 25,
			cover: 2,
			description: 'a crate of supplies by the cellar door',
			openable: true,
			contents: [
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 2, weight: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 2, weight: 2 }
			]
		},
		{
			id: 'inn-notice',
			center: { x: 700, y: 585 },
			radius: 10,
			cover: 0,
			description: 'a notice pinned to the wall',
			actions: [
				{
					id: 'read',
					label: 'Read the notice',
					result: 'reads: "CELLAR CLOSED. Do NOT open, whatever you hear. — The Management"'
				}
			]
		},

		// The crypt
		{
			id: 'crypt-sarcophagus',
			center: { x: 400, y: 950 },
			radius: 45,
			cover: 3,
			description: 'a stone sarcophagus with a knight carved on the lid',
			secret: {
				dc: 15,
				description: "a ring slipped into a crack by the knight's carved hand",
				items: [{ id: 'ring-of-warding', name: 'Ring of Warding', type: 'ring', quantity: 1, weight: 0, armorClassBonus: 1 }]
			},
			actions: [
				{
					id: 'read',
					label: 'Read the inscription',
					result: 'reads: "Sir Aldous of the Dawn. His blade waits for a worthy hand."'
				}
			]
		},
		// The chest whose key the hermit knows about
		{
			id: 'crypt-chest',
			center: { x: 900, y: 880 },
			radius: 22,
			cover: 2,
			description: 'an iron-bound chest marked with a sunburst, its lock green with age',
			openable: true,
			locked: true,
			contents: [
				{
					id: 'dawnbringer',
					name: 'Dawnbringer',
					type: 'weapon',
					kind: 'Longsword',
					quantity: 1,
					weight: 3,
					attackBonus: 2,
					damage: { count: 2, sides: 6 },
					damageBonus: 2,
					strike: 'slash',
					price: 500
				}
			]
		},
		// Five burial niches along the south wall: the key sleeps in the third from the west
		niche('crypt-niche-1', 290),
		niche('crypt-niche-2', 380),
		{
			id: 'crypt-niche-3',
			center: { x: 470, y: 1330 },
			radius: 18,
			cover: 0,
			description: 'a burial niche whose stone slab sits crooked, unlike the others',
			secret: {
				dc: 10,
				description: 'a key tucked under the slab, beside the bones',
				items: [{ id: 'sunburst-key', name: 'Sunburst Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['crypt-chest'] }]
			}
		},
		niche('crypt-niche-4', 560),
		niche('crypt-niche-5', 650),
		{
			id: 'crypt-bones',
			center: { x: 290, y: 1220 },
			radius: 22,
			cover: 0,
			description: 'a heap of bones and rotten grave goods',
			openable: true,
			contents: [
				gold(7),
				{ id: 'rusty-dagger', name: 'Rusty Dagger', type: 'weapon', quantity: 1, weight: 1, attackBonus: -1, damage: { count: 1, sides: 4 }, strike: 'slash' }
			]
		},
		{
			id: 'hermit-bedroll',
			center: { x: 870, y: 1170 },
			radius: 25,
			cover: 0,
			description: 'a filthy bedroll surrounded by neatly arranged skulls',
			openable: true,
			contents: [{ id: 'candle', name: 'Candle Stub', type: 'miscellanea', quantity: 3, weight: 0.1 }]
		},
		{ id: 'crypt-column-1', center: { x: 600, y: 1150 }, radius: 28, cover: 4, description: 'a squat column carved with skulls' },
		{ id: 'crypt-column-2', center: { x: 750, y: 900 }, radius: 28, cover: 4, description: 'a squat column carved with skulls' },

		// The goblin lair
		{ id: 'lair-crate-1', center: { x: 1420, y: 940 }, radius: 28, cover: 3, description: 'a stack of stolen crates' },
		{ id: 'lair-crate-2', center: { x: 1420, y: 1200 }, radius: 28, cover: 3, description: 'a barrel of stolen ale on its side' },
		{
			id: 'lair-hoard',
			center: { x: 1210, y: 760 },
			radius: 25,
			cover: 1,
			description: 'a sack bulging with goblin loot',
			openable: true,
			contents: [
				gold(18),
				{ id: 'ham', name: "The Innkeeper's Ham", type: 'miscellanea', quantity: 1, weight: 8 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5 }
			]
		},
		{
			id: 'lair-fire',
			center: { x: 1300, y: 1075 },
			radius: 22,
			cover: 0,
			description: 'a smoky fire pit with a rat roasting on a spit',
			actions: [{ id: 'taste', label: 'Taste the rat', result: 'regrets it immediately' }]
		},

		// The ogre's den
		{
			id: 'den-bones',
			center: { x: 1860, y: 780 },
			radius: 35,
			cover: 2,
			description: 'a pile of gnawed bones, some of them goblin',
			openable: true,
			contents: [
				gold(40),
				{ id: 'amulet-of-health', name: 'Amulet of Health', type: 'amulet', quantity: 1, weight: 0, armorClassBonus: 1 }
			],
			secret: {
				dc: 14,
				description: 'a gem stuck in a cracked skull',
				items: [{ id: 'ruby', name: 'Ruby', type: 'miscellanea', quantity: 1, weight: 0, price: 100 }]
			}
		}
	]
};
