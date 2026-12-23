import { SCENE_END } from '$lib/campaign/types';
import type { Character, GameMap, Point } from '$lib/engine/types';
import type { Area } from '$lib/level/types';
import { pointOnCircle, roundRoomWalls } from '$lib/helpers/roundRoom';

// The garden of the alchemist's tower, at night: a high wall all round with the gate in the south, the tower in the
// middle, and an orc on guard at its door. scripts/draw-mage-tower.mjs draws it: when something moves here, move it there

export const GARDEN_ID = 'darkhold-tower-garden';
export const TOWER_ID = 'darkhold-tower';

// The id of the papers on the alchemist's desk: Rondel will not leave the garden without them
export const DOCUMENTS = 'compromising-documents';

export const TOWER = { x: 1000, y: 700 };
export const TOWER_RADIUS = 320;
// The door of the tower faces the gate, from 80 to 100 degrees
const DOOR_GAP: [number, number] = [80, 100];

const GARDEN_WALL = 'the garden wall, twice the height of a man and topped with iron spikes';

const map: GameMap = {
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
			id: 'garden-gate',
			from: { x: 960, y: 1500 },
			to: { x: 1040, y: 1500 },
			description: 'the garden gate, out into the night',
			state: 'closed',
			leadsTo: SCENE_END,
			requires: { item: DOCUMENTS, by: 'rondel', refusal: 'will not leave without the documents' }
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
			center: { x: 1110, y: 1090 },
			radius: 14,
			description: 'an iron brazier, its coals glowing: the guard keeps warm by it',
			cover: 1
		}
	],
	backgrounds: [{ src: '/maps/darkhold/tower-garden.svg', area: { x: 0, y: 0, width: 2000, height: 1600 } }]
};

// The guard, between the gate and the door of the tower: he holds his ground, and strikes whoever comes close
const orc: Character = {
	id: 'orc-guard',
	token: '/tokens/orc.svg',
	name: 'Orc Guard',
	description: 'a scarred orc in hide armour, a spiked club over his shoulder and a tusk broken short',
	type: 'PNG',
	size: 'medium',
	position: { x: 1000, y: 1075 },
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
	// On guard in the night, looking down the path to the gate: the party can try to sneak past him
	unaware: true,
	facing: 90,
	topics: [
		{ id: 'master', question: 'Who lives in the tower?', answer: 'Master. Master sleeps. Nobody goes in. Nobody.' },
		{ id: 'pay', question: 'How much does he pay you?', answer: 'Not enough. Never enough. But he makes the fire, and the fire is warm.' }
	]
};

// Where the party stands coming out of the tower: either side of the door, clear of the guard
const outOfTower: Point[] = [
	{ x: 925, y: 1050 },
	{ x: 1075, y: 1050 },
	{ x: 880, y: 1090 },
	{ x: 1150, y: 1020 }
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
