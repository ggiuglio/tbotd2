import type { Inventory, Item } from '$lib/engine/types';

const goblinPike: Item = {
	id: 'pike',
	name: 'Pike',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 18,
	reach: 'long',
	damage: { count: 1, sides: 10 },
	strike: 'poke'
};

// Temporary hardcoded inventories, keyed by character id
export const inventories: Record<string, Inventory> = {
	goblin: {
		equipped: {
			rightHand: { id: 'scimitar', name: 'Scimitar', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'slash' },
			leftHand: { id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 },
			body: { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
		},
		carried: [
			{ id: 'shortbow', name: 'Shortbow', type: 'twoHandedWeapon', quantity: 1, weight: 2, ranged: true, range: 9, damage: { count: 1, sides: 6 }, strike: 'arrow' },
			{ id: 'arrow', name: 'Arrow', type: 'miscellanea', quantity: 10, weight: 0.05 }
		]
	},
	'goblin-pike': {
		equipped: {
			// A two-handed weapon fills both hands
			rightHand: goblinPike,
			leftHand: goblinPike,
			body: { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
		},
		carried: []
	},
	innkeeper: {
		equipped: {},
		carried: [
			{ id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' },
			{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 3, weight: 1, forSale: true, price: 1 },
			{ id: 'rations', name: 'Travel Rations', type: 'miscellanea', quantity: 5, weight: 2, forSale: true, price: 2 },
			{ id: 'torch', name: 'Torch', type: 'miscellanea', quantity: 4, weight: 1, forSale: true, price: 1 },
			{ id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash', forSale: true, price: 8 },
			{ id: 'healing-potion', name: 'Healing Potion', type: 'miscellanea', quantity: 2, weight: 0.5, forSale: true, price: 25 }
		]
	}
};
