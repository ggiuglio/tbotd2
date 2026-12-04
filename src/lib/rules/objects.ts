import { characterRadius } from '$lib/engine/characters';
import { distance } from '$lib/engine/geometry';
import type {
	Character,
	Discovery,
	EquipmentSlot,
	Item,
	ObjectAction,
	RoundObject
} from '$lib/engine/types';
import { log } from '$lib/log/logger';
import { abilityCheck } from './checks';
import { findCharacter, spendActionTime, spendQuickActionTime, updateCharacter, type GameState } from './game';
import { addItem, removeItem, unequip } from './inventory';

// What an action on an object did: the new state, and whether it was carried out
export type ObjectResult = { state: GameState; done: boolean };

// How far from its edge a character can reach into an object
const REACH = 10;

export function inReach(character: Character, obj: RoundObject): boolean {
	return distance(character.position, obj.center) - obj.radius - characterRadius(character) <= REACH;
}

// Every action on an object needs it within reach; logged when it is not
export function checkReach(actor: Character, obj: RoundObject): boolean {
	if (inReach(actor, obj)) return true;
	log({ type: 'outOfReach', actor, object: obj });
	return false;
}

// A standard action: a Wisdom check against the trap's DC. Without a trap there is nothing to find,
// and the log cannot tell the two apart. Parked: no object has a trap yet, and a found or missed trap
// has no effect
export function searchForTraps(state: GameState, actor: Character, obj: RoundObject): ObjectResult {
	return search(state, actor, obj, obj.trap, 'wis', 'trap');
}

// A standard action: an Intelligence check against the DC of what the object hides
export function inspect(state: GameState, actor: Character, obj: RoundObject): ObjectResult {
	return search(state, actor, obj, obj.secret, 'int', 'secret');
}

function search(
	state: GameState,
	actor: Character,
	obj: RoundObject,
	hidden: Discovery | undefined,
	ability: 'wis' | 'int',
	kind: 'trap' | 'secret'
): ObjectResult {
	if (!checkReach(actor, obj)) return { state, done: false };
	const spent = spendActionTime(state, actor, 'standard', 'search');
	if (!spent) return { state, done: false };
	const found = hidden && abilityCheck(actor, ability, hidden.dc).success ? hidden : undefined;
	log({ type: 'searched', actor, object: obj, kind, found });
	return { state: spent, done: true };
}

// A quick action: the object's contents and the actor's inventory are shown side by side
export function open(state: GameState, actor: Character, obj: RoundObject): ObjectResult {
	if (!obj.openable || !checkReach(actor, obj)) return { state, done: false };
	const spent = spendQuickActionTime(state, actor, 'open it');
	if (!spent) return { state, done: false };
	log({ type: 'opened', actor, object: obj });
	return { state: spent, done: true };
}

// Takes no time: the log tells what happens
export function doObjectAction(
	state: GameState,
	actor: Character,
	obj: RoundObject,
	action: ObjectAction
): ObjectResult {
	if (!checkReach(actor, obj)) return { state, done: false };
	log({ type: 'objectAction', actor, object: obj, action });
	return { state, done: true };
}

// Moves a whole stack from the container into the taker's carried items. Takes no time
export function takeItem(
	state: GameState,
	taker: Character,
	containerId: string,
	itemId: string
): GameState {
	const obj = findObject(state, containerId);
	if (!checkReach(taker, obj)) return state;
	const item = obj.contents?.find((i) => i.id === itemId);
	if (!item) {
		log({ type: 'itemGone', actor: taker });
		return state;
	}
	state = updateObject(state, { ...obj, contents: obj.contents?.filter((i) => i !== item) });
	const current = findCharacter(state, taker.id);
	log({ type: 'took', actor: taker, item, object: obj });
	return updateCharacter(state, { ...current, inventory: addItem(current.inventory, item) });
}

// Moves a whole stack from the owner into the container, unequipping it first when it is in a slot.
// Takes no time
export function putItem(
	state: GameState,
	owner: Character,
	containerId: string,
	item: Item,
	slot?: EquipmentSlot
): GameState {
	const obj = findObject(state, containerId);
	if (!checkReach(owner, obj)) return state;
	const current = findCharacter(state, owner.id);
	const inventory = slot ? unequip(current.inventory, slot) : current.inventory;
	const stack = inventory.carried.find((i) => i.id === item.id);
	if (!stack) return state;
	state = updateCharacter(state, { ...current, inventory: removeItem(inventory, stack.id) });
	log({ type: 'stored', actor: owner, item: stack, object: obj });
	return updateObject(state, { ...obj, contents: mergeInto(obj.contents ?? [], stack) });
}

export function findObject(state: GameState, id: string): RoundObject {
	const obj = state.map.objects.find((o) => o.id === id);
	if (!obj) throw new Error(`No object ${id}`);
	return obj;
}

function updateObject(state: GameState, obj: RoundObject): GameState {
	return {
		...state,
		map: { ...state.map, objects: state.map.objects.map((o) => (o.id === obj.id ? obj : o)) }
	};
}

// Merges the item into a stack with the same id
function mergeInto(items: Item[], item: Item): Item[] {
	const stack = items.find((i) => i.id === item.id);
	if (!stack) return [...items, item];
	return items.map((i) => (i === stack ? { ...i, quantity: i.quantity + item.quantity } : i));
}
