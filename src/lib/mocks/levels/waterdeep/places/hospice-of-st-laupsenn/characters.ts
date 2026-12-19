import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'hospice-of-st-laupsenn';

// Townsfolk unless told otherwise: no fighters
const person = (fields: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...fields,
	id: `${ID}-${fields.id}`
});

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
	// In the sick ward
	person({
		id: 'sister',
		name: 'Sister Maribel Oakes',
		description: 'a tired, kind-eyed priestess of Ilmater in a grey habit, a red cord bound around each wrist',
		race: 'human',
		class: 'priest',
		gender: 'female',
		position: { x: 450, y: 350 },
		level: 2,
		abilities: { str: 10, dex: 10, con: 12, int: 11, wis: 15, cha: 12 },
		hp: { current: 9, max: 9 },
		gold: 15,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				forSale('healing-potion', 'Potion of Healing', 3, 0.5, 25),
				forSale('bandages', 'Roll of Bandages', 6, 0.5, 1),
				forSale('herbs', 'Pouch of Healing Herbs', 4, 0.2, 3),
				forSale('willow-tea', 'Willow-Bark Tea', 5, 0.2, 1)
			]
		},
		topics: [
			{
				id: 'hospice',
				question: 'What is this place?',
				answer:
					'A hospice of Ilmater, the Crying God, who suffers so that others need not. Anyone hurt or sick may rest here, rich or poor. Those who can pay, pay; those who cannot, are tended the same.'
			},
			{
				id: 'laupsenn',
				question: 'Who was St. Laupsenn?',
				answer:
					'A priest of Ilmater who nursed the city through a plague, long ago, and took the sickness of the last child into himself. He did not survive it. We keep his door open.'
			},
			{
				id: 'help',
				question: 'Can you help us?',
				answer:
					'If you are hurt, lie down and I will tend you. I have potions and bandages for the road, at what they cost us. And if you have coin to spare, the box by the door feeds the ones who do not.'
			},
			{
				id: 'rumour',
				question: 'Seen anything strange lately?',
				answer:
					'Burns that are not from fire, from the Dock Ward. And a servant from one of the great villas, sent home from service, who would not say what frightened her. Only that the cellar was too warm.'
			}
		]
	}),

	// In the apothecary
	person({
		id: 'brother',
		name: 'Brother Edric Vann',
		description: 'a stooped, balding monk grinding herbs, his fingers stained green',
		race: 'human',
		gender: 'male',
		position: { x: 650, y: 640 },
		abilities: { str: 9, dex: 11, con: 10, int: 14, wis: 13, cha: 9 },
		gold: 4,
		topics: [
			{
				id: 'remedies',
				question: 'What are you making?',
				answer:
					'Comfrey paste, for bones. Willow bark, for fevers. Poppy, for the worst nights. And patience, which no apothecary can grind.'
			},
			{
				id: 'supplies',
				question: 'Where do your herbs come from?',
				answer:
					'The gardens of the villas, mostly, given in charity. Lady Ammalia Cassalanter sends a basket every tenday. Strange, though: lately the basket comes with nightshade in it. A mistake, I am sure.'
			}
		]
	}),

	// Up and about by his cot
	person({
		id: 'patient',
		name: 'Jory Fenn',
		description: 'a burly carter on a crutch, his leg splinted from knee to ankle',
		race: 'human',
		gender: 'male',
		position: { x: 300, y: 190 },
		abilities: { str: 13, dex: 9, con: 12, int: 9, wis: 9, cha: 11 },
		hp: { current: 2, max: 5 },
		baseMovement: 4,
		gold: 1,
		mood: 'friendly',
		topics: [
			{
				id: 'leg',
				question: 'What happened to you?',
				answer:
					"Fell off my cart outside the Grinning Lion. In my defence, the cart was moving. In the cart's defence, so was I, and in a different direction."
			},
			{
				id: 'gossip',
				question: 'Heard anything, lying here?',
				answer:
					'Everything. The Watch officer over there says somebody has been buying up the debts of half the North Ward. The sailor says there is a ghost in Trollskull Alley that does the washing up. Fevers, both of them, probably.'
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 240, y: 705 },
	{ x: 285, y: 705 },
	{ x: 330, y: 705 },
	{ x: 375, y: 705 }
];
