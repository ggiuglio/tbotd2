import type { Character, Item, Point } from '$lib/engine/types';

const mace: Item = { id: 'mace', name: 'Mace', type: 'weapon', quantity: 1, weight: 4, damage: { count: 1, sides: 6 }, strike: 'smash' };

// A priest of Oghma who keeps the temple this tenday, and sells its blessings; an acolyte at the doors;
// and a dwarf pilgrim at the shrine of Tyr
export const npcs: Character[] = [
	{
		id: 'the-plinth-priest',
		name: 'Brother Anselm Toll',
		description: 'a tall, stooped priest in grey robes, a quill-and-scroll badge of Oghma on his breast and ink on his cuffs',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		class: 'priest',
		position: { x: 800, y: 640 },
		level: 3,
		abilities: { str: 9, dex: 10, con: 11, int: 14, wis: 15, cha: 12 },
		hp: { current: 12, max: 12 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: mace },
			carried: [
				{ id: 'holy-water', name: 'Flask of Holy Water', type: 'miscellanea', quantity: 5, weight: 1, forSale: true, price: 15 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 4, weight: 0.5, forSale: true, price: 25 },
				{ id: 'candle', name: 'Votive Candle', type: 'miscellanea', quantity: 10, weight: 0.2, forSale: true, price: 1 },
				{ id: 'holy-symbol', name: 'Holy Symbol', type: 'amulet', quantity: 3, weight: 0.5, forSale: true, price: 5 },
				{ id: 'offering-key', name: 'Iron Key', type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['the-plinth-offering-box'] }
			]
		},
		gold: 20,
		mood: 'friendly',
		topics: [
			{
				id: 'plinth',
				question: 'What is the Plinth?',
				answer:
					'A temple for every god who will share a roof, and a few who do it grudgingly. Each faith keeps its shrine; the priests take turns keeping the house. This tenday it is my turn, Oghma help me.'
			},
			{
				id: 'tower',
				question: 'Why build it so tall?',
				answer:
					'So that every god could see it, the founders said. The tower stands on the one great pillar, the Plinth itself. The masons say it should have fallen down a century ago. We say that is rather the point.'
			},
			{
				id: 'healing',
				question: 'Can you help the wounded?',
				answer: 'The temple sells holy water and potions blessed at every altar, at a fair price. The gods give freely; candles, alas, are not free.'
			},
			{
				id: 'field-ward',
				question: 'Do you help the poor of the city?',
				friendlyOnly: true,
				answer:
					'We send bread to the Field Ward every morning, out past the inner wall where the Watch will not go. Lately our carts have come back with the bread untouched: people are afraid to come out to the cart. Something is wrong out there, near the slaughterhouse.'
			}
		]
	},
	{
		id: 'the-plinth-acolyte',
		name: 'Mira Dawnsong',
		description: 'a young acolyte in the rose-and-gold of Lathander, sweeping the vestibule and humming a morning hymn',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 720, y: 1190 },
		level: 1,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 13, cha: 12 },
		hp: { current: 5, max: 5 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [{ id: 'broom', name: 'Broom', type: 'miscellanea', quantity: 1, weight: 2 }] },
		gold: 0,
		mood: 'friendly',
		topics: [
			{
				id: 'welcome',
				question: 'Where should we go?',
				answer:
					'Through the arch, and to whichever god you need. Lathander for a new start, Tymora for luck, Tyr for justice, Waukeen for business, and the others round the walls. Brother Anselm is by the Plinth if you need a priest.'
			},
			{
				id: 'ward',
				question: 'What is around the temple?',
				answer:
					"The Unicorn's Horn, for the rich; the Bowels of the Earth, for sellswords; the House of the Fine Carvers a little north. The ward is all shops and guilds, and the walkways overhead, so look up as well as down."
			}
		]
	},
	{
		id: 'the-plinth-pilgrim',
		name: 'Hrolf Stonebrow',
		description: 'a grey-bearded dwarf in a travel-stained cloak, kneeling before the scale of Tyr',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'dwarf',
		position: { x: 370, y: 740 },
		level: 2,
		abilities: { str: 14, dex: 9, con: 15, int: 10, wis: 13, cha: 9 },
		hp: { current: 15, max: 15 },
		baseMovement: 7,
		inventory: {
			equipped: { rightHand: { id: 'warhammer', name: 'Warhammer', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 8 }, strike: 'smash' } },
			carried: []
		},
		gold: 12,
		mood: 'neutral',
		topics: [
			{
				id: 'oath',
				question: 'What brings you here?',
				answer: 'An oath. I swore to see my brother\'s killer judged. Tyr has heard it three times now. Perhaps the fourth time he will answer.'
			},
			{
				id: 'killer',
				question: 'Who killed your brother?',
				answer:
					'A thief, in the Field Ward. My brother drove a meat cart for the butchers. They found the cart and the horse. Him they found three days later, in the river, and the Watch said it was not their ward.'
			}
		]
	}
];

// Just inside the bronze doors, south
export const partyStart: Point[] = [
	{ x: 725, y: 1260 },
	{ x: 775, y: 1260 },
	{ x: 825, y: 1260 },
	{ x: 875, y: 1260 }
];
