import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'trollskull-tavern';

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
	// Behind the bar, selling from the one keg that is still good
	person({
		id: 'caretaker',
		token: '/tokens/innkeeper.svg',
		name: 'Tobin Grell',
		description: 'a lanky man with sawdust in his hair and a broom he never quite puts down',
		race: 'human',
		gender: 'male',
		position: { x: 400, y: 134 },
		gold: 30,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				forSale('ale', 'Mug of Ale', 8, 1, 1),
				forSale('rations', 'Rations', 4, 2, 2),
				forSale('candle', 'Candle', 10, 0.2, 1),
				forSale('torch', 'Torch', 4, 1, 1)
			]
		},
		topics: [
			{
				id: 'place',
				question: 'Is this place open?',
				answer:
					'Half open. Trollskull Tavern sat shut for years, ever since the last owner vanished. The new owners have me and Morla putting it to rights. I can pour you an ale from the one keg that is still good.'
			},
			{
				id: 'haunted',
				question: 'They say it is haunted.',
				answer:
					'Nobody has been hurt, if that is what you are asking. But I stack the chairs at night and find them set out in the morning, cups and all, as if for guests. And the hearth sighs when you light it.'
			},
			{
				id: 'ghost',
				question: 'Who haunts it?',
				friendlyOnly: true,
				answer:
					'A woman, I think. I have heard humming in the storeroom, an old love song. There is a cold draught down there by the south wall that no mason can find. Whoever she is, she likes the place tidy.'
			},
			{
				id: 'alley',
				question: 'What else is on Trollskull Alley?',
				answer:
					'A woodworker, an herbalist, and Steam and Steel round the corner, the smiths. The Misty Beard is a short walk away if you want a drink that is not out of my one keg.'
			}
		]
	}),

	person({
		id: 'carpenter',
		name: 'Morla Brisk',
		description: "a stout dwarf woman with a carpenter's apron full of nails and a pencil behind each ear",
		race: 'dwarf',
		gender: 'female',
		position: { x: 600, y: 250 },
		abilities: { str: 13, dex: 10, con: 12, int: 10, wis: 10, cha: 9 },
		hp: { current: 6, max: 6 },
		baseMovement: 7,
		gold: 12,
		inventory: {
			equipped: {
				rightHand: {
					id: 'hammer',
					name: "Carpenter's Hammer",
					type: 'weapon',
					quantity: 1,
					weight: 2,
					damage: { count: 1, sides: 4 },
					strike: 'smash'
				}
			},
			carried: [
				{
					id: 'nails',
					name: 'Bag of Nails',
					type: 'miscellanea',
					quantity: 1,
					weight: 2
				}
			]
		},
		topics: [
			{
				id: 'repairs',
				question: 'How are the repairs going?',
				answer:
					'The floor is sound, the bar is half sanded and the stairs are rotten through. Do not go up them. I will have new treads in by the end of the tenday, if my nails stop going missing.'
			},
			{
				id: 'nails',
				question: 'Your nails go missing?',
				answer:
					'Every night. And every morning they are back in their bag, sorted by size. I have worked in a lot of old houses. This one has manners, at least.'
			},
			{
				id: 'smiths',
				question: 'Where do you get your nails?',
				answer: 'Steam and Steel. Embric makes them and Avi steams the iron soft. Best smiths in the North Ward, and honest.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 330, y: 555 },
	{ x: 380, y: 555 },
	{ x: 430, y: 555 },
	{ x: 480, y: 555 }
];
