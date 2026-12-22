import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'fiery-flagon';

// Townsfolk: no fighters among them
function npc(id: string, name: string, description: string, position: Point, topics: Topic[], more: Partial<Character> = {}): Character {
	return {
		id: `${ID}-${id}`,
		name,
		description,
		type: 'PNG',
		size: 'medium',
		position,
		level: 1,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 10,
		mood: 'neutral',
		topics,
		...more
	};
}

const forSale = (id: string, name: string, quantity: number, weight: number, price: number): Item => ({
	id,
	name,
	type: 'miscellanea',
	quantity,
	weight,
	forSale: true,
	price
});

export const npcs: Character[] = [
	npc(
		'keeper',
		'Captain Orlo Brenn',
		'a weathered old captain with a white beard and a blue coat, serving drinks behind the rail',
		{ x: 500, y: 128 },
		[
			{
				id: 'flagon',
				question: 'What is a fiery flagon?',
				answer: 'Rum, pepper and a spoon of something from Calimshan, set alight. Drink it while it burns, or you are buying the next round.'
			},
			{
				id: 'ship',
				question: 'Were you a sailor?',
				answer: 'Forty years on the Sea of Swords. The wheel on the wall is from my last ship; the Flagon is my last berth, and a dry one.'
			},
			{
				id: 'ward',
				question: 'Where else should we drink in the ward?',
				answer: 'The Golden Harp is next door, near enough, if you like music and paying for it. Gounar\'s, if you want to be seen. The Broken Lance, by the Field of Triumph, if you want a fight.'
			}
		],
		{
			token: '/tokens/innkeeper.svg',
			gender: 'male',
			race: 'human',
			gold: 90,
			abilities: { str: 11, dex: 9, con: 12, int: 10, wis: 12, cha: 11 },
			hp: { current: 6, max: 6 },
			inventory: {
				equipped: {},
				carried: [
					forSale('fiery-flagon', 'Fiery Flagon', 8, 1, 2),
					forSale('rum', 'Bottle of Moonshae Rum', 4, 2, 4),
					forSale('oysters', 'Dish of Oysters', 5, 1, 1),
					forSale('rope', 'Rope, 15 m', 2, 10, 2),
					forSale('lantern', 'Ship\'s Lantern', 2, 2, 6)
				]
			}
		}
	),
	npc(
		'server',
		'Nell Saltwind',
		'a quick-footed serving girl in a striped sailor\'s shirt, a tray of flaming mugs on one hand',
		{ x: 520, y: 260 },
		[
			{
				id: 'captain',
				question: 'Who is in the snug?',
				answer: 'Captain Dhuul, of the Sea Maiden. She rents the captain\'s table when she is in port and does not like to be disturbed. Knock first.'
			},
			{
				id: 'gossip',
				question: 'Heard anything interesting?',
				answer: 'A gem buyer at the Golden Harp has been losing heavily at cards. And somebody went into Blue Alley last tenday and came out with no eyebrows.'
			}
		],
		{ gender: 'female', race: 'human', abilities: { str: 9, dex: 13, con: 10, int: 10, wis: 11, cha: 12 }, mood: 'friendly' }
	),
	npc(
		'captain',
		'Captain Rhosanna Dhuul',
		'a tall sea captain with a scarred jaw, studying a chart with a pair of dividers',
		{ x: 1000, y: 320 },
		[
			{
				id: 'ship',
				question: 'What is your ship?',
				answer: 'The Sea Maiden, out of Waterdeep for Neverwinter and the Moonshaes. I am short of hands, if you are tired of dry land.'
			},
			{
				id: 'pirates',
				question: 'Any trouble at sea?',
				answer: 'Pirates off the Dragonspear coast, bold as you like. The Lords will do nothing until a noble\'s cargo goes down.'
			},
			{
				id: 'anchor',
				question: 'Is the anchor in the taproom yours?',
				friendlyOnly: true,
				answer: 'It was. It held my first ship on a lee shore all night and then let go at dawn. I sold it to Brenn for a drink, so I would never trust it again.'
			}
		],
		{ gender: 'female', race: 'human', class: 'captain', level: 2, gold: 45, abilities: { str: 12, dex: 12, con: 12, int: 11, wis: 12, cha: 12 }, hp: { current: 9, max: 9 } }
	)
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 380, y: 515 },
	{ x: 430, y: 515 },
	{ x: 480, y: 515 },
	{ x: 530, y: 515 },
	{ x: 580, y: 515 }
];
