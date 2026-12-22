import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'aurora-sea';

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

const forSale = (item: Omit<Item, 'forSale' | 'price' | 'quantity'> & { quantity?: number }, price: number): Item => ({
	quantity: 1,
	...item,
	forSale: true,
	price
});

export const npcs: Character[] = [
	npc(
		'clerk',
		'Delsa Amberlee',
		'a brisk clerk with ink on her cuffs and a pencil behind each ear',
		{ x: 545, y: 270 },
		[
			{
				id: 'shop',
				question: 'What do you sell?',
				answer: 'Anything in the catalogue! What is on the shelves I can sell you now; the rest comes from Aurora\'s warehouses, a tenday to a season, delivered to your door.'
			},
			{
				id: 'aurora',
				question: 'Who is Aurora?',
				answer: 'The lady who owns the Realms Shops, from here to Cormyr. Nobody I know has met her. The orders go out by courier, and sometimes by stranger means.'
			},
			{
				id: 'dolphin',
				question: 'Why the Singing Dolphin?',
				answer: 'The street\'s name. On a still night the fountain at the end of it hums. The priests at the House of Wonder say it is an old enchantment; the fishwives say it is a ghost.'
			}
		],
		{
			gender: 'female',
			race: 'halfling',
			gold: 200,
			abilities: { str: 8, dex: 12, con: 10, int: 13, wis: 11, cha: 12 },
			mood: 'friendly',
			inventory: {
				equipped: {},
				carried: [
					forSale({ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 4, weight: 10 }, 2),
					forSale({ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 10, weight: 1 }, 1),
					forSale({ id: 'lantern', name: 'Hooded Lantern', type: 'miscellanea', quantity: 2, weight: 2 }, 5),
					forSale({ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 10, weight: 2 }, 2),
					forSale({ id: 'bedroll', name: 'Bedroll', type: 'miscellanea', quantity: 3, weight: 7 }, 1),
					forSale({ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 3, weight: 0.5 }, 25),
					forSale({ id: 'thieves-tools', name: "Thieves' Tools", type: 'miscellanea', weight: 1, lockpickBonus: 2 }, 25),
					forSale({ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 2, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' }, 2),
					forSale({ id: 'shield', name: 'Shield', type: 'shield', weight: 6, armorClassBonus: 2 }, 10),
					forSale({ id: 'leather-armor', name: 'Leather Armor', type: 'armor', weight: 10, armor: 'leather' }, 10)
				]
			}
		}
	),
	npc(
		'porter',
		'Tobin Grell',
		'a lanky porter with a crate on one shoulder and a list in his teeth',
		{ x: 740, y: 300 },
		[
			{
				id: 'deliveries',
				question: 'Busy?',
				answer: 'Always. Half the Sea Ward orders from us and none of them carry their own parcels. Today it is a harp string for the Golden Harp and forty wine glasses for Gounar\'s.'
			},
			{
				id: 'returns',
				question: 'What comes back?',
				answer: 'Candles that do not light, compasses that point the wrong way, a wand that turned a lord\'s hair blue. It all goes in the returns chest.'
			}
		],
		{ gender: 'male', race: 'human', abilities: { str: 13, dex: 10, con: 12, int: 9, wis: 10, cha: 9 }, hp: { current: 6, max: 6 } }
	)
];

// Just inside the shop door
export const partyStart: Point[] = [
	{ x: 150, y: 435 },
	{ x: 200, y: 435 },
	{ x: 250, y: 435 },
	{ x: 300, y: 435 },
	{ x: 350, y: 435 }
];
