import type { Armor, Character, Item } from '$lib/engine/types';

// What a kind of armor does while worn
export type ArmorRules = {
	// Added to the armor class
	protection: number;
	// The Strength score needed to put it on; anyone can when omitted
	minStrength?: number;
	// The most the wearer's Dexterity modifier adds to the armor class; all of it when omitted
	maxDexterity?: number;
};

export const ARMORS: Record<Armor, ArmorRules> = {
	leather: { protection: 1 },
	hide: { protection: 2 },
	chainMail: { protection: 4, minStrength: 13, maxDexterity: 1 },
	plate: { protection: 5, minStrength: 13, maxDexterity: 0 }
};

// The rules of the item's kind of armor, undefined for anything else
export function armorRules(item?: Item): ArmorRules | undefined {
	return item?.armor && ARMORS[item.armor];
}

// What the item adds to the armor class while equipped: the protection of its kind for an armor,
// and its own bonus, e.g. a shield's, a ring's, or a magic armor's on top of its kind
export function protection(item: Item): number {
	return (armorRules(item)?.protection ?? 0) + (item.armorClassBonus ?? 0);
}

// Whether the character has the Strength the item asks for, e.g. to wear chain mail
export function strongEnough(character: Character, item: Item): boolean {
	return character.abilities.str >= (armorRules(item)?.minStrength ?? 0);
}
