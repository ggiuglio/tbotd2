import type { Character, Point } from '$lib/engine/types';

// A mourner of the family, come to sit with the dead
export const npcs: Character[] = [
	{
		id: 'brandath-crypt-mourner',
		name: 'Ilsabet Brandath',
		description: 'a young woman in mourning grey, a sprig of rosemary in her hands',
		type: 'PNG',
		size: 'medium',
		position: { x: 430, y: 390 },
		level: 1,
		race: 'human',
		gender: 'female',
		abilities: { str: 8, dex: 10, con: 10, int: 13, wis: 12, cha: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [{ id: 'brass-key', name: 'Brass Key with an Anchor', type: 'miscellanea', quantity: 1, weight: 0, unlocks: ['brandath-crypt-founder'] }]
		},
		gold: 10,
		mood: 'neutral',
		topics: [
			{
				id: 'family',
				question: 'Who were the Brandaths?',
				answer:
					'Shipwrights and captains. We built half the hulls in the harbour once. Now there are four of us left, and one ship. The sea gave, the sea took, as it says on the wall.'
			},
			{
				id: 'crypt',
				question: 'How can this hall fit inside the mausoleum?',
				answer:
					'It does not. Every crypt in the City of the Dead opens onto a space of its own, made by the wizards long ago. Do not ask me how. It is always cold, and always smells of the sea.'
			},
			{
				id: 'mourning',
				question: 'Who are you mourning?',
				answer: 'My grandfather Halvard. His ship went down off the Moonshaes. There was nothing to bury but his cloak.'
			},
			{
				id: 'founder',
				question: 'What lies in the east chamber?',
				friendlyOnly: true,
				answer:
					'Old Captain Aldric, who founded the house. He was buried with his sextant, so he could always find his way home. I keep the key to him, though I have never had the heart to use it.'
			}
		]
	}
];

// In the mausoleum, just inside the front door
export const partyStart: Point[] = [
	{ x: 440, y: 800 },
	{ x: 500, y: 800 },
	{ x: 560, y: 800 },
	{ x: 470, y: 745 },
	{ x: 530, y: 745 }
];
