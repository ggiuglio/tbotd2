import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'blue-alley';

const forSale = (id: string, name: string, quantity: number, weight: number, price: number): Item => ({
	id,
	name,
	type: 'miscellanea',
	quantity,
	weight,
	forSale: true,
	price
});

// Nobody lives in the maze: only an urchin at its mouth, who sells chalk and advice
export const npcs: Character[] = [
	{
		id: `${ID}-urchin`,
		name: 'Tamsin',
		description: 'a barefoot urchin with blue paint on her hands and face, sitting on an upturned bucket',
		type: 'PNG',
		size: 'medium',
		position: { x: 405, y: 835 },
		level: 1,
		race: 'human',
		gender: 'female',
		abilities: { str: 8, dex: 14, con: 10, int: 11, wis: 12, cha: 12 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: {
			equipped: {},
			carried: [forSale('chalk', 'Stick of Chalk', 6, 0, 1), forSale('ball-of-string', 'Ball of String', 2, 0.5, 1)]
		},
		gold: 3,
		mood: 'friendly',
		topics: [
			{
				id: 'alley',
				question: 'What is this place?',
				answer: 'Blue Alley! A wizard made it, long ago, to tease his apprentices. Every turn looks the same and every nice thing in it bites. There is a prize at the end. I have seen it. Nearly.'
			},
			{
				id: 'advice',
				question: 'Any advice?',
				answer: 'Chalk your turns, or you will walk in circles till supper. Do not sit down, do not knock, and do not believe signs. Most of all the one that says "The Prize".'
			},
			{
				id: 'key',
				question: 'Is the prize locked?',
				friendlyOnly: true,
				answer: 'Course it is. The key is in the maze somewhere, where a tired person would rest. I never found it; I always got wet first.'
			}
		]
	}
];

// Just inside the gate, in the wider lane at the mouth of the maze
export const partyStart: Point[] = [
	{ x: 165, y: 835 },
	{ x: 215, y: 835 },
	{ x: 265, y: 835 },
	{ x: 315, y: 835 },
	{ x: 360, y: 835 }
];
