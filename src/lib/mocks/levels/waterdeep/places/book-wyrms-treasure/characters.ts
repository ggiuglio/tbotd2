import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'book-wyrms-treasure';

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
	// Behind the counter
	person({
		id: 'keeper',
		name: 'Ibbin Quellstock',
		description: 'an elderly gnome with spectacles on his nose, another pair on his forehead and ink on every finger',
		race: 'gnome',
		gender: 'male',
		position: { x: 560, y: 360 },
		abilities: { str: 7, dex: 11, con: 9, int: 15, wis: 12, cha: 10 },
		hp: { current: 3, max: 3 },
		baseMovement: 7,
		gold: 60,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				{
					id: 'rare-books-key',
					name: 'Iron Key',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1,
					unlocks: ['book-wyrms-treasure-chest']
				},
				forSale('city-map', 'Map of Waterdeep', 2, 0.1, 5),
				forSale('lore-book', 'Lore of the Sword Coast', 1, 3, 10),
				forSale('ink-and-quill', 'Ink and Quill', 3, 0.2, 1),
				forSale('journal', 'Blank Journal', 3, 1, 2),
				forSale('scroll-case', 'Scroll Case', 2, 1, 1),
				forSale('chapbook', 'Chapbook of Ballads', 4, 0.5, 1)
			]
		},
		topics: [
			{
				id: 'name',
				question: "Why Book Wyrm's Treasure?",
				answer:
					'Because a dragon hoards gold, and I hoard books, and I am about as willing to part with them. The wyrmling on the shelf is brass, and stuffed, and was a gift. Do not ask from whom.'
			},
			{
				id: 'rare',
				question: 'What is in the back room?',
				answer:
					'The rare books, under lock and key. By appointment, as the sign says. Make one and I will show you; touch one without asking and I will show you the door.'
			},
			{
				id: 'buyers',
				question: 'Who buys rare books in this ward?',
				friendlyOnly: true,
				answer:
					'Wizards, scholars, and lately the steward of the Cassalanters. Old treatises on contracts with the Nine Hells, of all things. "For the lord\'s library," he says. I sold him one. I did not like the way he paid without haggling.'
			},
			{
				id: 'ward',
				question: 'What else is in the North Ward?',
				answer:
					'Taverns, mostly, and temples for the morning after. Holyhands House is open to every god, the Hospice of St. Laupsenn tends the sick. And the Misty Beard brews a stout I am told is literature.'
			}
		]
	}),

	// At the reading table
	person({
		id: 'scholar',
		name: 'Lady Vessa Thann',
		description: 'a young noblewoman in a fine travelling cloak, three books under her arm and a fourth open in her hand',
		race: 'human',
		gender: 'female',
		position: { x: 330, y: 340 },
		abilities: { str: 8, dex: 11, con: 10, int: 14, wis: 11, cha: 13 },
		gold: 45,
		topics: [
			{
				id: 'reading',
				question: 'What are you reading?',
				answer: 'A history of the noble houses of Waterdeep. Mine gets two pages. The Cassalanters get twelve. Money buys ink, it seems.'
			},
			{
				id: 'nobles',
				question: 'Tell us about the nobles of the ward.',
				answer:
					'Old money lives here: Thann, Cassalanter, Brossfeather, a dozen more. We go to the same feasts and whisper about each other between courses. It is a very quiet war.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 290, y: 405 },
	{ x: 335, y: 405 },
	{ x: 380, y: 405 },
	{ x: 425, y: 405 }
];
