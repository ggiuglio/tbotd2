import type { Character, Point } from '$lib/engine/types';

// The keeper behind the bar and an old sailor in the snug
export const npcs: Character[] = [
	{
		id: 'spouting-fish-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Ulmo Brask',
		description: 'a stooped old keeper with a tattooed anchor on each forearm and a cloth over his shoulder',
		type: 'PNG',
		size: 'medium',
		position: { x: 130, y: 300 },
		level: 1,
		race: 'human',
		gender: 'male',
		abilities: { str: 10, dex: 9, con: 11, int: 10, wis: 12, cha: 11 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				{ id: 'club', name: 'Belaying Pin', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
				{ id: 'ale', name: 'Pint of Brown Ale', type: 'miscellanea', quantity: 8, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Fish Stew and Bread', type: 'miscellanea', quantity: 5, weight: 2, forSale: true, price: 1 },
				{ id: 'rations', name: 'Salted Herring, a Week\'s Worth', type: 'miscellanea', quantity: 3, weight: 2, forSale: true, price: 2 }
			]
		},
		gold: 40,
		mood: 'neutral',
		topics: [
			{
				id: 'fish',
				question: 'Why does the fish spout?',
				answer:
					'A wizard drank here forty years back and could not pay. Gave me the fish instead. It has never run dry, not even the summer the wells did. Best bargain I ever made.'
			},
			{
				id: 'gate',
				question: 'What comes through the South Gate?',
				answer:
					'Everything from the south: Amnian wine, Calishite spice, Tethyrian horses, and the dust of a thousand miles. And now and then trouble, in a nice cloak.'
			},
			{
				id: 'bed',
				question: 'Do you have rooms?',
				answer: 'Not a one. For a bed, try the Sword\'s Rest, down the street: clean straw and a bolt on every door.'
			}
		]
	},
	{
		id: 'spouting-fish-sailor',
		name: 'Marga Kettleby',
		description: 'a weathered old woman in a sailor\'s coat, puffing on a clay pipe',
		type: 'PNG',
		size: 'medium',
		position: { x: 850, y: 640 },
		level: 1,
		race: 'human',
		gender: 'female',
		abilities: { str: 9, dex: 10, con: 10, int: 11, wis: 13, cha: 10 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 3,
		mood: 'friendly',
		topics: [
			{
				id: 'who',
				question: 'A sailor, this far from the docks?',
				answer: 'Forty years at sea. Now I want to hear wagons instead of waves. The fish keeps me company.'
			},
			{
				id: 'dead',
				question: 'Anything to see in the city?',
				answer:
					'Go and walk in the City of the Dead, north past the Trades Ward. Prettiest park in Waterdeep, full of the rich and buried. Be out before the gates shut at dusk.'
			},
			{
				id: 'chest',
				question: 'Is that your chest?',
				friendlyOnly: true,
				answer: 'Was my husband\'s. Rope and a tooth he carved. Take what you need, dear: he would have liked that.'
			}
		]
	}
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 340, y: 655 },
	{ x: 400, y: 655 },
	{ x: 460, y: 655 },
	{ x: 370, y: 600 },
	{ x: 430, y: 600 }
];
