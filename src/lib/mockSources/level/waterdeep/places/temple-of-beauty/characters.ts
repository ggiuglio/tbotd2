import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'temple-of-beauty';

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
		'heartwarder',
		'Heartwarder Liriel',
		'a radiant priestess of Sune in crimson silk, her red hair loose to her waist',
		{ x: 600, y: 230 },
		[
			{
				id: 'sune',
				question: 'Who is Sune?',
				answer: 'The Lady of Love, Firehair, who is beauty itself. She asks only that we seek beauty, make it, and protect it wherever we find it, even in the plainest face.'
			},
			{
				id: 'temple',
				question: 'What happens here?',
				answer: 'Weddings, mostly, and the Festival of the Heart at midsummer, when the whole ward dances. The rest of the year, lovers come to the pool and nobles to the mirrors.'
			},
			{
				id: 'mirrors',
				question: 'Why so many mirrors?',
				answer: 'So you can see what we see: that you are lovely. Some leave believing it. A few leave insufferable, and that is not our fault.'
			},
			{
				id: 'ring',
				question: 'Has anyone lost anything here?',
				friendlyOnly: true,
				answer: 'Lady Rosznar threw her betrothal ring into the pool last spring, then wept for a month. If it ever turned up, I think she would be very grateful.'
			}
		],
		{
			gender: 'female',
			race: 'human',
			class: 'priest',
			level: 3,
			abilities: { str: 9, dex: 11, con: 11, int: 12, wis: 14, cha: 17 },
			hp: { current: 13, max: 13 },
			mood: 'friendly',
			gold: 50
		}
	),
	npc(
		'perfumer',
		'Sister Amarantha',
		'a plump priestess with rouged cheeks, mixing scents in the dressing room',
		{ x: 1020, y: 720 },
		[
			{
				id: 'sell',
				question: 'What are you making?',
				answer: 'Rose oil for the festival, and kohl, and the temple\'s own perfume. Our offerings pay for the roses; would you care to make one?'
			},
			{
				id: 'gossip',
				question: 'What do the nobles say here?',
				answer: 'Everything, in front of a mirror, as if it could not hear. Lord Gundwynd is courting two ladies at once. And somebody bought every red glass bead in Tammerbund\'s shop.'
			}
		],
		{
			gender: 'female',
			race: 'human',
			gold: 35,
			inventory: {
				equipped: {},
				carried: [
					forSale('rose-perfume', 'Rose Perfume', 5, 0.2, 5),
					forSale('kohl', 'Pot of Kohl', 4, 0.1, 1),
					forSale('silk-ribbon', 'Silk Ribbon', 8, 0, 1),
					forSale('healing-potion', 'Potion of Healing', 2, 0.5, 30)
				]
			}
		}
	),
	npc(
		'lordling',
		'Lord Taerl Gundwynd',
		'a handsome young lord adjusting his collar in a mirror for the twentieth time',
		{ x: 700, y: 660 },
		[
			{
				id: 'who',
				question: 'Admiring the view?',
				answer: 'Can you blame me? I am to dine at Gounar\'s tonight with not one but two ladies, and neither knows of the other. One must look one\'s best.'
			},
			{
				id: 'field',
				question: 'Do you fight at the Field?',
				answer: 'Heavens, no. I watch, from the noble box, and wave a favour. Someone else can bleed for my entertainment.'
			}
		],
		{ gender: 'male', race: 'human', gold: 90, abilities: { str: 10, dex: 12, con: 10, int: 9, wis: 7, cha: 14 } }
	)
];

// Just inside the temple doors
export const partyStart: Point[] = [
	{ x: 500, y: 775 },
	{ x: 550, y: 775 },
	{ x: 600, y: 775 },
	{ x: 650, y: 775 },
	{ x: 700, y: 775 }
];
