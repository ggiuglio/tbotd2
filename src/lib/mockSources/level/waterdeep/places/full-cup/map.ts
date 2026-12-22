import type { GameMap, Item, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Full Cup, a rowdy haulers' tavern in the Southern Ward: the taproom with its long tables and the bar along
// the north wall, the front door south (back to the street), and behind their own wall east the kitchen (north)
// and the storeroom (south)

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

const gold = (quantity: number): Item => ({ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity, weight: 0.02 });

// What the floor of each room is, for its sketch (scripts/waterdeep/places/draw-southern.mjs)
export type Floor = Rect & { floor: 'boards' | 'flagstones' | 'marble' | 'tiles' };
export const floors: Floor[] = [
	{ x: 100, y: 100, width: 700, height: 700, floor: 'boards' },
	{ x: 840, y: 100, width: 260, height: 340, floor: 'flagstones' },
	{ x: 840, y: 480, width: 260, height: 320, floor: 'flagstones' },
	{ x: 800, y: 200, width: 40, height: 70, floor: 'boards' },
	{ x: 800, y: 600, width: 40, height: 70, floor: 'boards' }
];
export const outside = 'cobbles';

const longTable = (id: string, x: number, y: number, description: string) => ({
	id: `full-cup-table-${id}`,
	center: { x, y },
	width: 220,
	height: 70,
	cover: 2 as const,
	description
});

const barrel = (id: string, x: number, y: number, description: string) => ({
	id: `full-cup-${id}`,
	center: { x, y },
	radius: 17,
	cover: 2 as const,
	description
});

export const map: GameMap = {
	width: 1200,
	height: 900,
	walls: [
		// The taproom
		wall(100, 100, 800, 100, 'a smoke-black wall nailed with broken cart wheels and harness'),
		wall(100, 100, 100, 800, 'a wall of rough planks, carved with haulers\' marks'),
		wall(100, 800, 300, 800, 'the street front, its shutters propped open'),
		wall(380, 800, 800, 800, 'the street front, a window patched with oiled paper'),
		wall(800, 100, 800, 200, 'a plank wall'),
		wall(800, 270, 800, 600, 'a plank wall with a slate of who owes what, chalked over and over'),
		wall(800, 670, 800, 800, 'a plank wall'),

		wall(800, 200, 840, 200, 'the jamb of a doorway, greasy from hands'),
		wall(800, 270, 840, 270, 'the jamb of a doorway, greasy from hands'),
		wall(800, 600, 840, 600, 'the jamb of a doorway'),
		wall(800, 670, 840, 670, 'the jamb of a doorway'),

		// The kitchen
		wall(840, 100, 1100, 100, 'a wall black with soot, pans hanging on it'),
		wall(1100, 100, 1100, 440, 'a whitewashed wall gone grey'),
		wall(840, 440, 1100, 440, 'a whitewashed wall gone grey'),
		wall(840, 100, 840, 200, 'a whitewashed wall gone grey'),
		wall(840, 270, 840, 440, 'a whitewashed wall gone grey'),

		// The storeroom
		wall(840, 480, 1100, 480, 'a damp stone wall'),
		wall(1100, 480, 1100, 800, 'a damp stone wall, a sack-hoist hook above'),
		wall(840, 800, 1100, 800, 'a damp stone wall'),
		wall(840, 480, 840, 600, 'a damp stone wall'),
		wall(840, 670, 840, 800, 'a damp stone wall')
	],
	doors: [
		{
			id: 'full-cup-exit',
			from: { x: 300, y: 800 },
			to: { x: 380, y: 800 },
			description: 'the front door of the Full Cup, kicked and scarred, out to the street',
			state: 'closed',
			leadsTo: streetOf('full-cup')
		},
		{
			id: 'full-cup-kitchen-door',
			from: { x: 840, y: 200 },
			to: { x: 840, y: 270 },
			description: 'a swinging door to the kitchen, propped open with a stool',
			state: 'open'
		},
		{
			id: 'full-cup-store-door',
			from: { x: 840, y: 600 },
			to: { x: 840, y: 670 },
			description: 'a heavy door to the storeroom',
			state: 'open'
		}
	],
	backgrounds: [{ src: '/maps/waterdeep/places/full-cup.svg', area: { x: 0, y: 0, width: 1200, height: 900 } }],
	objects: [
		// The taproom
		{
			id: 'full-cup-bar',
			center: { x: 450, y: 180 },
			width: 300,
			height: 40,
			cover: 3,
			description: 'a bar made of an old wagon bed, its top sticky with ale',
			actions: [
				{ id: 'drink', label: 'Down a tankard', result: 'downs a tankard of dark, bitter ale to cheers from the next table' }
			]
		},
		barrel('keg-1', 130, 130, 'a keg of dark ale on a trestle'),
		barrel('keg-2', 130, 172, 'a keg of dark ale on a trestle'),
		{
			id: 'full-cup-hearth',
			center: { x: 118, y: 450 },
			width: 36,
			height: 120,
			cover: 2,
			description: 'a wide hearth, a pot of stew hanging over the fire'
		},
		longTable('1', 300, 400, 'a long trestle table between two benches, carved with initials'),
		longTable('2', 600, 400, 'a long trestle table between two benches, a game of knucklebones on it'),
		{
			...longTable('3', 300, 620, 'a long trestle table between two benches, one leg propped on a brick'),
			secret: { dc: 13, description: 'a purse dropped under the bench, a hauler\'s week of wages', items: [gold(7)] }
		},
		longTable('4', 600, 620, 'a long trestle table between two benches, slick with spilled beer'),
		{
			id: 'full-cup-wrestling-barrel',
			center: { x: 450, y: 510 },
			radius: 18,
			cover: 2,
			description: 'an upended barrel, its top worn smooth by elbows: the arm-wrestling barrel',
			actions: [
				{
					id: 'wrestle',
					label: 'Arm-wrestle a hauler',
					result: 'locks hands with a hauler over the barrel: a long, red-faced struggle, and the room roars'
				}
			]
		},

		// The kitchen
		{
			id: 'full-cup-oven',
			center: { x: 970, y: 118 },
			width: 140,
			height: 36,
			cover: 3,
			description: 'a brick oven and a fire, a cauldron of beans bubbling'
		},
		{
			id: 'full-cup-worktable',
			center: { x: 970, y: 300 },
			width: 140,
			height: 60,
			cover: 2,
			description: 'a scarred worktable, onions and a cleaver on it'
		},
		barrel('sacks', 1070, 410, 'a heap of flour sacks'),

		// The storeroom
		barrel('cask-1', 985, 512, 'a cask of ale, chalked "Dagna\'s best"'),
		barrel('cask-2', 1030, 512, 'a cask of ale'),
		barrel('cask-3', 1070, 552, 'a cask of cheap wine'),
		{ id: 'full-cup-crate-1', center: { x: 1062, y: 762 }, width: 36, height: 36, cover: 2, description: 'a crate of tankards' },
		{ id: 'full-cup-crate-2', center: { x: 1018, y: 762 }, width: 36, height: 36, cover: 2, description: 'a crate of turnips' },
		{
			id: 'full-cup-chest',
			center: { x: 900, y: 770 },
			width: 60,
			height: 36,
			cover: 2,
			description: 'an old iron-bound chest, the lid dented',
			openable: true,
			contents: [
				{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 1, weight: 10 },
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 3, weight: 1 },
				gold(4)
			]
		}
	]
};
