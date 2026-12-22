import { characterRadius } from '$lib/engine/characters';
import { distance } from '$lib/engine/geometry';
import type { Character, EquipmentSlot, Item } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { REACH } from './characters';
import { findCharacter, spendQuickActionTime, updateCharacter, type GameState } from './game';
import { addItem, isGold, removeItem, unequip } from './inventory';

// What an action on a body did: the new state, and whether it was carried out
export type LootResult = { state: GameState; done: boolean };

// Everything a body has on it, equipped first with its slot; a two-handed weapon is listed once
export function bodyItems(body: Character): { item: Item; slot?: EquipmentSlot }[] {
	const equipped = new Map<Item, EquipmentSlot>();
	for (const [slot, item] of Object.entries(body.inventory.equipped)) {
		if (item && !equipped.has(item)) equipped.set(item, slot as EquipmentSlot);
	}
	return [
		...[...equipped].map(([item, slot]) => ({ item, slot })),
		...body.inventory.carried.map((item) => ({ item }))
	];
}

// A body is reached like an object: up to REACH from the actor's edge to the body's
export function inReachOfBody(actor: Character, body: Character): boolean {
	return distance(actor.position, body.position) - characterRadius(actor) - characterRadius(body) <= REACH;
}

// Only dead characters can be searched, and only within reach, the same as an object; logged when they cannot
export function checkCanLoot(actor: Character, body: Character): boolean {
	if (!body.dead) {
		log({ type: 'notDead', actor, target: body });
		return false;
	}
	if (inReachOfBody(actor, body)) return true;
	log({ type: 'outOfReach', actor, name: `${body.name}'s body` });
	return false;
}

// A quick action, like opening a container: what the body has on it is shown next to the inventory
export function searchBody(state: GameState, actor: Character, body: Character): LootResult {
	if (!checkCanLoot(actor, body)) return { state, done: false };
	const spent = spendQuickActionTime(state, actor, 'search the body');
	if (!spent) return { state, done: false };
	log({ type: 'searchedBody', actor, body });
	return { state: spent, done: true };
}

// Takes a whole stack from the body, unequipping it first when it is worn; gold coins go to the gold.
// Takes no time
export function takeFromBody(
	state: GameState,
	looter: Character,
	bodyId: string,
	itemId: string
): GameState {
	const body = findCharacter(state, bodyId);
	if (!checkCanLoot(looter, body)) return state;
	const found = bodyItems(body).find(({ item }) => item.id === itemId);
	if (!found) {
		log({ type: 'itemGone', actor: looter });
		return state;
	}
	const inventory = found.slot ? unequip(body.inventory, found.slot) : body.inventory;
	const stack = inventory.carried.find((i) => i.id === itemId);
	if (!stack) return state;
	state = updateCharacter(state, { ...body, inventory: removeItem(inventory, stack.id) });
	log({ type: 'tookFromBody', actor: looter, item: stack, body });
	const current = findCharacter(state, looter.id);
	if (isGold(stack)) return updateCharacter(state, { ...current, gold: current.gold + stack.quantity });
	return updateCharacter(state, { ...current, inventory: addItem(current.inventory, stack) });
}

// Takes all the body's gold. Takes no time
export function takeGold(state: GameState, looter: Character, bodyId: string): GameState {
	const body = findCharacter(state, bodyId);
	if (!checkCanLoot(looter, body) || body.gold <= 0) return state;
	state = updateCharacter(state, { ...body, gold: 0 });
	log({ type: 'tookGold', actor: looter, gold: body.gold, body });
	const current = findCharacter(state, looter.id);
	return updateCharacter(state, { ...current, gold: current.gold + body.gold });
}
