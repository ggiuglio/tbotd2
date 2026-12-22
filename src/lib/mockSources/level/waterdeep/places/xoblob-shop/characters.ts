import type { Character, Point } from '$lib/engine/types';

// Xoblob the deep gnome behind his counter, who sells his oddities, and the boy who paints them purple

const npc = (c: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...c
});

export const npcs: Character[] = [
	npc({
		id: 'xoblob-shop-xoblob',
		name: 'Xoblob',
		gender: 'male',
		race: 'deep gnome',
		description: 'a grey-skinned deep gnome in a purple waistcoat, peering over the counter through violet spectacles',
		position: { x: 330, y: 130 },
		abilities: { str: 8, dex: 12, con: 11, int: 15, wis: 13, cha: 11 },
		hp: { current: 5, max: 5 },
		baseMovement: 7,
		mood: 'friendly',
		gold: 110,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'xoblob-shop-cabinet-key', name: 'Purple Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['xoblob-shop-cabinet'] },
				{ id: 'purple-lantern', name: 'Purple Lantern', type: 'miscellanea', quantity: 2, weight: 2, forSale: true, price: 6 },
				{ id: 'lucky-foot', name: 'Lucky Purple Rabbit\'s Foot', type: 'miscellanea', quantity: 3, weight: 0.1, forSale: true, price: 2 },
				{ id: 'amethyst-ring', name: 'Amethyst Ring', type: 'ring', quantity: 1, weight: 0, forSale: true, price: 35 },
				{ id: 'violet-spyglass', name: 'Spyglass of Violet Glass', type: 'miscellanea', quantity: 1, weight: 1, forSale: true, price: 45 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 2, weight: 0.5, forSale: true, price: 30 },
				{ id: 'purple-cloak', name: 'Cloak of Many Purples', type: 'miscellanea', quantity: 1, weight: 2, forSale: true, price: 8 },
				{ id: 'chalk', name: 'Purple Chalk', type: 'miscellanea', quantity: 10, weight: 0.1, forSale: true, price: 1 }
			]
		},
		topics: [
			{
				id: 'shop',
				question: 'What is this shop?',
				answer:
					'The Xoblob Shop! Curiosities, rarities, oddities, all of them purple. If it is not purple when I buy it, it is purple when I sell it. Look, touch, buy.'
			},
			{
				id: 'beholder',
				question: 'Is that a real beholder?',
				answer: 'Stuffed, painted and perfectly harmless. Mostly. I would not stare into the big eye for too long, if I were you.'
			},
			{
				id: 'cabinet',
				question: 'What is in the locked cabinet?',
				friendlyOnly: true,
				answer:
					'Things too strange even for my shelves. An amulet of amethyst that turns aside blows, for one. For good friends I might open it. For very good gold.'
			},
			{
				id: 'ward',
				question: 'What else is in the ward?',
				answer:
					'Taverns, taverns, taverns. The Skewered Serpent and the Hanged Man are on my street. The Shipwrights\' House just across. Felhaur sells fish south of here; Felhaur also sells me oddities from inside his fish.'
			}
		]
	}),
	npc({
		id: 'xoblob-shop-pell',
		name: 'Pell',
		gender: 'male',
		race: 'human',
		description: 'a skinny boy with purple paint up to his elbows and purple paint on his nose',
		position: { x: 620, y: 400 },
		abilities: { str: 8, dex: 12, con: 9, int: 11, wis: 9, cha: 10 },
		hp: { current: 3, max: 3 },
		mood: 'friendly',
		gold: 0,
		topics: [
			{ id: 'work', question: 'What are you doing?', answer: 'Painting an owl purple. Yesterday a boot. Tomorrow, who knows. Master Xoblob pays in copper and candles.' },
			{
				id: 'secret',
				question: 'Anything strange about this place?',
				friendlyOnly: true,
				answer: 'At night the beholder\'s eyes move. I swear it. Master Xoblob says it is the draught. There is no draught.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 280, y: 510 },
	{ x: 340, y: 510 },
	{ x: 280, y: 460 },
	{ x: 340, y: 460 },
	{ x: 400, y: 510 }
];
