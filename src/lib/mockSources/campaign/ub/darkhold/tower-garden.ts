import { SCENE_END } from '$lib/campaign/types';
import type { Character, GameMap, Point } from '$lib/engine/types';
import type { Area } from '$lib/level/types';
import { pointOnCircle, roundRoomWalls } from '$lib/helpers/roundRoom';

// The garden of the alchemist's tower, at night: a high wall all round with the gate in the south, the tower in the
// middle with its door on the west side, out of sight of the gate, and an orc on guard at it, watching the way
// from the gate: walking straight at him crosses his view, going round the tower the other way comes up behind him. scripts/draw-mage-tower.mjs draws it: when something moves here, move it there

export const GARDEN_ID = 'darkhold-tower-garden';
export const TOWER_ID = 'darkhold-tower';

// The id of the papers on the alchemist's desk: Rondel will not leave the garden without them
export const DOCUMENTS = 'compromising-documents';

export const TOWER = { x: 1000, y: 700 };
export const TOWER_RADIUS = 320;
// The door of the tower is on its west side, from 170 to 190 degrees
const DOOR_GAP: [number, number] = [170, 190];

const GARDEN_WALL = 'the garden wall, twice the height of a man and topped with iron spikes';

const GATE = 'garden-gate';

const map: GameMap = {
	// The gate ends the scene, and Rondel did not come all this way for nothing
	events: [
		{
			id: 'no-leaving-without-the-documents',
			trigger: { type: 'leaving', door: GATE },
			when: [{ type: 'lacks', items: [DOCUMENTS], by: 'party' }],
			result: [{ type: 'refuse', by: 'rondel', text: 'will not leave without the documents' }]
		},
		// On their way out, with the tower burning behind them: the scene ends when they have said it
		{
			id: 'the-tower-on-fire',
			trigger: { type: 'leaving', door: GATE },
			result: [
				{
					type: 'dialogue',
					lines: [
						{ by: 'rondel', text: 'Wait a second, I forgot something.' },
						{ by: 'azeem', text: 'Apart from your second being 15 minutes: why did you set the tower on fire?' },
						{ by: 'rondel', text: "When you do something, it's important to do it properly." },
						{
							by: 'azeem',
							text: 'Ok, but our whole idea of disguising this as a robbery gone bad goes down the drain...\nGuards will be on us in no time.'
						},
						{
							by: 'rondel',
							text: "Don't worry, guards were on us anyway, for that thing I did to their office...\nNow let's get out of this city, before they see the stables."
						}
					]
				}
			],
			once: true
		}
	],
	width: 2000,
	height: 1600,
	walls: [
		{ from: { x: 100, y: 100 }, to: { x: 1900, y: 100 }, description: GARDEN_WALL },
		{ from: { x: 1900, y: 100 }, to: { x: 1900, y: 1500 }, description: GARDEN_WALL },
		{ from: { x: 100, y: 100 }, to: { x: 100, y: 1500 }, description: GARDEN_WALL },
		{ from: { x: 100, y: 1500 }, to: { x: 960, y: 1500 }, description: GARDEN_WALL },
		{ from: { x: 1040, y: 1500 }, to: { x: 1900, y: 1500 }, description: GARDEN_WALL },
		...roundRoomWalls(TOWER, TOWER_RADIUS, [DOOR_GAP], 'the wall of the tower, smooth black stone with no window low enough to reach')
	],
	doors: [
		{
			id: 'tower-door',
			from: pointOnCircle(TOWER, TOWER_RADIUS, DOOR_GAP[0]),
			to: pointOnCircle(TOWER, TOWER_RADIUS, DOOR_GAP[1]),
			description: 'the door of the tower, black oak banded with iron, its lock a heavy one',
			state: 'locked',
			lockDC: 20,
			breakDC: 24,
			leadsTo: TOWER_ID
		},
		{
			id: GATE,
			from: { x: 960, y: 1500 },
			to: { x: 1040, y: 1500 },
			description: 'the garden gate, out into the night',
			state: 'closed',
			leadsTo: SCENE_END
		}
	],
	objects: [
		...(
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
			] as const
		).map(([x, y, radius], i) => ({
			id: `yew-${i + 1}`,
			center: { x, y },
			radius,
			description: i % 2 ? 'a black yew, clipped into a tall cone' : 'an old yew, its branches low and thick',
			cover: 3 as const
		})),
		{
			id: 'fountain',
			center: { x: 460, y: 760 },
			radius: 50,
			description: 'a dry fountain: a cracked basin round the statue of a hooded figure holding a flask',
			cover: 2
		},
		{
			id: 'bench',
			center: { x: 1540, y: 760 },
			width: 90,
			height: 28,
			description: 'a stone bench, cold and wet with dew',
			cover: 1
		},
		{
			id: 'brazier',
			center: { x: 560, y: 640 },
			radius: 14,
			description: 'an iron brazier, its coals glowing: the guard keeps warm by it',
			cover: 1
		}
	],
	backgrounds: [{ src: '/maps/darkhold/tower-garden.svg', area: { x: 0, y: 0, width: 2000, height: 1600 } }]
};

// The guard, in front of the door of the tower: he holds his ground, and strikes whoever comes close
const orc: Character = {
	id: 'orc-guard',
	token: '/tokens/orc.svg',
	name: 'Orc Guard',
	description: 'a scarred orc in hide armour, a spiked club over his shoulder and a tusk broken short',
	type: 'PNG',
	size: 'medium',
	position: { x: 620, y: 700 },
	level: 2,
	gender: 'male',
	abilities: { str: 16, dex: 10, con: 14, int: 7, wis: 10, cha: 7 },
	hp: { current: 15, max: 15 },
	baseMovement: 9,
	inventory: {
		equipped: {
			rightHand: { id: 'spiked-club', name: 'Spiked Club', type: 'weapon', quantity: 1, weight: 4, damage: { count: 1, sides: 8 }, strike: 'smash' },
			body: { id: 'hide-armor', name: 'Hide Armor', type: 'armor', quantity: 1, weight: 12, armor: 'hide' }
		},
		carried: []
	},
	gold: 6,
	mood: 'hostile',
	attitude: 'defensive',
	// On guard in the night, looking south across the garden with a wide view, from the wall of the tower on his left
	// round to the west: whoever comes from the gate on this side of the tower crosses his view
	unaware: true,
	facing: 113,
	viewMeters: 20,
	viewAngle: 130,
	topics: [
		{ id: 'master', question: 'Who lives in the tower?', answer: 'Master. Master sleeps. Nobody goes in. Nobody.' },
		{ id: 'pay', question: 'How much does he pay you?', answer: 'Not enough. Never enough. But he makes the fire, and the fire is warm.' }
	]
};

// Where the party stands coming out of the tower: north of the door, clear of the guard and out of his view
const outOfTower: Point[] = [
	{ x: 655, y: 640 },
	{ x: 615, y: 600 },
	{ x: 660, y: 590 },
	{ x: 620, y: 550 }
];

export const garden: Area = {
	name: "The alchemist's garden",
	map,
	npcs: [orc],
	// Just inside the gate
	partyStart: [
		{ x: 975, y: 1465 },
		{ x: 1025, y: 1465 },
		{ x: 925, y: 1465 },
		{ x: 1075, y: 1465 }
	],
	arrivals: { [TOWER_ID]: outOfTower }
};
