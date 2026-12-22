import type { Character, Point } from '$lib/engine/types';

// The keeper behind the bar, the cook in the kitchen and an old caravan guard resting in the west guest room
export const npcs: Character[] = [
	{
		id: 'swords-rest-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Garrow Hune',
		description: 'a grizzled, one-eyed man with a soldier\'s back, wiping the bar with slow care',
		type: 'PNG',
		size: 'medium',
		position: { x: 760, y: 800 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 12, dex: 10, con: 12, int: 10, wis: 12, cha: 10 },
		hp: { current: 6, max: 6 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
				{ id: 'silver-key', name: 'Strongbox Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['swords-rest-strongbox'] },
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 8, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 6, weight: 2, forSale: true, price: 2 },
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 1 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5, forSale: true, price: 25 }
			]
		},
		gold: 70,
		mood: 'neutral',
		topics: [
			{
				id: 'name',
				question: 'Why the Sword\'s Rest?',
				answer:
					'Twenty years guarding caravans to Amn and back. That is my sword by the fire. It rests, I pour. Guards drink half price, so long as they leave their quarrels on the road.'
			},
			{
				id: 'rooms',
				question: 'Any rooms free?',
				answer: 'Room one has old Kessen, room two is let to a quiet fellow who keeps odd hours. Come back in a tenday and I may have a bed.'
			},
			{
				id: 'guest',
				question: 'Who is the quiet fellow in room two?',
				friendlyOnly: true,
				answer:
					'Calls himself Voss. Paid a month ahead in Amnian gold, goes out after dark and comes back before dawn. I do not ask. But I lock my strongbox now.'
			},
			{
				id: 'ward',
				question: 'What is nearby?',
				answer:
					'The Spouting Fish next door for a drink with a view of a fish. North, the Full Cup and the Jade Dancer. West, Bellister\'s Hand for gear.'
			}
		]
	},
	{
		id: 'swords-rest-cook',
		name: 'Pell Ashby',
		description: 'a skinny young cook, flour to the elbows',
		type: 'PNG',
		size: 'medium',
		position: { x: 1000, y: 900 },
		level: 1,
		race: 'halfling',
		gender: 'male',
		abilities: { str: 8, dex: 13, con: 10, int: 10, wis: 10, cha: 11 },
		hp: { current: 3, max: 3 },
		baseMovement: 7,
		inventory: { equipped: {}, carried: [] },
		gold: 1,
		mood: 'friendly',
		topics: [
			{ id: 'food', question: 'Anything good to eat?', answer: 'Mutton tonight, and bread I made this morning. Garrow says I burn it. Garrow is wrong.' },
			{
				id: 'night',
				question: 'Heard anything at night?',
				answer: 'Footsteps on the stairs before dawn, light as a cat\'s. The fellow in room two. Gives me the shivers.'
			}
		]
	},
	{
		id: 'swords-rest-old-guard',
		name: 'Kessen Marl',
		description: 'an old caravan guard with a white beard and a limp, mending a boot on his bed',
		type: 'PNG',
		size: 'medium',
		position: { x: 300, y: 320 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 11, dex: 9, con: 11, int: 10, wis: 13, cha: 10 },
		hp: { current: 5, max: 5 },
		baseMovement: 7,
		inventory: {
			equipped: {},
			carried: [{ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }]
		},
		gold: 8,
		mood: 'friendly',
		topics: [
			{
				id: 'road',
				question: 'What is the road south like?',
				answer:
					'Long. The Trade Way runs south from the Gate to Daggerford and on to Amn. Bandits in the Wood of Sharp Teeth, trolls on the Fields of the Dead. Good pay, though.'
			},
			{
				id: 'leg',
				question: 'What happened to your leg?',
				answer: 'Orc arrow, past Boareskyr Bridge. Garrow carried me two miles to the wagons. So I sleep here, and he does not charge me.'
			}
		]
	}
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 390, y: 950 },
	{ x: 450, y: 950 },
	{ x: 510, y: 950 },
	{ x: 420, y: 895 },
	{ x: 480, y: 895 }
];
