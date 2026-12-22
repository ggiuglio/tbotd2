import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'house-of-wonder';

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
		'priestess',
		'Loremaster Seralin',
		'a serene priestess in robes of midnight blue, tiny stars of light drifting around her hands',
		{ x: 600, y: 225 },
		[
			{
				id: 'mystra',
				question: 'Who is Mystra?',
				answer: 'The Lady of Mysteries, mother of all magic. Every spell ever cast is woven from her Weave. We tend her house, teach those who would learn, and watch those who misuse the Art.'
			},
			{
				id: 'font',
				question: 'What is the font?',
				answer: 'The Font of the Weave. It shows what you need to see. It is rarely what you wanted to see.'
			},
			{
				id: 'blue-alley',
				question: 'Do you know Blue Alley?',
				answer: 'A wizard\'s jest, a maze for testing apprentices, left behind when its maker died. The traps are cruel but rarely deadly. Mind the door at its end: not every door opens.'
			},
			{
				id: 'temples',
				question: 'What other temples are in the ward?',
				friendlyOnly: true,
				answer: 'The Temple of Beauty, of Sune, to the north: lovely, and they will tell you so. We get on well, as long as nobody asks which goddess is the more beautiful.'
			}
		],
		{
			gender: 'female',
			race: 'human',
			class: 'priest',
			level: 3,
			abilities: { str: 9, dex: 10, con: 11, int: 15, wis: 16, cha: 13 },
			hp: { current: 14, max: 14 },
			mood: 'friendly',
			gold: 40
		}
	),
	npc(
		'acolyte',
		'Acolyte Bram',
		'a round-faced acolyte at a little table by the door, selling charms and scrolls',
		{ x: 900, y: 660 },
		[
			{
				id: 'sell',
				question: 'What do you have?',
				answer: 'Blessed candles, chalk for circles, potions brewed in the temple and a few scrolls the loremasters have copied. All proceeds to the House.'
			},
			{
				id: 'library',
				question: 'May we use the library?',
				answer: 'The nave and the library are open to all who come in peace. Do not touch the shelves behind the silver wire; they touch back.'
			}
		],
		{
			gender: 'male',
			race: 'human',
			gold: 30,
			inventory: {
				equipped: {},
				carried: [
					forSale('healing-potion', 'Potion of Healing', 4, 0.5, 25),
					forSale('holy-water', 'Flask of Holy Water', 3, 1, 15),
					forSale('scroll-of-light', 'Scroll of Light', 2, 0, 10),
					forSale('blessed-candle', 'Blessed Candle', 6, 0.5, 1),
					forSale('chalk', 'Stick of Chalk', 10, 0, 1)
				]
			}
		}
	),
	npc(
		'guardian',
		'Guardian Dovan',
		'a temple guardian in a blue tabard over chain mail, a staff topped with a silver star in his hand',
		{ x: 470, y: 715 },
		[
			{ id: 'rules', question: 'Are we welcome?', answer: 'All are welcome who come in peace. Spells are not cast in the nave without leave of a loremaster.' },
			{
				id: 'ward',
				question: 'What is around here?',
				answer: 'Tammerbund\'s glass and Melvar\'s books just down the street; the Field of Triumph to the south. And Blue Alley, which you should leave alone.'
			}
		],
		{
			gender: 'male',
			race: 'human',
			class: 'guard',
			level: 2,
			abilities: { str: 13, dex: 11, con: 13, int: 10, wis: 12, cha: 10 },
			hp: { current: 13, max: 13 },
			inventory: {
				equipped: {
					rightHand: { id: 'quarterstaff', name: 'Star Staff', type: 'twoHandedWeapon', quantity: 1, weight: 4, damage: { count: 1, sides: 6 }, strike: 'smash' },
					body: { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 55, armor: 'chainMail' }
				},
				carried: []
			}
		}
	),
	npc(
		'librarian',
		'Brother Ilvan',
		'an ancient librarian with a beard to his belt, whispering to the books as he shelves them',
		{ x: 1120, y: 180 },
		[
			{ id: 'books', question: 'What is in the library?', answer: 'Everything worth knowing about the Art, and a great deal that is not. Whisper, please. Some of the books are asleep.' },
			{ id: 'tome', question: 'What is the book on the lectern?', answer: 'The Tome of Follies: every foolish thing a wizard has done in Waterdeep. It is never finished.' }
		],
		{ gender: 'male', race: 'human', abilities: { str: 7, dex: 8, con: 9, int: 16, wis: 14, cha: 10 } }
	)
];

// Just inside the great door
export const partyStart: Point[] = [
	{ x: 530, y: 715 },
	{ x: 580, y: 715 },
	{ x: 630, y: 715 },
	{ x: 680, y: 715 },
	{ x: 730, y: 715 }
];
