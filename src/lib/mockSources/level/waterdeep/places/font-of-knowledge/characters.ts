import type { Character } from '$lib/engine/types';
import { forSale, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'font-of-knowledge';

// The Loremaster at the north desk, who sells writing things and keeps the key to the rare books, a scribe at a
// reading table and the doorwarden in the entrance hall
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-loremaster`,
			name: 'Loremaster Ezzan Quill',
			description: 'a gaunt old priest of Oghma in grey robes embroidered with letters, spectacles on a chain',
			race: 'human',
			gender: 'male',
			class: 'priest',
			position: { x: 750, y: 215 },
			gold: 80,
			inventory: {
				equipped: {},
				carried: [
					{ id: `${ID}-case-key`, name: 'Small Silver Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: [`${ID}-rare-books`] },
					forSale(misc(`${ID}-blank-book`, 'Blank Book', 3), 15, 2),
					forSale(misc(`${ID}-ink`, 'Vial of Ink', 0.1), 10, 3),
					forSale(misc(`${ID}-quill`, 'Quill', 0.05), 1, 6),
					forSale(misc('parchment', 'Sheet of Parchment', 0.05), 1, 20)
				]
			},
			topics: [
				{
					id: 'oghma',
					question: 'Who is Oghma?',
					answer: 'The Lord of Knowledge, the Binder of What Is Known. Every idea that was ever had belongs to him, and every book is a prayer.'
				},
				{
					id: 'library',
					question: 'May we read here?',
					answer: 'Anyone may read, at the tables, by lamplight. Nobody may take a book out, and nobody, ever, may bring a flame near the stacks.'
				},
				{
					id: 'rare',
					question: 'What is in the locked case?',
					answer: 'Books there is one copy of in all Faerûn. A bestiary of Undermountain among them, written by a man who went down the well forty times. On the forty-first he did not come back.'
				},
				{
					id: 'loan',
					question: 'Could we study the Undermountain bestiary?',
					answer: 'For friends of the temple, perhaps. Here, at the table, under my eye: the key to the case never leaves my belt.',
					friendlyOnly: true
				}
			]
		},
		{ int: 15, wis: 14 }
	),
	townsfolk(
		{
			id: `${ID}-scribe`,
			name: 'Scribe Meliora',
			description: 'a young tiefling scribe copying a book line by line, her tail tapping in time with the quill',
			race: 'tiefling',
			gender: 'female',
			position: { x: 650, y: 355 },
			mood: 'friendly',
			topics: [
				{
					id: 'work',
					question: 'What are you copying?',
					answer: 'A history of the Castle Ward, for the Map House: they want to know where the old walls ran. Did you know the Yawning Portal stands where a wizard\'s tower stood once?'
				},
				{
					id: 'blackstaff',
					question: 'What do you know of Blackstaff Tower?',
					answer: 'Only what is in the books: no door from outside, unless the tower wants you in, and more inside than out. The apprentices come here to read. They never say what they are reading.'
				}
			]
		},
		{ int: 14 }
	),
	townsfolk({
		id: `${ID}-doorwarden`,
		name: 'Brother Tobin',
		description: 'an elderly doorwarden priest, asking each visitor to leave their candles at the door',
		race: 'human',
		gender: 'male',
		position: { x: 880, y: 930 },
		topics: [
			{
				id: 'rules',
				question: 'Any rules here?',
				answer: 'No flames past the arch, no voices above a whisper, and write one thing you know in the visitors\' book. Oghma likes to be paid in knowledge.'
			},
			{
				id: 'ward',
				question: 'What is near here?',
				answer: 'The Spires of the Morning, Lathander\'s temple, for healing. The Palace and the Castle up the hill. And the Yawning Portal, for those who prefer their knowledge first-hand.'
			}
		]
	})
];

// Just inside the temple doors
export const partyStart = spots(682, 955, 4, 45, 0);
