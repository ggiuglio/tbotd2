import type { Character } from '$lib/engine/types';
import { CLUB, DAGGER, forSale, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'crawling-spider';

// Ulvira at the bar, a drinker who has had too many, and Saeth in the back room, who sells what she hears
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-ulvira`,
			name: 'Ulvira Ninefingers',
			token: '/tokens/innkeeper.svg',
			description: 'a lean half-elf woman with a missing finger and a stare that weighs your purse',
			race: 'half-elf',
			gender: 'female',
			position: { x: 750, y: 400 },
			gold: 60,
			inventory: {
				equipped: { rightHand: CLUB },
				carried: [
					forSale(misc('ale', 'Mug of Ale', 1), 1, 10),
					forSale(misc(`${ID}-spiderwine`, 'Bottle of Spiderwine', 1.5), 4, 3),
					forSale(misc('rations', 'Rations', 2), 2, 4),
					forSale(misc('torch', 'Torch', 1), 1, 4),
					forSale(DAGGER, 3, 2)
				]
			},
			topics: [
				{
					id: 'place',
					question: 'Quiet place you have here.',
					answer: 'That is what folk pay for. Drink, sit in the dark, mind your own. The Watch does not come in here, and nobody here wants them to.'
				},
				{
					id: 'name',
					question: 'Why the Crawling Spider?',
					answer: 'Because everything in Waterdeep crawls in here sooner or later. And because of the spiders.'
				},
				{
					id: 'back',
					question: 'What goes on in the back room?',
					answer: 'Dice. And Saeth, who knows things. Ask her nicely and pay her better.'
				}
			]
		},
		{ dex: 13, wis: 12 }
	),
	townsfolk({
		id: `${ID}-drunk`,
		name: 'Old Hobbe',
		description: 'a red-nosed old carter slumped over a cup, talking to it',
		race: 'human',
		gender: 'male',
		position: { x: 300, y: 500 },
		gold: 1,
		topics: [
			{
				id: 'castle',
				question: 'Which way to the Castle?',
				answer: 'Up! Everything in this ward is up. Castle up the mountain, Palace below it, and the Blackstaff\'s tower over by the wall where you never go.'
			},
			{
				id: 'rumour',
				question: 'Heard any news?',
				answer: 'Gems! The jewellers had a strongbox go missing from the House of Gems and they say it was nobody. Nobody walked in, nobody walked out. Now they search everyone.'
			}
		]
	}),
	townsfolk(
		{
			id: `${ID}-saeth`,
			name: 'Saeth the Quiet',
			description: 'a hooded woman at the dice table, shuffling coins across her knuckles without looking at them',
			race: 'human',
			gender: 'female',
			position: { x: 920, y: 300 },
			gold: 40,
			inventory: { equipped: { rightHand: DAGGER }, carried: [] },
			topics: [
				{
					id: 'who',
					question: 'They say you know things.',
					answer: 'They say a lot. I know who drinks where, who owes whom, and which guards look the other way at the Castle gate.'
				},
				{
					id: 'secret',
					question: 'Anything worth knowing?',
					answer: 'The House of Gems keeps its best stones behind the counter in a strongbox, and only the appraiser carries the key. Not that I would ever try.',
					friendlyOnly: true
				}
			]
		},
		{ dex: 14, int: 12, cha: 12 }
	)
];

// Just inside the front door
export const partyStart = spots(165, 555, 4, 45, 0);
