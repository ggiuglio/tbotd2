import { characterRadius } from '$lib/engine/characters';
import { shapeGap } from '$lib/engine/geometry';
import type {
	Character,
	Discovery,
	Door,
	EquipmentSlot,
	Item,
	ObjectAction,
	MapObject
} from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { checkOpportunityAttack } from './attack';
import { REACH } from './characters';
import { abilityCheck } from './checks';
import { findCharacter, spendActionTime, spendQuickActionTime, updateCharacter, type GameState } from './game';
import { carries, fits, keys } from './doors';
import { addItem, isGold, removeItem, unequip } from './inventory';

// What an action on an object did: the new state, and whether it was carried out
export type ObjectResult = { state: GameState; done: boolean };

export function inReach(character: Character, obj: MapObject): boolean {
	return shapeGap(obj, character.position) - characterRadius(character) <= REACH;
}

// Every action on an object needs it within reach; logged when it is not
export function checkReach(actor: Character, obj: MapObject): boolean {
	if (inReach(actor, obj)) return true;
	log({ type: 'outOfReach', actor, name: obj.description });
	return false;
}

// A standard action: a Wisdom check against the trap's DC. Without a trap there is nothing to find,
// and the log cannot tell the two apart. Searching within an enemy's reach gives it an opportunity attack
// first, which may drop the actor. Parked: no object has a trap yet, and a found or missed trap has no effect
export function searchForTraps(state: GameState, actor: Character, obj: MapObject): ObjectResult {
	return search(state, actor, obj, obj.trap, 'wis', 'trap', true);
}

// A standard action: an Intelligence check against the DC of what the object hides
export function inspect(state: GameState, actor: Character, obj: MapObject): ObjectResult {
	return search(state, actor, obj, obj.secret, 'int', 'secret', false);
}

function search(
	state: GameState,
	actor: Character,
	obj: MapObject,
	hidden: Discovery | undefined,
	ability: 'wis' | 'int',
	kind: 'trap' | 'secret',
	givesOpportunity: boolean
): ObjectResult {
	if (!checkReach(actor, obj)) return { state, done: false };
	const spent = spendActionTime(state, actor, 'standard', 'search');
	if (!spent) return { state, done: false };
	state = spent;
	if (givesOpportunity) {
		const { state: struck, fatal } = checkOpportunityAttack(state, actor);
		if (fatal) return { state: struck, done: false };
		state = struck;
	}
	const found = hidden && abilityCheck(actor, ability, hidden.dc).success ? hidden : undefined;
	log({ type: 'searched', actor, object: obj, kind, found });
	if (found?.items?.length) state = revealItems(state, actor, obj, found);
	if (found?.door) state = revealDoor(state, obj, found.door);
	return { state, done: true };
}

// A hidden way found becomes a door of the map, to go through from then on; it is found only once
function revealDoor(state: GameState, obj: MapObject, door: Door): GameState {
	const current = findObject(state, obj.id);
	state = updateObject(state, { ...current, secret: current.secret && { ...current.secret, door: undefined } });
	if (state.map.doors.some((d) => d.id === door.id)) return state;
	return { ...state, map: { ...state.map, doors: [...state.map.doors, door] } };
}

// Found hidden items go into the object's contents, which can then be opened; they are found only once
function revealItems(
	state: GameState,
	actor: Character,
	obj: MapObject,
	found: Discovery
): GameState {
	const current = findObject(state, obj.id);
	const contents = (found.items ?? []).reduce(mergeInto, current.contents ?? []);
	const secret = current.secret && { ...current.secret, items: undefined };
	log({ type: 'revealed', actor, object: current, items: found.items ?? [] });
	return updateObject(state, { ...current, openable: true, contents, secret });
}

// A quick action: the object's contents and the actor's inventory are shown side by side.
// A locked one needs a key that fits among the actor's things, which unlocks it for good
export function open(state: GameState, actor: Character, obj: MapObject): ObjectResult {
	if (!obj.openable || !checkReach(actor, obj)) return { state, done: false };
	const key = obj.locked ? keys(actor).find((k) => fits(k, obj)) : undefined;
	if (obj.locked && !key) {
		log({ type: 'objectLocked', actor, object: obj });
		return { state, done: false };
	}
	const spent = spendQuickActionTime(state, actor, 'open it');
	if (!spent) return { state, done: false };
	if (key) {
		log({ type: 'objectUnlocked', actor, object: obj, key });
		state = updateObject(spent, { ...findObject(spent, obj.id), locked: false });
	} else state = spent;
	log({ type: 'opened', actor, object: obj });
	return { state, done: true };
}

// Takes no time: the log tells what happens. An action that needs things is refused to an actor who does not
// carry them all; what it gives goes to the actor's inventory
export function doObjectAction(
	state: GameState,
	actor: Character,
	obj: MapObject,
	action: ObjectAction
): ObjectResult {
	if (!checkReach(actor, obj)) return { state, done: false };
	if (action.needs && !action.needs.items.every((id) => carries(actor, id))) {
		log({ type: 'objectActionRefused', actor, refusal: action.needs.refusal });
		return { state, done: false };
	}
	log({ type: 'objectAction', actor, object: obj, action });
	if (action.gives?.length) {
		const current = findCharacter(state, actor.id);
		state = updateCharacter(state, { ...current, inventory: action.gives.reduce(addItem, current.inventory) });
	}
	return { state, done: true };
}

// Moves a whole stack from the container into the taker's carried items, or gold coins into its gold. Takes no time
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
	// Coins go to the purse, not the inventory
	if (isGold(item)) return updateCharacter(state, { ...current, gold: current.gold + item.quantity });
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

export function findObject(state: GameState, id: string): MapObject {
	const obj = state.map.objects.find((o) => o.id === id);
	if (!obj) throw new Error(`No object ${id}`);
	return obj;
}

function updateObject(state: GameState, obj: MapObject): GameState {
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
