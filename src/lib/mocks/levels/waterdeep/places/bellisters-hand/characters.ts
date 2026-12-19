import type { Character, Item, Point } from '$lib/engine/types';

const forSale = (item: Item, price: number): Item => ({ ...item, forSale: true, price });

// Bellister behind his counter, who sells everything a caravan needs, and his apprentice in the storeroom
export const npcs: Character[] = [
	{
		id: 'bellisters-hand-bellister',
		name: 'Ormund Bellister',
		description: 'a lean old man with ink on his fingers and a pencil behind each ear, peering over half-moon spectacles',
		type: 'PNG',
		size: 'medium',
		position: { x: 400, y: 155 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 9, dex: 10, con: 10, int: 13, wis: 12, cha: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'brass-key', name: 'Key to the Takings', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['bellisters-hand-chest'] },
				forSale({ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 5, weight: 10 }, 2),
				forSale({ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 10, weight: 1 }, 1),
				forSale({ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 10, weight: 2 }, 2),
				forSale({ id: 'candle', name: 'Candle', type: 'miscellanea', quantity: 6, weight: 0.1 }, 1),
				forSale({ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 2, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }, 8),
				forSale({ id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' }, 20),
				forSale({ id: 'scimitar', name: 'Scimitar', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'slash' }, 25),
				forSale(
					{ id: 'shortbow', name: 'Shortbow', type: 'twoHandedWeapon', quantity: 1, weight: 2, ranged: true, range: 9, damage: { count: 1, sides: 6 }, strike: 'arrow' },
					25
				),
				forSale({ id: 'arrow', name: 'Arrow', type: 'miscellanea', quantity: 40, weight: 0.05 }, 1),
				forSale({ id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }, 10),
				forSale({ id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 }, 10)
			]
		},
		gold: 120,
		mood: 'neutral',
		topics: [
			{
				id: 'shop',
				question: 'What do you sell?',
				answer:
					'Everything a caravan needs between here and Calimport, short of the horses: rope, rations, tents, saddles, a blade or a bow for the guards. Fair prices, and I buy back what comes home whole.'
			},
			{
				id: 'name',
				question: 'Why "Bellister\'s Hand"?',
				answer:
					'My grandfather lost his left one to a hobgoblin on the High Road and swore he would never lose a customer the same way. A joke, I think. He was not a funny man.'
			},
			{
				id: 'caravans',
				question: 'Who is hiring guards?',
				answer:
					'Ask at the Jade Dancer for Haddo Breem, he is going south. Or sit in the Full Cup for an hour: someone will shout for swords before your ale is warm.'
			}
		]
	},
	{
		id: 'bellisters-hand-apprentice',
		name: 'Nim',
		description: 'a freckled boy of fourteen counting horseshoes, losing count, and starting again',
		type: 'PNG',
		size: 'medium',
		position: { x: 870, y: 300 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 9, dex: 12, con: 10, int: 10, wis: 9, cha: 11 },
		hp: { current: 3, max: 3 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 0,
		mood: 'friendly',
		topics: [
			{
				id: 'work',
				question: 'Busy?',
				answer: 'Always. Two hundred and twelve horseshoes. Or two hundred and eleven. Master Bellister will know. He always knows.'
			},
			{
				id: 'gate',
				question: 'Seen anything interesting at the Gate?',
				answer:
					'A caravan from Calimshan last week with a camel! It spat on a guard. Best day of the year.'
			}
		]
	}
];

// Just inside the shop door
export const partyStart: Point[] = [
	{ x: 340, y: 500 },
	{ x: 400, y: 500 },
	{ x: 460, y: 500 },
	{ x: 370, y: 445 },
	{ x: 430, y: 445 }
];
