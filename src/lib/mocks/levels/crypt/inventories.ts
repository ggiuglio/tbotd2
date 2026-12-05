import type { Inventory, Item } from '$lib/engine/types';

const shortbow: Item = {
	id: 'shortbow',
	name: 'Shortbow',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 2,
	ranged: true,
	range: 9,
	damage: { count: 1, sides: 6 }
};

const pike: Item = {
	id: 'pike',
	name: 'Pike',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 18,
	reach: 'long',
	damage: { count: 1, sides: 10 }
};

const greatclub: Item = {
	id: 'ogre-club',
	name: 'Ogre Club',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 40,
	reach: 'long',
	damage: { count: 2, sides: 8 }
};

const leatherArmor: Item = {
	id: 'leather-armor',
	name: 'Leather Armor',
	type: 'armor',
	quantity: 1,
	weight: 10,
	armorClassBonus: 1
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
	// The warrior: sword and board, in chain mail
	borin: {
		equipped: {
			rightHand: { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 } },
			leftHand: { id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 },
			body: { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 55, armorClassBonus: 6 }
		},
		carried: [
			{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 3, weight: 2 },
			healingPotion(1)
		]
	},
	// The thief: a blade in each hand, light armor, a bow for range and the tools of the trade
	aria: {
		equipped: {
			rightHand: { id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 } },
			leftHand: { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 } },
			body: leatherArmor
		},
		carried: [
			shortbow,
			arrows(20),
			{ id: 'thieves-tools', name: "Thieves' Tools", type: 'miscellanea', quantity: 1, weight: 1, lockpickBonus: 4 },
			healingPotion(1)
		]
	},
	// The paladin: hammer and shield, in plate, wearing a holy symbol
	cedric: {
		equipped: {
			rightHand: { id: 'warhammer', name: 'Warhammer', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 8 } },
			leftHand: { id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 },
			body: { id: 'plate-armor', name: 'Plate Armor', type: 'armor', quantity: 1, weight: 65, armorClassBonus: 7 },
			neck: { id: 'holy-symbol', name: 'Holy Symbol of the Dawn', type: 'amulet', quantity: 1, weight: 0 }
		},
		carried: [healingPotion(2)]
	},

	innkeeper: {
		equipped: {},
		carried: [
			{ id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 } },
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
			rightHand: { id: 'femur-club', name: 'Femur Club', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 } }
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
			body: { id: 'hide-armor', name: 'Hide Armor', type: 'armor', quantity: 1, weight: 12, armorClassBonus: 2 }
		},
		carried: []
	}
};
