import type { Character, Inventory, Item } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { armorRules, strongEnough } from './armor';
import { checkOpportunityAttack } from './attack';
import { findCharacter, spendQuickActionTime, updateCharacter, type GameState } from './game';
import { isWeapon } from './inventory';
import { activeId } from './turns';

// The owner's inventory rearranged, with the item just put in a slot if any. An item that asks for more
// Strength than the owner has, e.g. chain mail, is refused. Equipping a weapon is a quick
// action, so only on the owner's own turn; anything else is free. Equipping anything within an enemy's reach
// gives it an opportunity attack first, which may drop the owner before the item is in place
export function equipItem(
	state: GameState,
	owner: Character,
	inventory: Inventory,
	equipped?: Item
): GameState {
	if (!equipped) return updateInventory(state, owner, inventory);

	if (!strongEnough(owner, equipped)) {
		log({ type: 'tooWeakToEquip', actor: owner, item: equipped, strength: armorRules(equipped)?.minStrength ?? 0 });
		return state;
	}

	if (isWeapon(equipped)) {
		if (!checkOwnTurn(state, owner)) return state;
		const spent = spendQuickActionTime(state, owner, 'equip a weapon');
		if (!spent) return state;
		state = spent;
	}

	const { state: struck, fatal } = checkOpportunityAttack(state, owner);
	if (fatal) return struck;

	log({ type: 'equipped', actor: owner, item: equipped });
	return updateInventory(struck, owner, inventory);
}

// Whether it is the owner's turn; logged when it is not
export function checkOwnTurn(state: GameState, owner: Character): boolean {
	if (activeId(state.turns) === owner.id) return true;
	log({ type: 'notOwnTurn', actor: owner });
	return false;
}

// Kept on the owner as it is now, e.g. after taking damage
export function updateInventory(state: GameState, owner: Character, inventory: Inventory): GameState {
	return updateCharacter(state, { ...findCharacter(state, owner.id), inventory });
}
