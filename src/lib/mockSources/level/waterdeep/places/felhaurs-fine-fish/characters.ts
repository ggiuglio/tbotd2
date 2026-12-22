import type { Character, Point } from '$lib/engine/types';

// Felhaur behind his counter, who sells his fish, and his apprentice gutting in the back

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
		id: 'felhaurs-fine-fish-felhaur',
		token: '/tokens/innkeeper.svg',
		name: 'Felhaur',
		gender: 'male',
		race: 'human',
		description: 'a stout, red-cheeked fishmonger in a scaly apron, shouting the prices of the day',
		position: { x: 320, y: 150 },
		abilities: { str: 12, dex: 10, con: 12, int: 10, wis: 9, cha: 12 },
		hp: { current: 5, max: 5 },
		gold: 40,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'felhaurs-fine-fish-ice-key', name: 'Cold Iron Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['felhaurs-fine-fish-ice-chest'] },
				{ id: 'smoked-fish', name: 'Smoked Mackerel', type: 'miscellanea', quantity: 10, weight: 0.5, forSale: true, price: 1 },
				{ id: 'salt-cod', name: 'Salt Cod', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
				{ id: 'eel', name: 'Fresh Eel', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 1 },
				{ id: 'crab', name: 'Live Crab', type: 'miscellanea', quantity: 5, weight: 1, forSale: true, price: 1 },
				{ id: 'fishing-net', name: 'Fishing Net', type: 'miscellanea', quantity: 1, weight: 5, forSale: true, price: 3 },
				{ id: 'fish-knife', name: 'Filleting Knife', type: 'weapon', kind: 'Dagger', quantity: 2, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash', forSale: true, price: 2 }
			]
		},
		topics: [
			{
				id: 'shop',
				question: 'What do you sell?',
				answer:
					'Fine fish! Finest in the Dock Ward, caught this morning, or yesterday, or the day before, depending on the price. Smoked, salted or still kicking.'
			},
			{
				id: 'shark',
				question: 'They say you found something in a shark.',
				answer: 'Who says? Bah. A pearl, a black one. Nothing special. Nothing at all. Buy a crab.'
			},
			{
				id: 'pearl',
				question: 'Tell us about the pearl.',
				friendlyOnly: true,
				answer:
					'It whispers, at night, in a tongue I do not know. I keep it on ice and it whispers less. Xoblob offered me a pittance; Kell at the Skewered Serpent wants it for my debts. I wish I had never cut that shark open.'
			},
			{
				id: 'ward',
				question: 'What else is around here?',
				answer:
					'North of me the Xoblob Shop, the Skewered Serpent and the Hanged Man, and the Shipwrights\' House where they build the ships I buy from. East, the Blushing Mermaid, for those who like that sort of thing.'
			}
		]
	}),
	npc({
		id: 'felhaurs-fine-fish-nim',
		name: 'Nim',
		gender: 'female',
		race: 'human',
		description: 'a girl with a scarf tied over her hair, gutting fish faster than the eye can follow',
		position: { x: 720, y: 360 },
		abilities: { str: 9, dex: 15, con: 10, int: 11, wis: 11, cha: 10 },
		hp: { current: 4, max: 4 },
		mood: 'friendly',
		gold: 1,
		topics: [
			{ id: 'work', question: 'Busy?', answer: 'Three hundred herring before noon. Then the eels. Then I smell like this until I die.' },
			{
				id: 'master',
				question: 'Is your master all right?',
				friendlyOnly: true,
				answer: 'No. He talks to the ice chest when he thinks I am not listening. And something talks back. I have heard it.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 280, y: 560 },
	{ x: 340, y: 560 },
	{ x: 280, y: 510 },
	{ x: 340, y: 510 },
	{ x: 400, y: 560 }
];
