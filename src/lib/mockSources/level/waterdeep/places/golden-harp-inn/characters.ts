import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'golden-harp-inn';

// Townsfolk: no fighters among them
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

const forSale = (id: string, name: string, quantity: number, weight: number, price: number): Item => ({
	id,
	name,
	type: 'miscellanea',
	quantity,
	weight,
	forSale: true,
	price
});

export const npcs: Character[] = [
	npc(
		'keeper',
		'Ammaster Thorn',
		'a silver-haired innkeeper in a velvet waistcoat, polishing a goblet that already gleams',
		{ x: 731, y: 300 },
		[
			{
				id: 'harp',
				question: 'Who plays the harp?',
				answer:
					'Nobody, and everybody asks. My grandmother bought it from a wizard of the House of Wonder. It plays what the room needs: a jig on feast days, a lullaby when the last guests linger.'
			},
			{
				id: 'rooms',
				question: 'Do you have rooms?',
				answer: 'The finest in the Sea Ward, and priced to match. Number seven is taken, by a merchant who never seems to sleep in it.'
			},
			{
				id: 'ward',
				question: 'What is there to see in the Sea Ward?',
				answer:
					'The House of Wonder and the Temple of Beauty, if you are pious; the Field of Triumph, if you like blood with your wine. And keep out of Blue Alley, whatever the young bloods dare you.'
			},
			{
				id: 'merchant',
				question: 'Who is in number seven?',
				friendlyOnly: true,
				answer: 'A gem buyer from Baldur\'s Gate, out every night at Halazar\'s or the gaming tables. He keeps his chest locked and his key, I suspect, somewhere silly.'
			}
		],
		{
			token: '/tokens/innkeeper.svg',
			gold: 120,
			inventory: {
				equipped: {},
				carried: [
					forSale('wine', 'Bottle of Tethyrian Red', 6, 2, 3),
					forSale('ale', 'Mug of Ale', 8, 1, 1),
					forSale('fine-meal', 'Fine Meal', 5, 1, 2),
					forSale('rations', 'Rations', 6, 2, 2),
					forSale('healing-potion', 'Potion of Healing', 2, 0.5, 30)
				]
			}
		}
	),
	npc(
		'bard',
		'Lyra Vellwood',
		'a young bard in a feathered cap, scribbling notes as she listens to the harp',
		{ x: 320, y: 230 },
		[
			{
				id: 'harp',
				question: 'What are you writing?',
				answer: 'The harp\'s tunes! It has never played the same one twice, they say. If I could learn even a few, every noble house in the ward would hire me.'
			},
			{
				id: 'gounar',
				question: 'Where do bards play in the ward?',
				answer: 'Gounar\'s Tavern, if you can get in: that is where the nobles go to be seen. The Fiery Flagon pays in sea shanties and free rum.'
			},
			{
				id: 'blue-alley',
				question: 'What is Blue Alley?',
				answer: 'A painted alley that is no alley at all, but a maze, full of traps set by some wizard long dead. There is a prize at the end, they say. Nobody I know has seen it.'
			}
		],
		{ gender: 'female', race: 'half-elf', class: 'bard', abilities: { str: 8, dex: 12, con: 10, int: 11, wis: 10, cha: 14 }, mood: 'friendly' }
	),
	npc(
		'noble',
		'Lord Imbrar Cassalanter',
		'a stout nobleman in sea-green silks, tapping his foot out of time with the harp',
		{ x: 610, y: 530 },
		[
			{
				id: 'who',
				question: 'Good evening, my lord.',
				answer: 'A distant Cassalanter, before you ask, and nothing to do with the villa on the hill. I come here for the music and the quiet.'
			},
			{
				id: 'field',
				question: 'Is anything on at the Field of Triumph?',
				answer: 'A tourney of lances at the end of the tenday. I have a wager on a knight of the Lance; you will find his kind drinking at the Broken Lance, by the Field.'
			}
		],
		{ gender: 'male', race: 'human', gold: 60, abilities: { str: 9, dex: 9, con: 10, int: 11, wis: 9, cha: 12 } }
	),
	npc(
		'cook',
		'Old Mags',
		'a broad cook with floured arms, stirring a pot as big as a barrel',
		{ x: 900, y: 175 },
		[
			{
				id: 'food',
				question: 'What is cooking?',
				answer: 'Goose with honeyed onions, and crab pie for the nobs. Out of my kitchen now, unless you are here to peel.'
			},
			{
				id: 'harp',
				question: 'Does the harp ever stop?',
				answer: 'Once, twenty years back, the night the old master died. It started again at dawn, with his favourite tune.'
			}
		],
		{ gender: 'female', race: 'human', abilities: { str: 12, dex: 9, con: 12, int: 9, wis: 11, cha: 9 }, hp: { current: 6, max: 6 } }
	)
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 260, y: 555 },
	{ x: 310, y: 555 },
	{ x: 360, y: 555 },
	{ x: 410, y: 555 },
	{ x: 460, y: 555 }
];
