import type { Character, Inventory, Item } from '$lib/engine/types';
import { featHitPoints } from '$lib/rules/feats';

// A party member before a level places them on its map
export type PartyMember = Omit<Character, 'position'>;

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
const inventories: Record<string, Inventory> = {
	// The warrior: sword and board, in chain mail
	borin: {
		equipped: {
			rightHand: { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' },
			leftHand: { id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 },
			body: { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 55, armor: 'chainMail' }
		},
		carried: [
			{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 3, weight: 2 },
			healingPotion(1)
		]
	},
	// The thief: a blade in each hand, light armor, a bow for range and the tools of the trade
	aria: {
		equipped: {
			rightHand: { id: 'shortsword', name: 'Shortsword', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' },
			leftHand: { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' },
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
			rightHand: { id: 'warhammer', name: 'Warhammer', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 8 }, strike: 'smash' },
			leftHand: { id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 },
			body: { id: 'plate-armor', name: 'Plate Armor', type: 'armor', quantity: 1, weight: 65, armor: 'plate' },
			neck: { id: 'holy-symbol', name: 'Holy Symbol of the Dawn', type: 'amulet', quantity: 1, weight: 0 }
		},
		carried: [healingPotion(2)]
	}
};

// Temporary hardcoded party, to be replaced by a real source: how it starts the game, each member with
// the 6 skill points of the first level spent (FIRST_LEVEL_SKILL_POINTS) and one feat. Every level adds
// its own NPCs and says where the party stands, see levelCharacters(); what happens to it carries over
// The hit points here are before the feats: withFeats() adds what those grant
const members: PartyMember[] = [
	{
		id: 'borin',
		token: '/tokens/borin.svg',
		name: 'Borin',
		description: 'a broad-shouldered dwarf warrior in dented chain mail, longsword and shield ready',
		type: 'PG',
		size: 'medium',
		level: 1,
		race: 'dwarf',
		class: 'warrior',
		gender: 'male',
		abilities: { str: 18, dex: 12, con: 16, int: 10, wis: 10, cha: 8 },
		skills: { endurance: 3, intimidation: 2, perception: 1 },
		feats: ['toughness'],
		hp: { current: 20, max: 20 },
		baseMovement: 9,
		inventory: inventories.borin,
		gold: 20
	},
	{
		id: 'aria',
		token: '/tokens/aria.svg',
		name: 'Aria',
		description: 'a lithe elf thief in dark leathers, a blade at each hip and a bow across her back',
		type: 'PG',
		size: 'medium',
		level: 1,
		race: 'elf',
		class: 'thief',
		gender: 'female',
		abilities: { str: 10, dex: 18, con: 12, int: 14, wis: 12, cha: 12 },
		skills: { stealth: 2, sleightOfHand: 2, perception: 1, investigation: 1 },
		feats: ['stealthy'],
		spells: ['magicMissile', 'burningHands', 'acidSplash', 'iceKnife', 'thunderwave'],
		hp: { current: 13, max: 13 },
		baseMovement: 9,
		inventory: inventories.aria,
		gold: 15
	},
	{
		id: 'cedric',
		token: '/tokens/cedric.svg',
		name: 'Cedric',
		description: 'a tall paladin in polished plate, a warhammer at his belt and a sunburst on his shield',
		type: 'PG',
		size: 'medium',
		level: 1,
		race: 'human',
		class: 'paladin',
		gender: 'male',
		abilities: { str: 16, dex: 10, con: 14, int: 10, wis: 12, cha: 16 },
		skills: { diplomacy: 3, insight: 2, endurance: 1 },
		feats: ['negotiator'],
		hp: { current: 18, max: 18 },
		baseMovement: 9,
		inventory: inventories.cedric,
		gold: 30
	}
];

// The hit points a feat grants, e.g. Toughness, added to the member's own
function withFeats(member: PartyMember): PartyMember {
	const bonus = featHitPoints(member.feats);
	return { ...member, hp: { current: member.hp.current + bonus, max: member.hp.max + bonus } };
}

export const party: PartyMember[] = members.map(withFeats);
