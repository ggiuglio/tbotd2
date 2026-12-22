import type { Character, Point } from '$lib/engine/types';

// The keeper behind the bar, a hauler by the arm-wrestling barrel and the cook in the kitchen
export const npcs: Character[] = [
	{
		id: 'full-cup-keeper',
		name: 'Dagna Thorl',
		description: 'a broad dwarf woman with braided grey hair, a cudgel hanging behind the bar within easy reach',
		type: 'PNG',
		size: 'medium',
		position: { x: 450, y: 130 },
		level: 1,
		race: 'dwarf',
		gender: 'female',
		abilities: { str: 13, dex: 10, con: 13, int: 10, wis: 12, cha: 9 },
		hp: { current: 6, max: 6 },
		baseMovement: 7,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'club', name: 'Cudgel', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
				{ id: 'ale', name: 'Tankard of Dark Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Bowl of Stew and Bread', type: 'miscellanea', quantity: 6, weight: 2, forSale: true, price: 1 },
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 3, weight: 1, forSale: true, price: 1 }
			]
		},
		gold: 45,
		mood: 'neutral',
		topics: [
			{
				id: 'place',
				question: 'Lively place.',
				answer:
					'Haulers, carters, porters: folk who carry the city on their backs all day and want to shout at night. Fight outside, pay before you drink, and we get on.'
			},
			{
				id: 'work',
				question: 'Any work going?',
				answer:
					'Ask the haulers. Caravans come in through the South Gate every day and someone always needs a strong back, or a sword on the wagons going out.'
			},
			{
				id: 'ward',
				question: 'What else is there around here?',
				answer:
					'North, the Jade Dancer, if you like silk and wine. South by the Gate, the Spouting Fish and the Sword\'s Rest. Bellister\'s Hand west of here for gear.'
			}
		]
	},
	{
		id: 'full-cup-hauler',
		name: 'Brannoc the Ox',
		description: 'a huge, bald hauler with forearms like hams, grinning at anyone who looks at the barrel',
		type: 'PNG',
		size: 'medium',
		position: { x: 450, y: 555 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 15, dex: 9, con: 14, int: 8, wis: 9, cha: 10 },
		hp: { current: 7, max: 7 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 6,
		mood: 'friendly',
		topics: [
			{
				id: 'wrestle',
				question: 'Fancy a round at the barrel?',
				answer: 'Ha! Nobody has beaten me since the thaw. Sit, sit. Loser buys the next round.'
			},
			{
				id: 'guild',
				question: 'Who do you haul for?',
				answer:
					'Whoever pays. The Carters\' Guild takes its cut, and the warehouses down by the Gate pay by the load. Hard on the back, easy on the head.'
			},
			{
				id: 'rumour',
				question: 'Heard anything odd lately?',
				friendlyOnly: true,
				answer:
					'Crates going into a warehouse by the South Gate at night, no marks on them, and the men carrying them don\'t talk. Not my business. Might be yours.'
			}
		]
	},
	{
		id: 'full-cup-cook',
		name: 'Wenna Faulk',
		description: 'a red-faced cook with her sleeves rolled up, stirring a cauldron and swearing at it',
		type: 'PNG',
		size: 'medium',
		position: { x: 900, y: 385 },
		level: 1,
		race: 'human',
		gender: 'female',
		abilities: { str: 11, dex: 10, con: 11, int: 10, wis: 10, cha: 9 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [{ id: 'dagger', name: 'Kitchen Knife', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }]
		},
		gold: 2,
		mood: 'neutral',
		topics: [
			{ id: 'stew', question: 'What is in the stew?', answer: 'Beans. Onions. Whatever the butcher could not sell. Eat it hot and do not ask.' },
			{
				id: 'dagna',
				question: 'What is Dagna like?',
				answer: 'Fair, and harder than her anvil of a head. She threw an ogre out once. Well, a very big man. Out the door all the same.'
			}
		]
	}
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 280, y: 750 },
	{ x: 340, y: 750 },
	{ x: 400, y: 750 },
	{ x: 310, y: 700 },
	{ x: 370, y: 700 }
];
