import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'holyhands-house';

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
	// Before the altar
	person({
		id: 'priestess',
		name: 'Mother Saevel Dunn',
		description: 'a white-haired priestess in a plain undyed robe, the holy symbols of a dozen gods on a cord at her neck',
		race: 'human',
		class: 'priest',
		gender: 'female',
		position: { x: 300, y: 220 },
		level: 2,
		abilities: { str: 9, dex: 10, con: 11, int: 12, wis: 15, cha: 13 },
		hp: { current: 8, max: 8 },
		gold: 30,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				{
					id: 'offering-key',
					name: 'Small Bronze Key',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1,
					unlocks: ['holyhands-house-offering-box']
				},
				forSale('holy-water', 'Flask of Holy Water', 4, 1, 15),
				forSale('healing-potion', 'Potion of Healing', 2, 0.5, 30),
				forSale('candle', 'Votive Candle', 20, 0.2, 1),
				forSale('holy-symbol', 'Wooden Holy Symbol', 3, 0.5, 2)
			]
		},
		topics: [
			{
				id: 'temple',
				question: 'Which god is this temple for?',
				answer:
					"All of them, child, or any of them. Holyhands House was built by folk who could not agree whose god should have it, so now everyone's does. The shrines are tended in turn by priests of each faith. I am only the one who sweeps."
			},
			{
				id: 'shrines',
				question: 'Whose shrines are these?',
				answer:
					'Lathander for new beginnings, Chauntea for the harvest, Tymora for luck, Oghma for knowledge, Selûne for those who travel by night. If yours is missing, pray at the altar: it listens to anyone.'
			},
			{
				id: 'healing',
				question: 'Can you heal us?',
				answer:
					'I have holy water and a few potions, at what they cost us. For wounds that need tending in a bed, go to the Hospice of St. Laupsenn, south through the ward. The Ilmatari ask nothing but that you rest.'
			},
			{
				id: 'cassalanters',
				question: 'Do the nobles come here?',
				friendlyOnly: true,
				answer:
					"Some. The Cassalanters used to come every tenday, to Lathander's shrine, praying for their sick twins. Then the twins were well, and the Cassalanters stopped coming. Gratitude is rarer than prayer, but that was very sudden."
			}
		]
	}),

	// In the aisle
	person({
		id: 'acolyte',
		name: 'Brother Tam',
		description: 'a round-faced young acolyte with a taper, lighting candles one by one and losing count',
		race: 'human',
		gender: 'male',
		position: { x: 450, y: 420 },
		abilities: { str: 10, dex: 9, con: 10, int: 10, wis: 12, cha: 11 },
		gold: 1,
		topics: [
			{
				id: 'god',
				question: 'Which god do you serve?',
				answer:
					'I have not decided yet. Mother Saevel says that is the best reason to be here. This tenday I am leaning towards Oghma. Last tenday it was Tymora, but I lost at dice.'
			},
			{
				id: 'ward',
				question: 'What is around here?',
				answer:
					"The Grinning Lion, just up the street, for after prayers. Book Wyrm's Treasure if you want holy books, or any books. And the nobles' villas further south, but they do not want visitors."
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 390, y: 655 },
	{ x: 435, y: 655 },
	{ x: 480, y: 655 },
	{ x: 525, y: 655 }
];
