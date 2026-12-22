import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'cassalanter-villa';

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
	// Greeting visitors in the entrance hall
	person({
		id: 'steward',
		name: 'Willifort Crowelle',
		description: 'a thin, immaculate steward in black, a ring of keys at his belt and not a hair out of place',
		race: 'human',
		gender: 'male',
		position: { x: 800, y: 900 },
		abilities: { str: 9, dex: 11, con: 10, int: 14, wis: 13, cha: 12 },
		gold: 25,
		mood: 'neutral',
		inventory: {
			equipped: {},
			carried: [
				{
					id: 'steward-keys',
					name: "Steward's Ring of Keys",
					type: 'miscellanea',
					quantity: 1,
					weight: 0.5,
					unlocks: ['cassalanter-villa-office-door', 'cassalanter-villa-strongbox', 'cassalanter-villa-cabinet']
				}
			]
		},
		topics: [
			{
				id: 'household',
				question: 'Whose house is this?',
				answer:
					'You stand in the house of Lord Victoro and Lady Ammalia Cassalanter, of the oldest blood in the North Ward. If you have business with them, I will hear it first. If you have none, the door is behind you.'
			},
			{
				id: 'feast',
				question: 'We heard the family is giving a feast.',
				answer:
					"The Feast of the Moon, for every soul in Waterdeep, rich or poor, at the family's expense. Free wine for all. My lord and lady are very generous. Very."
			},
			{
				id: 'office',
				question: 'What is behind that door?',
				answer: "My office, and the family's accounts. It stays locked. Is there anything else?"
			},
			{
				id: 'children',
				question: 'How are the twins?',
				friendlyOnly: true,
				answer:
					'Master Terenzio and Mistress Elzerina are... in excellent health. Since last year. The lord and lady prayed a great deal, and paid a great deal, and were answered. I should not have said that. Good day.'
			}
		]
	}),

	// In the garden court
	person({
		id: 'lady-ammalia',
		name: 'Lady Ammalia Cassalanter',
		description: 'a poised noblewoman in a gown of pale gold, a fan in one hand and a warm, practised smile',
		race: 'human',
		gender: 'female',
		position: { x: 900, y: 480 },
		level: 2,
		abilities: { str: 9, dex: 12, con: 10, int: 15, wis: 14, cha: 16 },
		hp: { current: 7, max: 7 },
		gold: 200,
		mood: 'neutral',
		topics: [
			{
				id: 'welcome',
				question: 'Lady Cassalanter?',
				answer:
					'Visitors in the garden! How charming. Crowelle must be napping. You look like people who have travelled; do tell me something of the world outside the North Ward. It is so very quiet here.'
			},
			{
				id: 'charity',
				question: 'You are known for your charity.',
				answer:
					'We give to the temples, the hospice, the poor of the Dock Ward. We have been blessed, and blessings are meant to be shared. You will come to our feast, I hope? Everyone must come.'
			},
			{
				id: 'ward',
				question: 'What do you think of the ward?',
				answer:
					'Old houses, old families, old grudges. The Thanns read too much, the Brossfeathers drink too much. And the new money buys the haunted taverns. Trollskull Tavern, they say, has new owners. I wish them luck.'
			}
		]
	}),

	// In the reception room
	person({
		id: 'maid',
		name: 'Nessa Pilk',
		description: 'a young maid in a starched apron, dusting the same vase for the third time',
		race: 'human',
		gender: 'female',
		position: { x: 280, y: 815 },
		abilities: { str: 9, dex: 12, con: 10, int: 10, wis: 11, cha: 10 },
		gold: 2,
		mood: 'friendly',
		topics: [
			{
				id: 'work',
				question: 'Do you like working here?',
				answer: 'The pay is good, miss, sir. Better than anywhere. Nobody leaves. Well. One girl left. She would not say why.'
			},
			{
				id: 'strange',
				question: 'Is anything strange going on?',
				friendlyOnly: true,
				answer:
					"The steward's office smells of brimstone, some mornings. And there is a cellar under it nobody may go in, and the floor above it is warm in winter. I only dust, mind. I do not look."
			}
		]
	}),

	// By the arch to the garden
	person({
		id: 'guard',
		name: 'House Guard',
		description: 'a guard in a sky-blue tabard over chain mail, a plain sword at his hip, watching you without blinking',
		race: 'human',
		class: 'warrior',
		gender: 'male',
		position: { x: 620, y: 800 },
		level: 2,
		abilities: { str: 14, dex: 12, con: 13, int: 9, wis: 10, cha: 9 },
		hp: { current: 13, max: 13 },
		baseMovement: 6,
		gold: 5,
		inventory: {
			equipped: {
				rightHand: {
					id: 'longsword',
					name: 'Longsword',
					type: 'weapon',
					quantity: 1,
					weight: 3,
					damage: { count: 1, sides: 8 },
					strike: 'slash'
				},
				body: {
					id: 'chain-mail',
					name: 'Chain Mail',
					type: 'armor',
					quantity: 1,
					weight: 55,
					armor: 'chainMail'
				}
			},
			carried: []
		},
		topics: [
			{
				id: 'move',
				question: 'Hello there.',
				answer: 'Keep your hands where I can see them and your business with the steward.'
			},
			{
				id: 'sword',
				question: 'Your sword has no crest on it.',
				answer: 'New issue. Twenty of us got them. The steward said crests were vanity. Move along.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 620, y: 955 },
	{ x: 670, y: 955 },
	{ x: 720, y: 955 },
	{ x: 770, y: 955 }
];
