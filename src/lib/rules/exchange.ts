import type { Character, EquipmentSlot } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { inCombat } from './combat';
import { findCharacter, updateCharacter, type GameState } from './game';
import { addItem, removeItem, unequip } from './inventory';
import { inReachOfBody } from './loot';

// Party members pass things and gold to one another. It takes no time. Outside combat they can from anywhere on the
// map, as they would walk up to each other; in combat only within reach, as of an object

// The living party members the character can exchange with: the others
export function companions(state: GameState, character: Character): Character[] {
	return state.characters.filter((c) => c.type === 'PG' && !c.dead && c.id !== character.id);
}

// Both alive and in the party, and close enough in combat; logged when they are too far
export function checkCanExchange(state: GameState, from: Character, to: Character): boolean {
	if (from.id === to.id || from.type !== 'PG' || to.type !== 'PG' || from.dead || to.dead) return false;
	if (!inCombat(state.map, state.characters) || inReachOfBody(from, to)) return true;
	log({ type: 'outOfReach', actor: from, name: to.name });
	return false;
}

// A whole stack goes from one party member to the other, unequipped first when it is in a slot
export function handOver(
	state: GameState,
	giver: Character,
	receiverId: string,
	itemId: string,
	slot?: EquipmentSlot
): GameState {
	const from = findCharacter(state, giver.id);
	const to = findCharacter(state, receiverId);
	if (!checkCanExchange(state, from, to)) return state;
	const inventory = slot ? unequip(from.inventory, slot) : from.inventory;
	const stack = inventory.carried.find((i) => i.id === itemId);
	if (!stack) {
		log({ type: 'itemGone', actor: to });
		return state;
	}
	state = updateCharacter(state, { ...from, inventory: removeItem(inventory, stack.id) });
	state = updateCharacter(state, { ...to, inventory: addItem(to.inventory, stack) });
	log({ type: 'handedOver', actor: from, item: stack, to });
	return state;
}

// Gold coins go from one party member to the other: as many as asked for, or all the giver has when it has fewer
export function handOverGold(state: GameState, giver: Character, receiverId: string, amount: number): GameState {
	const from = findCharacter(state, giver.id);
	const to = findCharacter(state, receiverId);
	const gold = Math.min(Math.floor(amount), from.gold);
	if (!(gold > 0) || !checkCanExchange(state, from, to)) return state;
	state = updateCharacter(state, { ...from, gold: from.gold - gold });
	state = updateCharacter(state, { ...to, gold: to.gold + gold });
	log({ type: 'gaveGold', actor: from, gold, to });
	return state;
}
