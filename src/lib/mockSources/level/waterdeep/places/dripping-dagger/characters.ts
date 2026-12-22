import type { Character, Item, Point } from '$lib/engine/types';

const club: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };
const dagger: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

const townsfolk = { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 };

// The keeper, who sells food, drink and a few things for the road; the cook; and a regular who knows things
export const npcs: Character[] = [
	{
		id: 'dripping-dagger-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Ilsa Brannock',
		description: 'a broad, red-cheeked woman with her sleeves rolled up and a ladle tucked in her belt',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 460, y: 142 },
		level: 1,
		abilities: { ...townsfolk, cha: 12 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [
				club,
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'stew', name: 'Bowl of Mutton Stew', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 6, weight: 2, forSale: true, price: 2 },
				{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 5, weight: 1, forSale: true, price: 1 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5, forSale: true, price: 30 }
			]
		},
		gold: 60,
		mood: 'friendly',
		topics: [
			{
				id: 'inn',
				question: 'Why the Dripping Dagger?',
				answer:
					'My grandfather won the inn at cards from a man who pulled a knife on him. He kept the knife and named the place for it. The red wax was my idea.'
			},
			{
				id: 'ward',
				question: 'What is the Trades Ward like?',
				answer:
					'Never sleeps. Shops, guildhalls, walkways strung between the upper floors. If it can be bought in Waterdeep it is sold within a mile of here, and some things that cannot be.'
			},
			{
				id: 'directions',
				question: 'Where else should we go around here?',
				answer:
					"Felzoun's Folly for a livelier drink, south on the High Road. The Plinth if you need a priest of any god at all: you cannot miss it, it is the tallest thing in the ward. Sellswords drink in the Bowels of the Earth, down a stair."
			},
			{
				id: 'room',
				question: 'Do you have a room?',
				answer: 'One, through the door at the back. It is taken by a spice trader who never seems to come back to sleep in it.'
			}
		]
	},
	{
		id: 'dripping-dagger-cook',
		name: 'Old Fenwick',
		description: 'a stooped old cook with burn scars up both forearms, humming to the stew',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 900, y: 285 },
		level: 1,
		abilities: { ...townsfolk, str: 9, wis: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: { equipped: { rightHand: { ...dagger, id: 'cleaver', name: 'Cleaver' } }, carried: [] },
		gold: 3,
		mood: 'neutral',
		topics: [
			{
				id: 'stew',
				question: "What's cooking?",
				answer: 'Mutton. It is always mutton. The butchers of the Field Ward sell it cheap, and you do not ask what else is in the barrow.'
			},
			{
				id: 'guest',
				question: 'Who has the room?',
				answer:
					'A spice trader, he says. Never seen a spice trader with hands like that, or with a false bottom in his chest. Not my business. Not yours either.',
				friendlyOnly: true
			}
		]
	},
	{
		id: 'dripping-dagger-regular',
		name: 'Corlis the Carter',
		description: 'a heavy-set carter in a dusty coat, nursing his third ale',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 570, y: 535 },
		level: 1,
		abilities: { ...townsfolk, str: 13, con: 12 },
		hp: { current: 6, max: 6 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [{ id: 'whip', name: "Carter's Whip", type: 'miscellanea', quantity: 1, weight: 2 }] },
		gold: 4,
		mood: 'neutral',
		topics: [
			{
				id: 'walkways',
				question: 'What are all the walkways overhead?',
				answer:
					'Shopkeepers got tired of the crowds, so they built bridges between their upper floors. Now there are two crowds, one above the other, and the top one drops things on the bottom one.'
			},
			{
				id: 'road',
				question: 'Any news from the road?',
				answer: 'Toll at the North Gate went up again. And the Field Ward is worse than ever: no Watch past the inner wall, so nobody stops anything.'
			}
		]
	}
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 310, y: 560 },
	{ x: 360, y: 560 },
	{ x: 410, y: 560 },
	{ x: 460, y: 560 }
];
