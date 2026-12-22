import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'melvars-chapbooks';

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
		'melvar',
		'Melvar Quillon',
		'a stooped, cheerful bookseller with spectacles on his forehead and another pair on his nose',
		{ x: 595, y: 300 },
		[
			{
				id: 'shop',
				question: 'What do you sell?',
				answer: 'Chapbooks for a copper, folios for a fortune, maps for everything between. The rare books are in the back; I keep the key on me, for my sins.'
			},
			{
				id: 'blue-alley',
				question: 'Do you have anything on Blue Alley?',
				answer: 'Three books, all contradicting each other. The one thing they agree on: the alley was made by a wizard as a joke, and the joke is on whoever walks in.'
			},
			{
				id: 'house',
				question: 'Where can we learn about magic?',
				answer: 'The House of Wonder, up the street: the temple of Mystra. They lend books to the worthy and charge the rest. I sell the rest.'
			}
		],
		{
			gender: 'male',
			race: 'human',
			gold: 70,
			abilities: { str: 8, dex: 9, con: 9, int: 15, wis: 13, cha: 11 },
			mood: 'friendly',
			inventory: {
				equipped: {},
				carried: [
					{ id: 'melvars-key', name: 'Melvar\'s Key', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['melvars-chapbooks-rare-case'] },
					forSale('chapbook', 'Chapbook of Ballads', 6, 0.2, 1),
					forSale('map-of-waterdeep', 'Map of Waterdeep', 2, 0.2, 10),
					forSale('journal', 'Blank Journal', 4, 1, 5),
					forSale('ink-and-quill', 'Ink and Quill', 5, 0.2, 2),
					forSale('scroll-case', 'Scroll Case', 3, 1, 1),
					forSale('book-of-heraldry', 'Book of the Noble Houses', 1, 3, 25)
				]
			}
		}
	),
	npc(
		'aspirant',
		'Ysolde Tharn',
		'a young aspirant of Mystra in a blue robe, reading three books at once',
		{ x: 400, y: 380 },
		[
			{
				id: 'mystra',
				question: 'You serve Mystra?',
				answer: 'I hope to. Aspirants study at the House of Wonder for seven years before the priests let us near the Weave. Until then, I read.'
			},
			{
				id: 'wonder',
				question: 'What is the House of Wonder like?',
				answer: 'Doors that are not always where you left them, and a font of light that shows you what you need, not what you want. Visitors are welcome in the nave.'
			}
		],
		{ gender: 'female', race: 'elf', class: 'aspirant', abilities: { str: 8, dex: 12, con: 9, int: 14, wis: 12, cha: 10 } }
	)
];

// Just inside the shop door
export const partyStart: Point[] = [
	{ x: 250, y: 475 },
	{ x: 300, y: 475 },
	{ x: 350, y: 475 },
	{ x: 400, y: 475 },
	{ x: 450, y: 475 }
];
