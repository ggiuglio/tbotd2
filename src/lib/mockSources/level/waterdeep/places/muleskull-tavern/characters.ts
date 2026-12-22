import type { Character, Point } from '$lib/engine/types';

// The keeper of the tavern, the guildmaster of the Dungsweepers in the meeting room and a sweeper in the cart shed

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
		id: 'muleskull-tavern-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Thalvo Brack',
		gender: 'male',
		race: 'human',
		description: 'a jolly, red-nosed man in a leather apron, a sprig of mint behind each ear',
		position: { x: 600, y: 330 },
		abilities: { str: 11, dex: 10, con: 12, int: 10, wis: 11, cha: 13 },
		hp: { current: 5, max: 5 },
		mood: 'friendly',
		gold: 45,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'ale', name: 'Mug of Muleskull Brown', type: 'miscellanea', quantity: 12, weight: 1, forSale: true, price: 1 },
				{ id: 'sausage', name: 'Sausage and Bread', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 2 },
				{ id: 'soap', name: 'Bar of Soap', type: 'miscellanea', quantity: 5, weight: 0.2, forSale: true, price: 1 }
			]
		},
		topics: [
			{
				id: 'place',
				question: 'What kind of place is this?',
				answer:
					'Muleskull Tavern, home of the Most Honourable Guild of Dungsweepers! Laugh if you like. Without us the city would drown in muck in a tenday.'
			},
			{
				id: 'smell',
				question: 'What is that smell?',
				answer: 'Honest work, friend. We wash before we drink. Mostly. Have a mug of Brown, you stop noticing after the second.'
			},
			{
				id: 'ward',
				question: 'What else is around here?',
				answer:
					'The Shippers\' Hall is just by, full of clerks who hold their noses at us. Down the hill the Blushing Mermaid, and further down by the water the Bloody Fist and the Three Pearls.'
			}
		]
	}),
	npc({
		id: 'muleskull-tavern-guildmaster',
		name: 'Orvin Saltbucket',
		gender: 'male',
		race: 'human',
		description: 'a stooped old man in a brown robe with a golden broom embroidered on it, counting coins',
		position: { x: 540, y: 215 },
		abilities: { str: 9, dex: 9, con: 10, int: 13, wis: 14, cha: 12 },
		gold: 20,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'muleskull-tavern-dues-key', name: 'Guild Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['muleskull-tavern-dues-chest'] }
			]
		},
		topics: [
			{ id: 'who', question: 'Who are you?', answer: 'Orvin Saltbucket, Guildmaster of the Dungsweepers, these thirty years. Sit, sit.' },
			{
				id: 'guild',
				question: 'What does the guild do?',
				answer: 'We sweep every street of Waterdeep before dawn, carry the muck out of the gates and sell it to the farms. We see everything, and nobody sees us.'
			},
			{
				id: 'barrels',
				question: 'Seen anything odd on your rounds?',
				friendlyOnly: true,
				answer:
					'Barrels left in the south lanes at night, by the harbour, and gone again before the morning carts. My sweepers say they hum. I have told nobody but you.'
			}
		]
	}),
	npc({
		id: 'muleskull-tavern-pip',
		name: 'Pip Mudd',
		gender: 'male',
		race: 'halfling',
		description: 'a cheerful halfling in muddy boots, hosing down a dung cart',
		position: { x: 900, y: 620 },
		baseMovement: 7,
		mood: 'friendly',
		gold: 1,
		topics: [
			{ id: 'work', question: 'How is the work?', answer: 'Smelly, early and honest. Better than the docks: nobody drops a crate on you.' },
			{
				id: 'xoblob',
				question: 'Know any good shops around here?',
				answer: 'The Xoblob Shop, west. Everything purple, and a stuffed eye-monster hanging from the ceiling. I bought a purple sock there. Just the one.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 410, y: 760 },
	{ x: 470, y: 760 },
	{ x: 410, y: 710 },
	{ x: 470, y: 710 },
	{ x: 530, y: 760 }
];
