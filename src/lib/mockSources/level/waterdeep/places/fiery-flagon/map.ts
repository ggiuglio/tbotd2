import type { GameMap, Rect, Wall } from '$lib/engine/types';
import { streetOf } from '$lib/level/places';

// The Fiery Flagon, in the Sea Ward: an upscale tavern got up like the great cabin of a galleon. The taproom,
// with the bar along its north wall like a ship's rail, and the captain's snug east of it, behind its own wall
// 40 px away. The front door, south, leads back to the street

const wall = (x1: number, y1: number, x2: number, y2: number, description: string): Wall => ({
	from: { x: x1, y: y1 },
	to: { x: x2, y: y2 },
	description
});

// A straight wall with doorways in it: the gaps, as [from, to] along it, west to east or north to south
function run(x1: number, y1: number, x2: number, y2: number, gaps: [number, number][], description: string): Wall[] {
	const horizontal = y1 === y2;
	const cuts = [horizontal ? x1 : y1, ...gaps.flat(), horizontal ? x2 : y2];
	const walls: Wall[] = [];
	for (let i = 0; i < cuts.length; i += 2) {
		if (cuts[i + 1] <= cuts[i]) continue;
		walls.push(horizontal ? wall(cuts[i], y1, cuts[i + 1], y1, description) : wall(x1, cuts[i], x1, cuts[i + 1], description));
	}
	return walls;
}

// What the floor is made of, for the pencil sketch (scripts/waterdeep/places/draw-sea.mjs)
export type Floor = Rect & { kind: string };

const ID = 'fiery-flagon';

export const floors: Floor[] = [
	{ x: 100, y: 100, width: 800, height: 460, kind: 'deck' },
	{ x: 900, y: 200, width: 40, height: 60, kind: 'deck' },
	{ x: 940, y: 100, width: 220, height: 280, kind: 'boards' },
	{ x: 990, y: 180, width: 130, height: 110, kind: 'carpet' },
	{ x: 400, y: 470, width: 200, height: 80, kind: 'carpet' }
];

export const map: GameMap = {
	width: 1260,
	height: 660,
	walls: [
		// The taproom
		wall(100, 100, 900, 100, 'a curved wall of tarred ship\'s timbers, hung with nets, floats and a gilded figurehead'),
		wall(100, 100, 100, 560, 'a row of round portholes of thick green glass, the harbour lights beyond'),
		...run(100, 560, 900, 560, [[440, 520]], 'a wall of ship\'s planking, brass lamps swinging in gimbals'),
		...run(900, 100, 900, 560, [[200, 260]], 'a bulkhead of dark oak, a ship\'s bell hanging by the door'),
		// The passage to the snug
		wall(900, 200, 940, 200, 'a narrow companionway, a rope for a handrail'),
		wall(900, 260, 940, 260, 'a narrow companionway, a rope for a handrail'),
		// The captain's snug
		wall(940, 100, 1160, 100, 'a wall of charts under glass, the coasts from Luskan to Calimport'),
		wall(1160, 100, 1160, 380, 'a stern window of many small panes, the sea black beyond'),
		wall(940, 380, 1160, 380, 'a bulkhead hung with cutlasses, crossed and wired down'),
		...run(940, 100, 940, 380, [[200, 260]], 'a bulkhead of dark oak')
	],
	doors: [
		{
			id: `${ID}-exit`,
			from: { x: 440, y: 560 },
			to: { x: 520, y: 560 },
			description: 'the front door of the Fiery Flagon, a hatch cover with a flaming tankard painted on it',
			state: 'closed',
			leadsTo: streetOf(ID)
		},
		{
			id: `${ID}-snug-door`,
			from: { x: 940, y: 200 },
			to: { x: 940, y: 260 },
			description: 'a cabin door with a brass porthole, "Captain\'s Table" lettered over it, hooked open',
			state: 'open'
		}
	],
	backgrounds: [{ src: `/maps/waterdeep/places/${ID}.svg`, area: { x: 0, y: 0, width: 1260, height: 660 } }],
	objects: [
		{
			id: `${ID}-bar`,
			center: { x: 500, y: 180 },
			width: 300,
			height: 50,
			cover: 3,
			description: 'a bar built like a ship\'s rail, brass-capped, with blue flames dancing in a row of flagons along it',
			actions: [{ id: 'flagon', label: 'Order a fiery flagon', result: 'downs a flaming flagon in one go, eyes streaming, to a cheer from the room' }]
		},
		{
			id: `${ID}-wheel`,
			center: { x: 122, y: 300 },
			radius: 22,
			cover: 2,
			description: 'a great ship\'s wheel bolted to the wall, from the wreck of the Sea Wyvern',
			actions: [{ id: 'turn', label: 'Spin the wheel', result: 'spins the wheel; the regulars shout "hard a-port!" and bang their mugs' }]
		},
		{
			id: `${ID}-tank`,
			center: { x: 790, y: 125 },
			width: 110,
			height: 34,
			cover: 2,
			description: 'a glass tank of live lobsters and crabs, for those who choose their own supper'
		},
		{
			id: `${ID}-anchor`,
			center: { x: 820, y: 490 },
			radius: 26,
			cover: 2,
			description: 'a rusted anchor taller than a man, propped in the corner with a coil of cable',
			secret: { dc: 14, description: 'a name scratched on the fluke: "Dhuul\'s luck, never again"' }
		},
		{ id: `${ID}-cask-1`, center: { x: 130, y: 130 }, radius: 18, cover: 2, description: 'a cask of dark Moonshae rum' },
		{
			id: `${ID}-cask-2`,
			center: { x: 170, y: 125 },
			radius: 16,
			cover: 2,
			description: 'a small cask stencilled "Ship\'s Biscuit"',
			openable: true,
			contents: [{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 3, weight: 2 }]
		},
		{ id: `${ID}-table-1`, center: { x: 260, y: 300 }, radius: 30, cover: 1, description: 'a round table made from a capstan, worn smooth by elbows' },
		{ id: `${ID}-table-2`, center: { x: 430, y: 340 }, radius: 30, cover: 1, description: 'a round table set with pewter and a dish of oysters' },
		{ id: `${ID}-table-3`, center: { x: 600, y: 340 }, radius: 30, cover: 1, description: 'a round table, a game of knucklebones in progress' },
		{ id: `${ID}-table-4`, center: { x: 760, y: 320 }, radius: 30, cover: 1, description: 'a round table, a sextant used as a candle holder' },
		{ id: `${ID}-table-5`, center: { x: 250, y: 460 }, radius: 30, cover: 1, description: 'a round table under a hanging lantern' },
		// The snug
		{
			id: `${ID}-captains-table`,
			center: { x: 1055, y: 235 },
			width: 110,
			height: 70,
			cover: 2,
			description: 'a captain\'s table, a chart of the Sword Coast spread on it under a brass weight'
		},
		{
			id: `${ID}-sea-chest`,
			center: { x: 1120, y: 340 },
			radius: 18,
			cover: 2,
			description: 'an old sea chest with rope handles',
			openable: true,
			contents: [
				{ id: 'spyglass', name: 'Spyglass', type: 'miscellanea', quantity: 1, weight: 1 },
				{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 1, weight: 10 },
				{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 12, weight: 0.02 }
			]
		}
	]
};
