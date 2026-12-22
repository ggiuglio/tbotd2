import type { Character } from '$lib/engine/types';
import { CLUB, DAGGER, forSale, healingPotion, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'yawning-portal';

// Durnan behind his bar, Bonnie with the trays, and two regulars: Volo at his notebooks and Yagra at her ale
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-durnan`,
			name: 'Durnan',
			token: '/tokens/innkeeper.svg',
			description: 'a broad, grey-bearded man with a scarred face and a barkeep\'s apron over arms like hams; he says little and misses nothing',
			race: 'human',
			gender: 'male',
			position: { x: 550, y: 150 },
			gold: 120,
			inventory: {
				equipped: { rightHand: CLUB },
				carried: [
					forSale(misc('ale', 'Mug of Ale', 1), 1, 12),
					forSale(misc('rations', 'Rations', 2), 2, 8),
					forSale(misc('torch', 'Torch', 1), 1, 6),
					forSale(misc('rope', 'Rope, 15 m', 10), 2, 3),
					forSale(healingPotion(2), 30)
				]
			},
			topics: [
				{
					id: 'well',
					question: 'Is that really the way into Undermountain?',
					answer: 'It is. A gold piece to go down on the rope, and you pay again to come up, if you come up. Not today, though: the winch wants mending.'
				},
				{
					id: 'who',
					question: 'You went down there yourself, they say.',
					answer: 'Long ago. Came back with enough to build this place on top of it. Most do not come back with anything.'
				},
				{
					id: 'rules',
					question: 'Any rules in your house?',
					answer: 'Pay for what you drink, keep your blades sheathed, and whatever climbs out of the well is everyone\'s business.'
				},
				{
					id: 'ward',
					question: 'What else is there to see in the Castle Ward?',
					answer: 'The Castle up the hill, the Palace below it where the Lords sit, and the Blackstaff\'s tower if you are fool enough. The Map House sells maps that are mostly right.'
				}
			]
		},
		{ str: 15, con: 13, wis: 13 }
	),
	townsfolk({
		id: `${ID}-bonnie`,
		name: 'Bonnie',
		description: 'a cheerful serving girl with a tray of tankards on her hip and a quick answer for every leer',
		race: 'human',
		gender: 'female',
		position: { x: 700, y: 420 },
		mood: 'friendly',
		topics: [
			{
				id: 'regulars',
				question: 'Who are the regulars here?',
				answer: 'Volo, at the table with the notebooks: he will tell you he is famous. And Yagra by the hearth, who will arm-wrestle you for your purse.'
			},
			{
				id: 'gossip',
				question: 'Heard anything interesting tonight?',
				answer: 'A party went down the well three days back and only the dwarf came up. He would not say what happened. He drank till dawn and paid in old coin nobody has seen in years.',
				friendlyOnly: true
			}
		]
	}),
	townsfolk(
		{
			id: `${ID}-volo`,
			name: 'Volothamp Geddarm',
			description: 'a plump, well-dressed man with a magnificent moustache, scribbling in a notebook and talking to anyone near',
			race: 'human',
			gender: 'male',
			position: { x: 850, y: 560 },
			mood: 'friendly',
			gold: 30,
			topics: [
				{
					id: 'who',
					question: 'Who are you?',
					answer: 'Volothamp Geddarm! Volo, to my readers. Author, traveller, expert on everything worth knowing in Waterdeep and far beyond. Surely you have read my guide?'
				},
				{
					id: 'tip',
					question: 'Any advice for newcomers to the city?',
					answer: 'Never cross the Watch, never haggle at the House of Gems, and never knock on Blackstaff Tower: it has no door for the uninvited, they say, and the walls know who you are.'
				},
				{
					id: 'temples',
					question: 'Where can we find healing?',
					answer: 'The Spires of the Morning, Lathander\'s house, a short walk from here: rose and gold and the priests sell potions. For knowledge, not healing, the Font of Knowledge, Oghma\'s library.'
				}
			]
		},
		{ int: 13, cha: 14 }
	),
	townsfolk(
		{
			id: `${ID}-yagra`,
			name: 'Yagra Stonefist',
			description: 'a muscled half-orc woman with her feet on a chair and an ale in a fist the size of a ham',
			race: 'half-orc',
			gender: 'female',
			position: { x: 250, y: 505 },
			gold: 12,
			inventory: { equipped: { rightHand: DAGGER }, carried: [] },
			topics: [
				{
					id: 'who',
					question: 'You look like you have seen a fight or two.',
					answer: 'I work for whoever pays. Right now nobody does, so I drink.'
				},
				{
					id: 'zhentarim',
					question: 'Who pays, around here?',
					answer: 'Merchants, nobles, the Black Network if you do not ask too much. Down at the docks the Xanathar\'s lot pay best, and kill the help after.'
				}
			]
		},
		{ str: 15, con: 13 }
	)
];

// Just inside the front door, in a row along the south wall
export const partyStart = spots(475, 755, 4, 45, 0);
