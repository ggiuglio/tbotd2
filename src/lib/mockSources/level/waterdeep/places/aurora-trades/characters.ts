import type { Character, Item, Point } from '$lib/engine/types';

const townsfolk = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

// What the clerk can fetch from the shelves at once; anything else in the catalogue takes a tenday
const forSale: Item[] = [
	{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 5, weight: 10, forSale: true, price: 2 },
	{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
	{ id: 'lantern', name: 'Hooded Lantern', type: 'miscellanea', quantity: 3, weight: 2, forSale: true, price: 6 },
	{ id: 'oil', name: 'Flask of Oil', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
	{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 10, weight: 2, forSale: true, price: 2 },
	{ id: 'bedroll', name: 'Bedroll', type: 'miscellanea', quantity: 3, weight: 7, forSale: true, price: 2 },
	{ id: 'thieves-tools', name: "Thieves' Tools", type: 'miscellanea', quantity: 1, weight: 1, lockpickBonus: 2, forSale: true, price: 30 },
	{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 3, weight: 0.5, forSale: true, price: 30 },
	{ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 3, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash', forSale: true, price: 3 },
	{ id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 2, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash', forSale: true, price: 12 },
	{ id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash', forSale: true, price: 18 },
	{
		id: 'shortbow',
		name: 'Shortbow',
		type: 'twoHandedWeapon',
		quantity: 2,
		weight: 2,
		ranged: true,
		range: 9,
		damage: { count: 1, sides: 6 },
		strike: 'arrow',
		forSale: true,
		price: 25
	},
	{ id: 'arrow', name: 'Arrow', type: 'miscellanea', quantity: 40, weight: 0.05, forSale: true, price: 1 },
	{ id: 'shield', name: 'Shield', type: 'shield', quantity: 2, weight: 6, armorClassBonus: 2, forSale: true, price: 10 },
	{ id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 2, weight: 10, armor: 'leather', forSale: true, price: 10 },
	{ id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 40, armor: 'chainMail', forSale: true, price: 75 }
];

// The clerk at the counter, who sells from the catalogue; the porter in the stockroom, who has the key of the strongbox
export const npcs: Character[] = [
	{
		id: 'aurora-trades-clerk',
		name: 'Wenna Holloway',
		description: 'a brisk young woman with ink on her fingers and a pencil behind each ear',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 400, y: 228 },
		level: 1,
		abilities: { ...townsfolk, int: 13, cha: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: forSale },
		gold: 120,
		mood: 'friendly',
		topics: [
			{
				id: 'shop',
				question: 'How does this shop work?',
				answer:
					"You choose from the catalogue, you give me the number, I fetch it. What is on the shelves you have today. What is not, Aurora's sends for, from the great warehouse, in a tenday or two."
			},
			{
				id: 'aurora',
				question: 'Who is Aurora?',
				answer:
					"The lady who owns all of this: shops like this one up and down the Sword Coast, all selling from the same book. I have never met her. Nobody I know has. The catalogue comes every spring, though."
			},
			{
				id: 'directions',
				question: 'Where are we, exactly?',
				answer:
					"On the High Road, in the Trades Ward. Felzoun's Folly is a few doors down, if you want a drink after spending all your money. The Dripping Dagger, north of here, if you need a bed."
			},
			{
				id: 'crate',
				question: 'Why is that crate in the back buzzing?',
				friendlyOnly: true,
				answer: 'Do not ask me. It came addressed to a wizard in Neverwinter and the carter would not take it any further. It has been buzzing for a month. Do not open it.'
			}
		]
	},
	{
		id: 'aurora-trades-porter',
		name: 'Gorm',
		description: 'a big, slow-moving half-orc porter with a crate on each shoulder and a gentle face',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'half-orc',
		position: { x: 800, y: 380 },
		level: 1,
		abilities: { ...townsfolk, str: 16, con: 14, int: 8 },
		hp: { current: 9, max: 9 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [{ id: 'strongbox-key', name: 'Iron Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['aurora-trades-strongbox'] }]
		},
		gold: 1,
		mood: 'neutral',
		topics: [
			{ id: 'work', question: 'Busy?', answer: 'Always. Crates come in, crates go out. Some come back. Those are the worst.' },
			{
				id: 'walkways',
				question: 'How do you get it all through the crowds?',
				answer: 'By the walkways, up top, when it is light things. Heavy things go by cart at night. The Trades Ward never sleeps, so neither does Gorm.'
			}
		]
	}
];

// Just inside the shop door, south
export const partyStart: Point[] = [
	{ x: 330, y: 560 },
	{ x: 380, y: 560 },
	{ x: 430, y: 560 },
	{ x: 480, y: 560 }
];
