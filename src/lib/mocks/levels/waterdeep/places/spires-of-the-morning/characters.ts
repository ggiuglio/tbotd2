import type { Character } from '$lib/engine/types';
import { forSale, healingPotion, misc, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'spires-of-the-morning';

// The dawnmaster at the altar, who sells potions and holy water, an acolyte in the chapel of healing, and a pilgrim
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-dawnmaster`,
			name: 'Dawnmaster Ilsabet Corran',
			description: 'a smiling priestess in robes of rose and gold, a sunburst on a chain at her breast',
			race: 'human',
			gender: 'female',
			class: 'priest',
			position: { x: 700, y: 240 },
			mood: 'friendly',
			gold: 150,
			inventory: {
				equipped: {},
				carried: [
					forSale(healingPotion(4), 25),
					forSale(misc('holy-water', 'Flask of Holy Water', 1), 15, 3),
					forSale(misc(`${ID}-candle`, 'Dawn Candle', 0.5), 1, 10),
					forSale(misc(`${ID}-bandages`, 'Roll of Bandages', 0.2), 1, 6)
				]
			},
			topics: [
				{
					id: 'lathander',
					question: 'Who is Lathander?',
					answer: 'The Morninglord, god of the dawn, of beginnings and of hope. Every sunrise is his promise that things may start again, better.'
				},
				{
					id: 'healing',
					question: 'Can you help the wounded?',
					answer: 'We tend the sick in the chapel, east of the nave, for whatever they can give. For those on the road, I have potions blessed at dawn, and holy water.'
				},
				{
					id: 'spires',
					question: 'Why are the spires so tall?',
					answer: 'To catch the first light of the morning before anything else in the city. At dawn, they shine like torches over the Castle Ward.'
				}
			]
		},
		{ wis: 14, cha: 13 }
	),
	townsfolk({
		id: `${ID}-acolyte`,
		name: 'Brother Aldo',
		description: 'a round young acolyte with his sleeves rolled up, mixing a poultice',
		race: 'human',
		gender: 'male',
		position: { x: 1195, y: 395 },
		mood: 'friendly',
		gold: 1,
		topics: [
			{
				id: 'sick',
				question: 'Who are your patients?',
				answer: 'A carter kicked by his horse, mostly, and whoever the Watch drags in. Last tenday, an adventurer from the Yawning Portal with bites all down one arm. He would not say what bit him.'
			},
			{
				id: 'font',
				question: 'Where else in the ward can we go?',
				answer: 'The Font of Knowledge is near, Oghma\'s house: if you have a question, they have a book. Oghma\'s priests and ours get along, mostly.'
			}
		]
	}),
	townsfolk({
		id: `${ID}-pilgrim`,
		name: 'Pilgrim Hesta',
		description: 'an old woman in a dusty travelling cloak, praying in a pew with her eyes on the rose window',
		race: 'human',
		gender: 'female',
		position: { x: 500, y: 470 },
		topics: [
			{
				id: 'why',
				question: 'Have you come far?',
				answer: 'From Daggerford, on foot. I promised the Morninglord I would see the sun rise on his spires before I died. Tomorrow morning, if the sky is clear.'
			}
		]
	})
];

// Just inside the temple doors
export const partyStart = spots(632, 955, 4, 45, 0);
