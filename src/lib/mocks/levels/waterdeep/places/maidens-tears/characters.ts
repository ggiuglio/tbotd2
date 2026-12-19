import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'maidens-tears';

// Townsfolk unless told otherwise: no fighters
const person = (fields: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...fields,
	id: `${ID}-${fields.id}`
});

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
	// Behind the bar
	person({
		id: 'keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Ilsa Morrow',
		description: 'a soft-spoken woman in grey, her dark hair pinned up with a silver comb shaped like a tear',
		race: 'human',
		gender: 'female',
		position: { x: 134, y: 330 },
		gold: 80,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				forSale('maidens-tears-wine', "Glass of Maiden's Tears", 8, 1, 3),
				forSale('ale', 'Mug of Ale', 10, 1, 1),
				forSale('bread-and-cheese', 'Bread and Cheese', 6, 1, 1),
				forSale('candle', 'Candle', 10, 0.2, 1)
			]
		},
		topics: [
			{
				id: 'name',
				question: "Why is it called A Maiden's Tears?",
				answer:
					'An old story. A girl of this ward loved a sailor, and his ship never came back. She waited on the quay every evening until she turned to stone, and her tears still run. That is her, in the fountain. Or so my grandfather told the customers.'
			},
			{
				id: 'wine',
				question: 'What do you serve?',
				answer:
					"Our own wine, Maiden's Tears: pale, sweet, and a little salty, if you believe it. Ale for those who do not. And a song every night from the stage."
			},
			{
				id: 'mourner',
				question: 'Who is the lady in black?',
				answer: 'Widow Talmont. She comes every evening and sits in the snug. Be kind to her; she is waiting, the way they all wait here.'
			},
			{
				id: 'neighbours',
				question: 'What is nearby?',
				answer:
					"Lady Monster's Menagerie, two streets over, if you like things with teeth. The Cassalanter villa is round the corner: you will know it by the guards at the gate."
			}
		]
	}),

	// In front of the stage
	person({
		id: 'minstrel',
		name: 'Aldric Vane',
		description: 'a pale half-elf minstrel tuning a harp, his eyes red from too many sad songs',
		race: 'half-elf',
		class: 'bard',
		gender: 'male',
		position: { x: 450, y: 222 },
		abilities: { str: 8, dex: 12, con: 10, int: 11, wis: 10, cha: 15 },
		gold: 9,
		topics: [
			{
				id: 'ballad',
				question: 'Sing us the ballad of the maiden.',
				answer:
					'"She waited where the grey gulls cry, till stone grew where her heart had been..." There are forty verses. I will spare you thirty-nine.'
			},
			{
				id: 'patrons',
				question: 'Who comes here?',
				answer: 'The heartbroken, the widowed, poets, and young nobles who think sorrow is fashionable. They tip best when they cry.'
			}
		]
	}),

	// In the snug
	person({
		id: 'widow',
		name: 'Widow Talmont',
		description: 'an elderly woman in black lace, a locket clasped in her gloved hands',
		race: 'human',
		gender: 'female',
		position: { x: 890, y: 270 },
		abilities: { str: 7, dex: 9, con: 8, int: 12, wis: 14, cha: 11 },
		hp: { current: 3, max: 3 },
		baseMovement: 6,
		gold: 40,
		topics: [
			{
				id: 'waiting',
				question: 'Who are you waiting for?',
				answer:
					'My husband. He sailed for Mintarn eleven years ago. The letter on the table says he is not coming back. I have not opened it.'
			},
			{
				id: 'nobles',
				question: 'Do you know the families of the ward?',
				friendlyOnly: true,
				answer:
					'All of them, dear. Mind the Cassalanters. Their twins were sickly as babes, and then one day, quite well. Too well. And Lady Ammalia has not visited a temple since. One does notice these things.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 400, y: 505 },
	{ x: 445, y: 505 },
	{ x: 490, y: 505 },
	{ x: 535, y: 505 }
];
