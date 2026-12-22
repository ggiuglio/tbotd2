import type { Character, Item, Point } from '$lib/engine/types';

// The clerk at the counter, the factor in the counting room and the guard of the hall

const npc = (c: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...c
});

const shortsword: Item = { id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' };

export const npcs: Character[] = [
	npc({
		id: 'shippers-hall-clerk',
		name: 'Mirabel Thrune',
		gender: 'female',
		race: 'human',
		description: 'a brisk young clerk with an ink-stained cuff, stamping manifests without looking up',
		position: { x: 450, y: 180 },
		abilities: { str: 9, dex: 11, con: 10, int: 13, wis: 11, cha: 11 },
		gold: 8,
		topics: [
			{
				id: 'hall',
				question: 'What is this place?',
				answer:
					'Shippers\' Hall. Every cargo through the Great Harbor gets its papers here: manifests, bonds, duties. Do you have a cargo? No? Then please step aside.'
			},
			{
				id: 'heron',
				question: 'What is the Night Heron?',
				answer: 'A ship registered as empty, both ways. Master Coldwater signs her papers himself. Not my business, and not yours.'
			},
			{
				id: 'ward',
				question: 'Where can we eat around here?',
				answer:
					'Muleskull Tavern is next door, if you can stand the sweepers. Down the hill the Blushing Mermaid. If you want quality, you are in the wrong ward.'
			}
		]
	}),
	npc({
		id: 'shippers-hall-factor',
		name: 'Dorran Coldwater',
		gender: 'male',
		race: 'human',
		description: 'a plump, smiling factor in a velvet doublet, his rings clicking on the beads of an abacus',
		position: { x: 1020, y: 330 },
		abilities: { str: 9, dex: 10, con: 10, int: 14, wis: 12, cha: 14 },
		hp: { current: 5, max: 5 },
		gold: 150,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'shippers-hall-strongbox-key', name: 'Guild Seal Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['shippers-hall-strongbox'] },
				{ id: 'harbour-pass', name: 'Harbour Pass', type: 'miscellanea', quantity: 3, weight: 0, forSale: true, price: 10 },
				{ id: 'map-sword-coast', name: 'Chart of the Sword Coast', type: 'miscellanea', quantity: 1, weight: 0.5, forSale: true, price: 15 }
			]
		},
		topics: [
			{
				id: 'who',
				question: 'Who are you?',
				answer: 'Dorran Coldwater, factor for the guild. I arrange cargoes, passages, papers. For a fee, I arrange almost anything.'
			},
			{
				id: 'passage',
				question: 'Can we buy passage on a ship?',
				answer: 'A harbour pass gets you on any guild ship and past the harbour watch. Ten gold. Cheap, for a door that opens the whole sea.'
			},
			{
				id: 'jarvo',
				question: 'What happened to the man killed here last month?',
				answer: 'A sad business. A thief, Jarvo, knifed a captain in the street outside. They hanged him. Justice was done. Shall we talk about cargo?'
			}
		]
	}),
	npc({
		id: 'shippers-hall-guard',
		name: 'Sergeant Hobb',
		gender: 'male',
		race: 'human',
		class: 'warrior',
		description: 'a bored guard in a guild tabard and a dented breastplate, leaning on the wall',
		position: { x: 700, y: 820 },
		level: 2,
		abilities: { str: 14, dex: 11, con: 13, int: 9, wis: 10, cha: 9 },
		hp: { current: 12, max: 12 },
		gold: 4,
		inventory: {
			equipped: {
				rightHand: shortsword,
				body: { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
			},
			carried: []
		},
		topics: [
			{ id: 'job', question: 'What do you guard?', answer: 'The store. The counting room. Mostly the door. Nobody ever tries anything.' },
			{
				id: 'nights',
				question: 'Seen anything at night?',
				friendlyOnly: true,
				answer: 'Master Coldwater sends me home early when the Night Heron is in. Then carts come. I hear them from the Muleskull, where I drink. I say nothing.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 410, y: 860 },
	{ x: 470, y: 860 },
	{ x: 410, y: 810 },
	{ x: 470, y: 810 },
	{ x: 530, y: 860 }
];
