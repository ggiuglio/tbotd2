import type { Character, Item, Point } from '$lib/engine/types';

// The widow who keeps the house, her cook, and the fence who sits in the snug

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

const dagger: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

export const npcs: Character[] = [
	npc({
		id: 'hanged-man-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Widow Halvenna',
		gender: 'female',
		race: 'human',
		description: 'a gaunt woman in mourning black, polishing the same tankard over and over',
		position: { x: 130, y: 300 },
		abilities: { str: 9, dex: 10, con: 10, int: 12, wis: 14, cha: 10 },
		gold: 50,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 8, weight: 1, forSale: true, price: 1 },
				{ id: 'gin', name: 'Cup of Gallows Gin', type: 'miscellanea', quantity: 6, weight: 0.5, forSale: true, price: 1 },
				{ id: 'broth', name: 'Bowl of Mutton Broth', type: 'miscellanea', quantity: 5, weight: 1, forSale: true, price: 1 },
				{ id: 'candle', name: 'Candle', type: 'miscellanea', quantity: 6, weight: 0.1, forSale: true, price: 1 }
			]
		},
		topics: [
			{
				id: 'place',
				question: 'Why is it called the Hanged Man?',
				answer:
					'That post in the middle of the room was the harbour gallows. My husband built the house round it. He said nobody would rob a place that had hanged so many. Somebody did, and killed him for it.'
			},
			{
				id: 'gallows',
				question: 'Who carved the names on the post?',
				answer: 'Their friends, after. The last is Jarvo the Knife. They hanged him last month for a killing at the Shippers\' Hall. He swore he never did it. I believe him.'
			},
			{
				id: 'ward',
				question: 'What else is near?',
				answer:
					'The Skewered Serpent, a stone\'s throw away, all sailors and sea stories. The Shipwrights\' House across the lane. The purple shop, Xoblob\'s, if you have coin to waste.'
			}
		]
	}),
	npc({
		id: 'hanged-man-cook',
		name: 'Durn',
		gender: 'male',
		race: 'human',
		description: 'a bald, sweating cook with burn scars up both arms, stirring the broth',
		position: { x: 900, y: 200 },
		abilities: { str: 13, dex: 10, con: 12, int: 8, wis: 10, cha: 8 },
		hp: { current: 6, max: 6 },
		gold: 2,
		inventory: {
			equipped: { rightHand: { id: 'cleaver', name: 'Cleaver', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'slash' } },
			carried: []
		},
		topics: [
			{ id: 'food', question: 'What is cooking?', answer: 'Mutton broth. Was mutton broth yesterday. Will be tomorrow.' },
			{
				id: 'fish',
				question: 'Where do you buy your fish?',
				answer: 'Felhaur\'s, south of here. Best in the ward, he says. He has been odd lately: keeps his ice chest locked and talks to it.'
			}
		]
	}),
	npc({
		id: 'hanged-man-saelra',
		name: 'Saelra Mistwhisper',
		gender: 'female',
		race: 'half-elf',
		description: 'an elegant half-elf in grey silks, weighing a ring on a tiny pair of scales',
		position: { x: 820, y: 600 },
		abilities: { str: 8, dex: 14, con: 10, int: 14, wis: 12, cha: 14 },
		hp: { current: 6, max: 6 },
		gold: 75,
		inventory: {
			equipped: { rightHand: { ...dagger } },
			carried: [
				{ id: 'hanged-man-coffer-key', name: 'Small Brass Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['hanged-man-coffer'] },
				{ id: 'thieves-tools', name: "Thieves' Tools", type: 'miscellanea', quantity: 1, weight: 1, lockpickBonus: 2, forSale: true, price: 30 },
				{ id: 'silver-ring', name: 'Silver Ring', type: 'ring', quantity: 1, weight: 0, forSale: true, price: 20 },
				{ id: 'spyglass', name: 'Spyglass', type: 'miscellanea', quantity: 1, weight: 1, forSale: true, price: 40 }
			]
		},
		topics: [
			{ id: 'who', question: 'Who are you?', answer: 'A buyer of things, darling. And a seller of things. Nothing more.' },
			{
				id: 'trade',
				question: 'What do you buy?',
				answer: 'Anything that shines and has no owner waiting at the door. I pay fair, for this ward. I sell some useful tools too.'
			},
			{
				id: 'jarvo',
				question: 'Do you know who really did the killing at the Shippers\' Hall?',
				friendlyOnly: true,
				answer:
					'A clerk of the Hall sold me a dead man\'s signet ring the day after. Ask yourself how a clerk came by it. I keep it in my coffer, in case it matters to someone.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 390, y: 660 },
	{ x: 450, y: 660 },
	{ x: 390, y: 610 },
	{ x: 450, y: 610 },
	{ x: 510, y: 660 }
];
