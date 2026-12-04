import { characterRadius } from '$lib/engine/characters';
import { pointSegmentDistance } from '$lib/engine/geometry';
import type { Character, Door, DoorState, Item } from '$lib/engine/types';
import { log } from '$lib/log/logger';
import { checkOpportunityAttack } from './attack';
import { abilityCheck } from './checks';
import { spendActionTime, spendQuickActionTime, type GameState } from './game';

// What an action on a door did: the new state, and whether it was carried out
export type DoorResult = { state: GameState; done: boolean };

// How far from its edge a character can reach a door
const REACH = 10;

// Picking a lock takes a Dexterity check, breaking a door a hard Strength check
const DEFAULT_LOCK_DC = 15;
const DEFAULT_BREAK_DC = 20;

export function inReachOfDoor(character: Character, door: Door): boolean {
	return pointSegmentDistance(character.position, door.from, door.to) - characterRadius(character) <= REACH;
}

// Every action on a door needs it within reach; logged when it is not
function checkReach(actor: Character, door: Door): boolean {
	if (inReachOfDoor(actor, door)) return true;
	log({ type: 'outOfReach', actor, name: door.description });
	return false;
}

// A quick action
export function openDoor(state: GameState, actor: Character, door: Door): DoorResult {
	if (door.state !== 'closed' || !checkReach(actor, door)) return { state, done: false };
	const spent = spendQuickActionTime(state, actor, 'open the door');
	if (!spent) return { state, done: false };
	log({ type: 'doorOpened', actor, door });
	return { state: setDoorState(spent, door.id, 'open'), done: true };
}

// A quick action. It cannot be closed with someone standing in the doorway
export function closeDoor(state: GameState, actor: Character, door: Door): DoorResult {
	if (door.state !== 'open' || !checkReach(actor, door)) return { state, done: false };
	const blocker = state.characters.find(
		(c) => !c.dead && pointSegmentDistance(c.position, door.from, door.to) < characterRadius(c)
	);
	if (blocker) {
		log({ type: 'doorBlocked', actor, door, blocker });
		return { state, done: false };
	}
	const spent = spendQuickActionTime(state, actor, 'close the door');
	if (!spent) return { state, done: false };
	log({ type: 'doorClosed', actor, door });
	return { state: setDoorState(spent, door.id, 'closed'), done: true };
}

// The actor's items that can unlock some door: keys and skeleton keys
export function keys(actor: Character): Item[] {
	const { equipped, carried } = actor.inventory;
	return [...new Set([...Object.values(equipped), ...carried])].filter((i) => i.unlocks);
}

function fits(key: Item, door: Door): boolean {
	return key.unlocks === 'any' || (key.unlocks?.includes(door.id) ?? false);
}

// A quick action: a key that fits unlocks the door and opens it straight away
export function unlockWithKey(state: GameState, actor: Character, door: Door, key: Item): DoorResult {
	if (door.state !== 'locked' || !checkReach(actor, door)) return { state, done: false };
	const spent = spendQuickActionTime(state, actor, 'unlock the door');
	if (!spent) return { state, done: false };
	const fit = fits(key, door);
	log({ type: 'keyTried', actor, door, key, fits: fit });
	return { state: fit ? setDoorState(spent, door.id, 'open') : spent, done: fit };
}

// A standard action: a Dexterity check against the lock; on a success the door opens.
// Picking a lock within an enemy's reach gives it an opportunity attack first, which may drop the actor
export function pickLock(state: GameState, actor: Character, door: Door): DoorResult {
	if (door.state !== 'locked' || !checkReach(actor, door)) return { state, done: false };
	const spent = spendActionTime(state, actor, 'standard', 'pick the lock');
	if (!spent) return { state, done: false };
	const { state: struck, fatal } = checkOpportunityAttack(spent, actor);
	if (fatal) return { state: struck, done: false };
	const check = abilityCheck(actor, 'dex', door.lockDC ?? DEFAULT_LOCK_DC);
	log({ type: 'lockPicked', actor, door, check });
	return { state: check.success ? setDoorState(struck, door.id, 'open') : struck, done: check.success };
}

// A standard action: a hard Strength check; on a success the door is broken open for good
export function breakDoor(state: GameState, actor: Character, door: Door): DoorResult {
	if (door.state !== 'locked' || !checkReach(actor, door)) return { state, done: false };
	const spent = spendActionTime(state, actor, 'standard', 'break the door');
	if (!spent) return { state, done: false };
	const check = abilityCheck(actor, 'str', door.breakDC ?? DEFAULT_BREAK_DC);
	log({ type: 'doorBroken', actor, door, check });
	return { state: check.success ? setDoorState(spent, door.id, 'broken') : spent, done: check.success };
}

function setDoorState(state: GameState, id: string, doorState: DoorState): GameState {
	return {
		...state,
		map: {
			...state.map,
			doors: state.map.doors.map((d) => (d.id === id ? { ...d, state: doorState } : d))
		}
	};
}
