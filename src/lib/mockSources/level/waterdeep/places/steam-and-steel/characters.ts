import type { Character, Item, Point } from '$lib/engine/types';

const ID = 'steam-and-steel';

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

const forSaleWeapon = (item: Omit<Item, 'quantity' | 'forSale'>, quantity = 1): Item => ({ ...item, quantity, forSale: true });

export const npcs: Character[] = [
	// At the forge
	person({
		id: 'embric',
		name: 'Embric',
		description: 'a barrel-chested dwarf, his beard tucked into a scorched leather apron, a hammer in each fist',
		race: 'dwarf',
		class: 'smith',
		gender: 'male',
		position: { x: 690, y: 250 },
		level: 2,
		abilities: { str: 15, dex: 9, con: 14, int: 10, wis: 11, cha: 9 },
		hp: { current: 12, max: 12 },
		baseMovement: 7,
		gold: 120,
		mood: 'neutral',
		inventory: {
			equipped: {
				rightHand: {
					id: 'warhammer',
					name: 'Warhammer',
					type: 'weapon',
					quantity: 1,
					weight: 2,
					damage: { count: 1, sides: 8 },
					strike: 'smash'
				}
			},
			carried: [
				forSaleWeapon(
					{
						id: 'longsword',
						name: 'Longsword',
						type: 'weapon',
						weight: 3,
						damage: { count: 1, sides: 8 },
						strike: 'slash',
						price: 15
					},
					2
				),
				forSaleWeapon({
					id: 'battleaxe',
					name: 'Battleaxe',
					type: 'weapon',
					weight: 4,
					damage: { count: 1, sides: 8 },
					strike: 'slash',
					price: 10
				}),
				forSaleWeapon({
					id: 'warhammer',
					name: 'Warhammer',
					type: 'weapon',
					weight: 2,
					damage: { count: 1, sides: 8 },
					strike: 'smash',
					price: 15
				}),
				forSaleWeapon(
					{
						id: 'dagger',
						name: 'Dagger',
						type: 'weapon',
						weight: 1,
						damage: { count: 1, sides: 4 },
						strike: 'slash',
						price: 2
					},
					3
				),
				forSaleWeapon({
					id: 'shield',
					name: 'Shield',
					type: 'shield',
					weight: 6,
					armorClassBonus: 2,
					price: 10
				}),
				forSaleWeapon({
					id: 'chain-mail',
					name: 'Chain Mail',
					type: 'armor',
					weight: 55,
					armor: 'chainMail',
					price: 75
				})
			]
		},
		topics: [
			{
				id: 'work',
				question: 'Can you make us something?',
				answer: 'Blades, armour, hinges, nails. What is on the racks is ready. Anything else takes a tenday and half the price up front.'
			},
			{
				id: 'steam',
				question: 'What is that hissing machine?',
				answer:
					"Avi's doing. Steam from the boiler drives the hammer, the hammer does the work of three apprentices and never asks for ale. I still finish every blade by hand. A machine does not listen to the steel."
			},
			{
				id: 'customers',
				question: 'Who buys from you?',
				answer:
					'The Watch, house guards, adventurers like you. The Cassalanters ordered twenty swords last month for their guards, plain, no crests. Odd thing for nobles to want plain.'
			}
		]
	}),

	// Behind the counter
	person({
		id: 'avi',
		name: 'Avi',
		description: 'a water genasi with blue-green skin and hair that drifts as if underwater, sleeves rolled up over damp arms',
		race: 'genasi',
		position: { x: 300, y: 140 },
		abilities: { str: 11, dex: 12, con: 12, int: 14, wis: 11, cha: 12 },
		hp: { current: 6, max: 6 },
		gold: 40,
		mood: 'friendly',
		inventory: {
			equipped: {},
			carried: [
				forSale('nails', 'Bag of Nails', 5, 2, 1),
				forSale('lantern', 'Hooded Lantern', 2, 2, 5),
				forSale('iron-spikes', 'Iron Spikes', 10, 0.5, 1),
				forSale('crowbar', 'Crowbar', 2, 5, 2),
				forSale('manacles', 'Manacles', 1, 6, 2)
			]
		},
		topics: [
			{
				id: 'shop',
				question: 'Is this your shop?',
				answer:
					'Half of it. Embric does the steel, I do the steam, and between us we argue about the rest. Hardware and tools from me, weapons from him.'
			},
			{
				id: 'genasi',
				question: 'You keep the boiler going yourself?',
				answer: 'Water listens to me. Fire listens to Embric. The boiler is where they meet and agree, mostly.'
			},
			{
				id: 'neighbours',
				question: 'Who else should we meet in the North Ward?',
				answer:
					"Old Ibbin at Book Wyrm's Treasure knows everything that has ever been written down. Hulda at the Misty Beard knows everything that has been said over a tankard. Between them you will hear it all."
			}
		]
	})
];

// Just inside the front door
export const partyStart: Point[] = [
	{ x: 240, y: 405 },
	{ x: 285, y: 405 },
	{ x: 330, y: 405 },
	{ x: 375, y: 405 }
];
