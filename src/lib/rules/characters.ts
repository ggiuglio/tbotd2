import { sizeRadius } from '$lib/engine/characters';
import { PIXELS_PER_METER } from '$lib/engine/geometry';
import type { Character, Item } from '$lib/engine/types';
import { armorRules, protection } from './armor';

const BASE_AC = 10;

// Two-handed melee weapons get one and a half times the Strength modifier
const TWO_HANDED_STRENGTH = 1.5;

export function abilityModifier(score: number): number {
	return Math.floor((score - 10) / 2);
}

// Each part of the armor class, for showing how it is calculated
export type ArmorClass = {
	base: number;
	// The Dexterity modifier as it counts: no more than the armor worn lets through
	dex: number;
	// The most the armor worn lets the Dexterity modifier add, when it cuts it short
	dexLimit?: number;
	// Null when no armor is worn
	armor: { item: Item; bonus: number } | null;
	// Every other equipped item with a bonus, e.g. shields, rings and amulets
	items: { item: Item; bonus: number }[];
	total: number;
};

// 10 + Dexterity modifier, up to what the armor worn allows + armor bonus + bonuses of the other equipped items
export function armorClassBreakdown(character: Character): ArmorClass {
	const { body, ...others } = character.inventory.equipped;
	const modifier = abilityModifier(character.abilities.dex);
	const limit = armorRules(body)?.maxDexterity;
	const limited = limit !== undefined && modifier > limit;
	const dex = limited ? limit : modifier;
	const armor = body ? { item: body, bonus: protection(body) } : null;
	// A two-handed weapon fills two slots but counts once
	const items = [...new Set(Object.values(others))]
		.filter((item) => protection(item))
		.map((item) => ({ item, bonus: protection(item) }));
	const total =
		BASE_AC + dex + (armor?.bonus ?? 0) + items.reduce((sum, { bonus }) => sum + bonus, 0);
	return { base: BASE_AC, dex, dexLimit: limited ? limit : undefined, armor, items, total };
}

export function armorClass(character: Character): number {
	return armorClassBreakdown(character).total;
}

// The bonus is added to the attack roll, the damage bonus to the damage dice
export type Attack = { weapon: Item; bonus: number; damageBonus: number };

// Null where nothing to attack with is held: a two-handed weapon fills twoHands and leaves the single hands empty
export type Attacks = {
	leftHand: Attack | null;
	rightHand: Attack | null;
	twoHands: Attack | null;
};

export function attacks(character: Character): Attacks {
	const { leftHand, rightHand } = character.inventory.equipped;
	const twoHanded = [leftHand, rightHand].find((item) => item?.type === 'twoHandedWeapon');
	if (twoHanded) {
		return { leftHand: null, rightHand: null, twoHands: weaponAttack(character, twoHanded) };
	}
	return {
		leftHand: leftHand?.type === 'weapon' ? weaponAttack(character, leftHand) : null,
		rightHand: rightHand?.type === 'weapon' ? weaponAttack(character, rightHand) : null,
		twoHands: null
	};
}

// Ranged: Dexterity + weapon bonus; melee: Strength + weapon bonus. Damage adds the same ability modifier,
// and the weapon's own damage bonus
export function weaponAttack(character: Character, weapon: Item): Attack {
	const ability = weapon.ranged
		? abilityModifier(character.abilities.dex)
		: meleeStrength(character, weapon);
	return { weapon, bonus: ability + (weapon.attackBonus ?? 0), damageBonus: ability + (weapon.damageBonus ?? 0) };
}

// A penalty is not multiplied
function meleeStrength(character: Character, weapon: Item): number {
	const modifier = abilityModifier(character.abilities.str);
	if (weapon.type !== 'twoHandedWeapon' || modifier <= 0) return modifier;
	return Math.floor(modifier * TWO_HANDED_STRENGTH);
}

// Meters the center travels per move action: the base movement plus the size radius, e.g. 9 + 0.75 = 9.75
// for a medium character. Adding the radius keeps large creatures from barely moving
export function movement(character: Character): number {
	return character.baseMovement + sizeRadius(character.size);
}

// How far a character can reach an object, a door or a body: 1.5 meters from its own edge to the thing's,
// the same as a medium melee weapon. In pixels
export const REACH = 1.5 * PIXELS_PER_METER;
