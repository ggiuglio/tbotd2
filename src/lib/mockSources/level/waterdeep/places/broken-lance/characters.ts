import type { Character, Item, Point, Topic } from '$lib/engine/types';

const ID = 'broken-lance';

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
		'Halvar Broadshoulder',
		'a one-armed old jouster with a chest like a barrel, drawing ale with his good hand',
		{ x: 450, y: 125 },
		[
			{
				id: 'lance',
				question: 'Why the broken lance?',
				answer: 'Mine, from my last tilt. It broke, so did my arm, and the other fellow broke his neck. I bought this place with the purse and hung the lance where I can see it.'
			},
			{
				id: 'field',
				question: 'What is on at the Field of Triumph?',
				answer: 'Gladiator bouts most days, a tourney of lances at the end of the tenday. The gate is just across the street; the warden lets in anyone with a copper.'
			},
			{
				id: 'fight',
				question: 'Could we fight in the arena?',
				answer: 'Talk to the marshal at the Field. They always want fresh faces, if you do not mind the sand in your teeth.'
			}
		],
		{
			token: '/tokens/innkeeper.svg',
			gender: 'male',
			race: 'human',
			level: 2,
			abilities: { str: 14, dex: 9, con: 13, int: 9, wis: 11, cha: 11 },
			hp: { current: 10, max: 10 },
			gold: 70,
			inventory: {
				equipped: {},
				carried: [
					forSale('ale', 'Mug of Amphail Ale', 10, 1, 1),
					forSale('meat-pie', 'Meat Pie', 6, 0.5, 1),
					forSale('rations', 'Rations', 4, 2, 2),
					forSale('healing-potion', 'Potion of Healing', 1, 0.5, 30)
				]
			}
		}
	),
	npc(
		'gladiator',
		'Krenna the Red',
		'a red-haired gladiator with arms like hawsers, a fresh stitched cut over one eye',
		{ x: 760, y: 360 },
		[
			{
				id: 'who',
				question: 'You fight at the Field?',
				answer: 'Twenty-one bouts, twenty-one wins. The crowd likes red hair and blood, and I give them both.'
			},
			{
				id: 'wrestle',
				question: 'Fancy an arm wrestle?',
				answer: 'Sit down, then. Loser buys the next round, and the next.'
			},
			{
				id: 'fix',
				question: 'Are the fights honest?',
				friendlyOnly: true,
				answer: 'Mine are. But someone keeps paying the bookmaker to bet against me, and lately my opponents fight like they have nothing to lose. I mean to find out who.'
			}
		],
		{
			gender: 'female',
			race: 'human',
			class: 'gladiator',
			level: 3,
			abilities: { str: 16, dex: 13, con: 15, int: 9, wis: 10, cha: 12 },
			hp: { current: 22, max: 22 },
			mood: 'friendly',
			gold: 30
		}
	),
	npc(
		'bookmaker',
		'Pellam Quist',
		'a thin bookmaker with an ink-stained thumb and a ledger chained to his belt',
		{ x: 620, y: 470 },
		[
			{ id: 'odds', question: 'What are the odds today?', answer: 'Krenna the Red at two to one, the Tethyrian brothers at five, anyone new at twenty. Care to make it interesting?' },
			{
				id: 'ward',
				question: 'What else is worth a wager in the ward?',
				answer: 'Whether a fool comes out of Blue Alley with his eyebrows. Odds are long; the house always wins there.'
			}
		],
		{ gender: 'male', race: 'human', abilities: { str: 8, dex: 11, con: 9, int: 13, wis: 11, cha: 11 }, gold: 140 }
	)
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 145, y: 250 },
	{ x: 145, y: 300 },
	{ x: 145, y: 350 },
	{ x: 145, y: 400 },
	{ x: 145, y: 450 }
];
