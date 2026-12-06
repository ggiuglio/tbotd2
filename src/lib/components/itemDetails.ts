import type { Item } from '$lib/engine/types';
import { armorRules, protection } from '$lib/rules/armor';
import { weaponReach } from '$lib/rules/combat';
import { isWeapon } from '$lib/rules/inventory';

// The lines shown under an item in the inventory: what the item itself gives, whoever holds it. For a weapon
// its kind, its damage dice and bonus, its own attack bonus and its reach or range: nothing of the holder's abilities
export function itemDetails(item: Item): string[] {
	const lines: string[] = [];
	if (isWeapon(item)) {
		const hands = item.type === 'twoHandedWeapon' ? 'Two-handed' : 'One-handed';
		const weapon = `${hands} ${item.ranged ? 'ranged' : 'melee'} weapon`;
		lines.push(item.kind ? `${item.kind}, ${weapon.toLowerCase()}` : weapon);
		if (item.damage) {
			const bonus = item.damageBonus ?? 0;
			const extra = bonus > 0 ? ` + ${bonus}` : bonus < 0 ? ` − ${-bonus}` : '';
			lines.push(`Damage ${item.damage.count}d${item.damage.sides}${extra}`);
		}
		if (item.attackBonus) lines.push(`Attack bonus ${signed(item.attackBonus)}`);
		if (item.ranged && item.range) {
			const r = item.range;
			lines.push(`Range ${r} m, −2 up to ${2 * r} m, −3 up to ${3 * r} m`);
		} else if (!item.ranged) {
			lines.push(`Reach ${weaponReach(item)} m`);
		}
	}
	if (protection(item)) lines.push(`Armor class ${signed(protection(item))} while equipped`);
	const armor = armorRules(item);
	if (armor?.minStrength) lines.push(`Needs Strength ${armor.minStrength} to wear`);
	if (armor?.maxDexterity !== undefined) {
		lines.push(armor.maxDexterity > 0 ? `Dexterity adds at most ${signed(armor.maxDexterity)} to the armor class` : 'Dexterity adds nothing to the armor class');
	}
	if (item.lockpickBonus) lines.push(`${signed(item.lockpickBonus)} to pick locks while carried`);
	if (item.unlocks) lines.push(item.unlocks === 'any' ? 'Opens any lock' : 'A key: opens a lock somewhere');
	lines.push(`Weight ${item.weight} lb${item.quantity > 1 ? ' each' : ''}`);
	if (item.price !== undefined) lines.push(`Worth about ${item.price} gold`);
	return lines;
}

function signed(n: number): string {
	return n < 0 ? `−${-n}` : `+${n}`;
}
