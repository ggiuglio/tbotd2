import type { Character } from '$lib/engine/types';
import { forSale, guard, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'house-of-gems';

// The appraiser behind the counter, who sells stones and keeps the strongbox key, a guild guard at the door, and
// the guildmaster in the office
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-appraiser`,
			name: 'Appraiser Tamsin Goldeye',
			description: 'a neat gnome with a jeweller\'s loupe screwed into one eye, which makes the other look very small',
			race: 'gnome',
			gender: 'female',
			position: { x: 450, y: 200 },
			gold: 300,
			inventory: {
				equipped: {},
				carried: [
					{ id: `${ID}-strongbox-key`, name: 'Strongbox Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: [`${ID}-strongbox`] },
					forSale(misc(`${ID}-moonstone`, 'Moonstone', 0.1), 50, 3),
					forSale(misc(`${ID}-pearl`, 'Pearl', 0.1), 100, 2),
					forSale(misc(`${ID}-garnet`, 'Garnet', 0.1), 100, 2),
					{ id: `${ID}-silver-ring`, name: 'Silver Ring', type: 'ring', quantity: 1, weight: 0.1, forSale: true, price: 25 },
					{ id: `${ID}-amber-amulet`, name: 'Amber Amulet', type: 'amulet', quantity: 1, weight: 0.2, forSale: true, price: 60 }
				]
			},
			topics: [
				{
					id: 'guild',
					question: 'What is the House of Gems?',
					answer: 'The hall of the Jewelers\' Guild. No stone is cut, set or sold in Waterdeep without our mark, and none of ours is ever false. We buy, too, if you bring anything worth the look.'
				},
				{
					id: 'theft',
					question: 'We heard something went missing here.',
					answer: 'Rumour. A misplaced box, found again. Nothing leaves this hall that we do not let leave, and the strongbox has three locks and one key, which is on me.'
				},
				{
					id: 'ward',
					question: 'Where else should we go in the ward?',
					answer: 'The Map House, two streets over, if you mean to go looking for stones yourselves. Then come back and sell them to me.'
				}
			]
		},
		{ dex: 13, int: 14, wis: 12 }
	),
	guard({
		id: `${ID}-guard`,
		name: 'Guild Guard',
		description: 'a big man in a gilded breastplate over chain, watching hands more than faces',
		race: 'human',
		gender: 'male',
		position: { x: 560, y: 500 },
		topics: [
			{ id: 'rules', question: 'Anything we should know?', answer: 'Look all you like. Touch nothing behind the glass. Keep your hands where I can see them.' },
			{ id: 'castle', question: 'Seen anything odd lately?', answer: 'Guild business is guild business. If you want the law, the Castle is up the hill.' }
		]
	}),
	townsfolk(
		{
			id: `${ID}-guildmaster`,
			name: 'Guildmaster Orrin Vell',
			description: 'a stout dwarf with rings on every finger and a beard clasped in gold, frowning at a ledger',
			race: 'dwarf',
			gender: 'male',
			position: { x: 930, y: 250 },
			gold: 150,
			topics: [
				{
					id: 'who',
					question: 'You are the guildmaster?',
					answer: 'For eleven years, and the House has not lost a stone in all of them. Whatever the taverns say.'
				},
				{
					id: 'job',
					question: 'Any work for capable folk?',
					answer: 'Perhaps. A courier of ours was robbed on the road from Mirabar. If you hear of a star sapphire for sale in the Dock Ward, tell me first, and there is gold in it.',
					friendlyOnly: true
				}
			]
		},
		{ con: 13, int: 13 }
	)
];

// Just inside the front door
export const partyStart = spots(383, 515, 4, 45, 0);
