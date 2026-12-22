import type { Character } from '$lib/engine/types';
import { forSale, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'map-house';

// The guild's master cartographer selling copies at the counter, and an apprentice lost in the archive
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-ilsa`,
			name: 'Master Cartographer Ilsa Varn',
			description: 'a sharp-eyed woman with ink to the elbows and a pair of dividers stuck through her bun',
			race: 'human',
			gender: 'female',
			position: { x: 725, y: 330 },
			gold: 120,
			inventory: {
				equipped: {},
				carried: [
					forSale(misc(`${ID}-map-waterdeep`, 'Map of Waterdeep', 0.2), 5, 4),
					forSale(misc(`${ID}-map-sword-coast`, 'Map of the Sword Coast', 0.2), 15, 2),
					forSale(misc(`${ID}-map-dessarin`, 'Map of the Dessarin Valley', 0.2), 10, 2),
					forSale(misc(`${ID}-map-undermountain`, 'Map of Undermountain (First Level, Mostly)', 0.2), 25, 1),
					forSale(misc('parchment', 'Sheet of Parchment', 0.05), 1, 10),
					forSale(misc('chalk', 'Piece of Chalk', 0.05), 1, 10)
				]
			},
			topics: [
				{
					id: 'guild',
					question: 'What is the Map House?',
					answer: 'The hall of the Surveyors\' and Mapmakers\' Guild. Every map sold in the city is copied here, or is a forgery. We also survey property lines for the Palace, which is less exciting and pays better.'
				},
				{
					id: 'undermountain',
					question: 'You sell maps of Undermountain?',
					answer: 'Of the first level, mostly. It changes. The Mad Mage moves the walls when he is bored, so the map is accurate on the day you buy it, if you are lucky.'
				},
				{
					id: 'ward',
					question: 'How is the Castle Ward laid out?',
					answer: 'Mount Waterdeep in the middle, the Castle on its flank, the Palace below it. Taverns on every corner: the Yawning Portal is the famous one. Temples to the north, Blackstaff Tower by the west wall.'
				}
			]
		},
		{ dex: 13, int: 15 }
	),
	townsfolk({
		id: `${ID}-apprentice`,
		name: 'Pip Daggerford',
		description: 'a skinny halfling apprentice with a candle stub and an armful of rolled maps',
		race: 'halfling',
		gender: 'male',
		position: { x: 880, y: 230 },
		mood: 'friendly',
		gold: 2,
		topics: [
			{
				id: 'archive',
				question: 'What is kept in here?',
				answer: 'Every survey the guild ever made. Master Varn says I will know where everything is in ten years. I have been here two and I know where the biscuits are.'
			},
			{
				id: 'secret',
				question: 'Anything interesting in the archive?',
				answer: 'The flat cabinet has a drawer that is too shallow. I have not looked. I would not. You did not hear it from me.',
				friendlyOnly: true
			}
		]
	})
];

// Just inside the front door
export const partyStart = spots(348, 505, 4, 45, 0);
