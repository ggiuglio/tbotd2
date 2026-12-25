import type { Character, GameMap } from '$lib/engine/types';
import type { Area } from '$lib/level/types';
import { TICKETS, TOWN_ID } from './town';

// The coach office of Darkhold: one room, the door from the road in its west wall, and a counter right across it
// with the clerk behind, who sells the tickets the coachman asks for. scripts/draw-darkhold-town.mjs draws it:
// when something moves here, move it there

const WALL = 'the wall of the coach office, papered with old timetables and notices of who may not travel';

const map: GameMap = {
	width: 700,
	height: 520,
	walls: [
		{ from: { x: 100, y: 100 }, to: { x: 600, y: 100 }, description: WALL },
		{ from: { x: 600, y: 100 }, to: { x: 600, y: 420 }, description: WALL },
		{ from: { x: 600, y: 420 }, to: { x: 100, y: 420 }, description: WALL },
		{ from: { x: 100, y: 420 }, to: { x: 100, y: 300 }, description: WALL },
		{ from: { x: 100, y: 220 }, to: { x: 100, y: 100 }, description: WALL }
	],
	doors: [
		{
			id: 'coach-office-way-out',
			from: { x: 100, y: 220 },
			to: { x: 100, y: 300 },
			description: 'the door of the coach office, out to the road',
			state: 'closed',
			leadsTo: TOWN_ID
		}
	],
	objects: [
		{
			id: 'office-counter',
			center: { x: 400, y: 260 },
			width: 30,
			height: 320,
			description: 'the counter, wall to wall, with a brass grille and a slot just wide enough for coins to go in',
			cover: 3
		},
		{
			id: 'timetable',
			center: { x: 240, y: 112 },
			width: 150,
			height: 18,
			description: 'the timetable board: WATERDEEP, daily, when ready. Every other destination is painted over',
			cover: 0
		},
		{
			id: 'office-bench',
			center: { x: 220, y: 392 },
			width: 150,
			height: 28,
			description: 'a bench polished by people waiting to leave town',
			cover: 1
		},
		{
			id: 'scales',
			center: { x: 340, y: 150 },
			radius: 18,
			description: 'the luggage scales: by the look of the weights, everything weighs more here',
			cover: 1
		},
		{
			id: 'strongbox',
			center: { x: 560, y: 380 },
			width: 50,
			height: 40,
			description: 'the strongbox of the office, bolted to the floor behind the counter',
			cover: 1,
			openable: true,
			locked: true,
			contents: [{ id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 45, weight: 0.02 }]
		},
		{
			id: 'office-stove',
			center: { x: 555, y: 145 },
			radius: 22,
			description: 'an iron stove, the only warm thing in the building, on the clerk\'s side',
			cover: 2
		}
	],
	backgrounds: [{ src: '/maps/darkhold/coach-office.svg', area: { x: 90, y: 90, width: 520, height: 340 } }]
};

// He sells to whoever pays: asking names is the castle's job, not his
const clerk: Character = {
	id: 'coach-clerk',
	token: '/tokens/townsman.svg',
	name: 'Coach Clerk',
	description: 'the clerk of the coach office, ink on his nose, stamping things without reading them',
	type: 'PNG',
	size: 'medium',
	position: { x: 480, y: 260 },
	level: 1,
	gender: 'male',
	abilities: { str: 8, dex: 10, con: 9, int: 12, wis: 11, cha: 9 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: {
		equipped: {},
		carried: [
			{
				id: TICKETS,
				name: 'Coach Tickets to Waterdeep',
				type: 'miscellanea',
				quantity: 1,
				weight: 0,
				forSale: true,
				price: 20
			},
			{ id: 'strongbox-key', name: 'Strongbox Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['strongbox'] }
		]
	},
	gold: 8,
	mood: 'friendly',
	topics: [
		{
			id: 'tickets',
			question: 'Five for Waterdeep.',
			answer: 'Twenty gold the lot, inside seats, no refunds, no names. The coach is in the square. It does not wait, except when it does.'
		},
		{
			id: 'short',
			question: 'And if we are short of the fare?',
			answer: 'Then you are staying in Darkhold. The chandler across the square buys things, they tell me. So do worse people.'
		},
		{
			id: 'wanted',
			question: 'Has anybody been asking about travellers?',
			answer: 'The castle sends a man every morning to read my book. That is why I do not keep one.',
			friendlyOnly: true
		}
	]
};

export const coachOffice: Area = {
	name: 'The coach office',
	map,
	npcs: [clerk],
	// Just inside the door, with room between them to walk past each other
	partyStart: [
		{ x: 160, y: 260 },
		{ x: 160, y: 185 },
		{ x: 160, y: 335 },
		{ x: 235, y: 222 },
		{ x: 235, y: 298 }
	]
};
