import type { Character } from '$lib/engine/types';
import { forSale, healingPotion, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'elfstone-tavern';

// Mirri behind the bar, Tellan playing in the garden, and old Aerendil keeping the stone company
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-mirri`,
			name: 'Mirri Amastacia',
			description: 'a tall moon elf with silver hair braided with leaves, polishing a glass that is already clean',
			race: 'elf',
			gender: 'female',
			position: { x: 400, y: 145 },
			gold: 90,
			mood: 'friendly',
			inventory: {
				equipped: {},
				carried: [
					forSale(misc(`${ID}-elverquisst`, 'Glass of Elverquisst', 0.5), 10, 6),
					forSale(misc('ale', 'Mug of Ale', 1), 1, 10),
					forSale(misc(`${ID}-waybread`, 'Elven Waybread', 0.5), 3, 6),
					forSale(healingPotion(1), 30)
				]
			},
			topics: [
				{
					id: 'place',
					question: 'What is this place?',
					answer: 'A house for elves far from the forests, and for anyone who can drink quietly. Few of my kin stay in the city long. The garden helps.'
				},
				{
					id: 'stone',
					question: 'What is the elfstone?',
					answer: 'A stone carried from Myth Drannor before it fell, they say. Those who listen hear the old forest in it. Touch it, if you wish: it does not mind.'
				},
				{
					id: 'ward',
					question: 'What should we see in the Castle Ward?',
					answer: 'The Spires of the Morning at dawn, when the light catches them. The Font of Knowledge, if you read. Leave the Blackstaff\'s tower alone unless you are asked.'
				}
			]
		},
		{ dex: 14, wis: 13, cha: 13 }
	),
	townsfolk(
		{
			id: `${ID}-tellan`,
			name: 'Tellan Sunfeather',
			description: 'a young half-elf bard with a lute, humming a tune and changing the words every time',
			race: 'half-elf',
			gender: 'male',
			class: 'bard',
			position: { x: 850, y: 420 },
			mood: 'friendly',
			gold: 6,
			topics: [
				{
					id: 'song',
					question: 'What are you playing?',
					answer: 'A song about the Yawning Portal, and the fools who go down its well. I keep needing new verses: the fools keep coming back with new stories, when they come back.'
				},
				{
					id: 'rumour',
					question: 'Heard anything in the city?',
					answer: 'They say the Open Lord still hears petitions at the Palace every tenday. Anyone may go in and ask. Few are heard.'
				}
			]
		},
		{ dex: 13, cha: 15 }
	),
	townsfolk(
		{
			id: `${ID}-aerendil`,
			name: 'Aerendil',
			description: 'an ancient elf in a grey cloak sitting by the elfstone, eyes closed, perfectly still',
			race: 'elf',
			gender: 'male',
			position: { x: 1030, y: 440 },
			topics: [
				{
					id: 'who',
					question: 'Are you sleeping?',
					answer: 'Listening. The stone remembers trees that were cut down before your grandmother\'s grandmother was born.'
				},
				{
					id: 'runes',
					question: 'What do the runes say?',
					answer: 'Names, mostly. Those who left the forest. Look closely, and you may find a line that is new.',
					friendlyOnly: true
				}
			]
		},
		{ int: 14, wis: 15 }
	)
];

// Just inside the front door
export const partyStart = spots(328, 555, 4, 45, 0);
