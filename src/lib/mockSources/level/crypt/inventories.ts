import type { Inventory, Item } from '$lib/engine/types';

const shortbow: Item = {
	id: 'shortbow',
	name: 'Shortbow',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 2,
	ranged: true,
	range: 9,
	damage: { count: 1, sides: 6 },
	strike: 'arrow'
};

const pike: Item = {
	id: 'pike',
	name: 'Pike',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 18,
	reach: 'long',
	damage: { count: 1, sides: 10 },
	strike: 'poke'
};

const greatclub: Item = {
	id: 'ogre-club',
	name: 'Ogre Club',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 40,
	reach: 'long',
	damage: { count: 2, sides: 8 },
	strike: 'smash'
};

const leatherArmor: Item = {
	id: 'leather-armor',
	name: 'Leather Armor',
	type: 'armor',
	quantity: 1,
	weight: 10,
	armor: 'leather'
};

const arrows = (quantity: number): Item => ({
	id: 'arrow',
	name: 'Arrow',
	type: 'miscellanea',
	quantity,
	weight: 0.05
});

const healingPotion = (quantity: number): Item => ({
	id: 'healing-potion',
	name: 'Potion of Healing',
	type: 'miscellanea',
	quantity,
	weight: 0.5
});

// Temporary hardcoded inventories, keyed by character id
export const inventories: Record<string, Inventory> = {
	innkeeper: {
		equipped: {},
		carried: [
			{ id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
			{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
			{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 5, weight: 2, forSale: true, price: 2 },
			{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 1 },
			{ id: 'rope', name: 'Rope, 15 m', type: 'miscellanea', quantity: 2, weight: 10, forSale: true, price: 2 },
			{ id: 'holy-water', name: 'Flask of Holy Water', type: 'miscellanea', quantity: 2, weight: 1, forSale: true, price: 15 },
			{ ...healingPotion(3), forSale: true, price: 25 },
			{ ...shortbow, forSale: true, price: 25 },
			{ ...arrows(20), forSale: true, price: 1 }
		]
	},

	// He fights with a thighbone taken from the dead
	hermit: {
		equipped: {
			rightHand: { id: 'femur-club', name: 'Femur Club', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'smash' }
		},
		carried: [{ id: 'mouldy-bread', name: 'Mouldy Bread', type: 'miscellanea', quantity: 1, weight: 0.5 }]
	},

	'goblin-pike-1': { equipped: { rightHand: pike, leftHand: pike, body: leatherArmor }, carried: [] },
	'goblin-pike-2': { equipped: { rightHand: pike, leftHand: pike, body: leatherArmor }, carried: [] },
	'goblin-bow-1': {
		equipped: { rightHand: shortbow, leftHand: shortbow, body: leatherArmor },
		carried: [arrows(12), { id: 'gold-coin', name: 'Gold Coin', type: 'miscellanea', quantity: 4, weight: 0.02 }]
	},
	'goblin-bow-2': {
		equipped: { rightHand: shortbow, leftHand: shortbow, body: leatherArmor },
		carried: [arrows(9)]
	},

	ogre: {
		equipped: {
			rightHand: greatclub,
			leftHand: greatclub,
			body: { id: 'hide-armor', name: 'Hide Armor', type: 'armor', quantity: 1, weight: 12, armor: 'hide' }
		},
		carried: []
	}
};
