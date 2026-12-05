import type { Character, Item } from '$lib/engine/types';
import { weaponAttack } from '$lib/rules/characters';
import { weaponReach } from '$lib/rules/combat';
import { isWeapon } from '$lib/rules/inventory';

// The lines shown under an item in the owner's inventory: for a weapon what it does in the owner's hands
// (attack bonus and damage with the ability modifier, reach or range), for other items what they give
export function itemDetails(item: Item, owner: Character): string[] {
	const lines: string[] = [];
	if (isWeapon(item)) {
		const hands = item.type === 'twoHandedWeapon' ? 'Two-handed' : 'One-handed';
		lines.push(`${hands} ${item.ranged ? 'ranged' : 'melee'} weapon`);
		const { bonus, damageBonus } = weaponAttack(owner, item);
		lines.push(`Attack ${signed(bonus)}${item.attackBonus ? ` (${signed(item.attackBonus)} from the weapon)` : ''}`);
		if (item.damage) {
			const extra = damageBonus > 0 ? ` + ${damageBonus}` : damageBonus < 0 ? ` − ${-damageBonus}` : '';
			lines.push(`Damage ${item.damage.count}d${item.damage.sides}${extra}`);
		}
		if (item.ranged && item.range) {
			const r = item.range;
			lines.push(`Range ${r} m, −2 up to ${2 * r} m, −3 up to ${3 * r} m`);
		} else if (!item.ranged) {
			lines.push(`Reach ${weaponReach(item)} m`);
		}
	}
	if (item.armorClassBonus) lines.push(`Armor class ${signed(item.armorClassBonus)} while equipped`);
	if (item.lockpickBonus) lines.push(`${signed(item.lockpickBonus)} to pick locks while carried`);
	if (item.unlocks) lines.push(item.unlocks === 'any' ? 'Opens any lock' : 'A key: opens a lock somewhere');
	lines.push(`Weight ${item.weight} lb${item.quantity > 1 ? ' each' : ''}`);
	if (item.price !== undefined) lines.push(`Worth about ${item.price} gold`);
	return lines;
}

function signed(n: number): string {
	return n < 0 ? `−${-n}` : `+${n}`;
}
