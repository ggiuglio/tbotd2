import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'gounars-tavern';

// Townsfolk: no fighters among them but the doorman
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
		'gounar',
		'Gounar',
		'a dapper dwarf in a brocade coat, his beard braided with gold thread, greeting every guest by name',
		{ x: 560, y: 250 },
		[
			{
				id: 'place',
				question: 'What sort of place is this?',
				answer: 'The sort where a lord can be seen drinking with a lady who is not his wife, and everyone pretends not to notice. Discretion is the house wine.'
			},
			{
				id: 'dress',
				question: 'Are we welcome here?',
				answer: 'Anyone with coin is welcome at Gounar\'s. Though I would sit by the portraits, if I were you: nobody looks at the people under them.'
			},
			{
				id: 'salon',
				question: 'What is behind the private door?',
				friendlyOnly: true,
				answer: 'My salon, where the high stakes are played. Half the young lords in the ward owe me money; it is the safest place in the city, for me.'
			}
		],
		{ gender: 'male', race: 'dwarf', gold: 150, abilities: { str: 11, dex: 9, con: 13, int: 12, wis: 12, cha: 14 }, hp: { current: 7, max: 7 }, mood: 'friendly' }
	),
	npc(
		'barkeep',
		'Fennick Doral',
		'a thin barkeep in a white jacket, pouring wine as though it were liquid gold',
		{ x: 125, y: 370 },
		[
			{
				id: 'wine',
				question: 'What would you recommend?',
				answer: 'The Elverquisst, if your purse can bear it. If not, the Tethyrian red is honest, and nobody here will know the difference.'
			},
			{
				id: 'shops',
				question: 'Where can we buy fine things in the ward?',
				answer: 'Halazar\'s for gems, Tammerbund\'s for glass, Melvar\'s for books. And Aurora\'s counter, on the Street of the Singing Dolphin, will order you anything at all.'
			}
		],
		{
			token: '/tokens/innkeeper.svg',
			gender: 'male',
			race: 'human',
			gold: 60,
			inventory: {
				equipped: {},
				carried: [
					forSale('elverquisst', 'Glass of Elverquisst', 4, 0.5, 15),
					forSale('wine', 'Bottle of Tethyrian Red', 6, 2, 3),
					forSale('candied-figs', 'Dish of Candied Figs', 6, 0.5, 1),
					forSale('fine-meal', 'Fine Meal', 4, 1, 3)
				]
			}
		}
	),
	npc(
		'lady',
		'Lady Esvele Rosznar',
		'a noblewoman in a gown of sea-green silk, her eyes missing nothing over the edge of her fan',
		{ x: 560, y: 400 },
		[
			{
				id: 'gossip',
				question: 'Any news of the ward, my lady?',
				answer: 'The Cassalanters are building again, the Gundwynds are feuding again, and someone has been selling paste rubies as real ones. Halazar is furious.'
			},
			{
				id: 'temple',
				question: 'What do nobles do for fun here?',
				answer: 'Be seen at the Temple of Beauty in the morning, at the Field of Triumph in the afternoon, and here at night. It is exhausting.'
			},
			{
				id: 'secret',
				question: 'Who is selling false rubies?',
				friendlyOnly: true,
				answer: 'A charming gem buyer staying at the Golden Harp. He lost a fortune at Gounar\'s cards and has been paying in red glass ever since. Tammerbund\'s glass, I would wager.'
			}
		],
		{ gender: 'female', race: 'human', gold: 80, abilities: { str: 8, dex: 10, con: 9, int: 13, wis: 12, cha: 15 } }
	),
	npc(
		'doorman',
		'Brask',
		'a huge half-orc doorman in a livery coat that strains across his shoulders',
		{ x: 410, y: 595 },
		[
			{ id: 'rules', question: 'Any rules?', answer: 'No steel drawn, no shouting, no spitting. Break one and you leave by the window.' },
			{ id: 'who', question: 'Who comes here?', answer: 'Lords, ladies, their friends, their enemies. And people like you, now and then.' }
		],
		{
			gender: 'male',
			race: 'half-orc',
			class: 'warrior',
			level: 2,
			abilities: { str: 15, dex: 10, con: 14, int: 8, wis: 10, cha: 8 },
			hp: { current: 14, max: 14 },
			inventory: {
				equipped: { rightHand: { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' } },
				carried: []
			}
		}
	)
];

// Just inside the front doors
export const partyStart: Point[] = [
	{ x: 470, y: 595 },
	{ x: 520, y: 595 },
	{ x: 570, y: 595 },
	{ x: 620, y: 595 },
	{ x: 670, y: 595 }
];
