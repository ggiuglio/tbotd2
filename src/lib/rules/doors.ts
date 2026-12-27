import { characterRadius } from '$lib/engine/characters';
import { pointSegmentDistance } from '$lib/engine/geometry';
import type { Character, Door, DoorState, Item } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { checkOpportunityAttack } from './attack';
import { abilityModifier, REACH } from './characters';
import { abilityCheck, check as checkAgainst } from './checks';
import { featLockpickBonus } from './feats';
import { inStealth } from './stealth';
import { inCombat } from './combat';
import { watchParty } from './band';
import { revealBehind } from './sections';
import { spendActionTime, spendQuickActionTime, type GameState } from './game';

// What an action on a door did: the new state, and whether it was carried out
export type DoorResult = { state: GameState; done: boolean };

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
	return { state: setDoorState(spent, actor, door, 'open'), done: true };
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
	return { state: setDoorState(spent, actor, door, 'closed'), done: true };
}

// Going through a door that leads to another level takes the whole party there: returns the id of that level,
// or undefined when the actor cannot leave. The door must be within reach and not locked, nobody leaves
// in the middle of a fight (enemies that have not noticed the party are no fight) but through a way of escape, and not without what the door requires. Loading the level is up to the caller,
// see loadMap()
export function leaveThrough(state: GameState, actor: Character, door: Door): string | undefined {
	if (!door.leadsTo || door.state === 'locked' || !checkReach(actor, door)) return undefined;
	if (!door.escape && inCombat(state.map, state.characters) && !inStealth(state.map, state.characters)) {
		log({ type: 'cannotLeave', actor, door });
		return undefined;
	}
	const { requires } = door;
	const party = state.characters.filter((c) => c.type === 'PG' && !c.dead);
	const item = requires?.item;
	if (requires && !(item && party.some((c) => carries(c, item)))) {
		const refuser = party.find((c) => c.id === requires.by) ?? actor;
		log({ type: 'refusedToLeave', actor: refuser, refusal: requires.refusal });
		return undefined;
	}
	return door.leadsTo;
}

// Whether the character has an item with this id, held, worn or carried
export function carries(character: Character, itemId: string): boolean {
	const { equipped, carried } = character.inventory;
	return [...Object.values(equipped), ...carried].some((i) => i?.id === itemId);
}

// The actor's items that can unlock some door: keys and skeleton keys
export function keys(actor: Character): Item[] {
	const { equipped, carried } = actor.inventory;
	return [...new Set([...Object.values(equipped), ...carried])].filter((i) => i.unlocks);
}

// Whether the key opens the lock of the door or container with this id
export function fits(key: Item, lock: { id: string }): boolean {
	return key.unlocks === 'any' || (key.unlocks?.includes(lock.id) ?? false);
}

// The best lockpicking bonus of the tools the actor has, 0 without any
export function lockpickBonus(actor: Character): number {
	const { equipped, carried } = actor.inventory;
	return Math.max(0, ...[...Object.values(equipped), ...carried].map((i) => i.lockpickBonus ?? 0));
}

// A quick action: a key that fits unlocks the door and opens it straight away
export function unlockWithKey(state: GameState, actor: Character, door: Door, key: Item): DoorResult {
	if (door.state !== 'locked' || door.noLock || !checkReach(actor, door)) return { state, done: false };
	const spent = spendQuickActionTime(state, actor, 'unlock the door');
	if (!spent) return { state, done: false };
	const fit = fits(key, door);
	log({ type: 'keyTried', actor, door, key, fits: fit });
	return { state: fit ? setDoorState(spent, actor, door, 'open') : spent, done: fit };
}

// A standard action: a Dexterity check against the lock, helped by lockpicking tools and feats; on a success the door opens.
// Picking a lock within an enemy's reach gives it an opportunity attack first, which may drop the actor
export function pickLock(state: GameState, actor: Character, door: Door): DoorResult {
	if (door.state !== 'locked' || door.noLock || !checkReach(actor, door)) return { state, done: false };
	const spent = spendActionTime(state, actor, 'standard', 'pick the lock');
	if (!spent) return { state, done: false };
	const { state: struck, fatal } = checkOpportunityAttack(spent, actor);
	if (fatal) return { state: struck, done: false };
	const modifier = abilityModifier(actor.abilities.dex) + lockpickBonus(actor) + featLockpickBonus(actor);
	const check = checkAgainst(modifier, door.lockDC ?? DEFAULT_LOCK_DC, 'DC');
	log({ type: 'lockPicked', actor, door, check });
	return { state: check.success ? setDoorState(struck, actor, door, 'open') : struck, done: check.success };
}

// A standard action: a hard Strength check; on a success the door is broken open for good
export function breakDoor(state: GameState, actor: Character, door: Door): DoorResult {
	if (door.state !== 'locked' || !checkReach(actor, door)) return { state, done: false };
	const spent = spendActionTime(state, actor, 'standard', 'break the door');
	if (!spent) return { state, done: false };
	const check = abilityCheck(actor, 'str', door.breakDC ?? DEFAULT_BREAK_DC);
	log({ type: 'doorBroken', actor, door, check });
	return { state: check.success ? setDoorState(spent, actor, door, 'broken') : spent, done: check.success };
}

// Opening it, by any means, may reveal the sections behind it
function setDoorState(
	state: GameState,
	actor: Character,
	door: Door,
	doorState: DoorState
): GameState {
	state = {
		...state,
		map: {
			...state.map,
			doors: state.map.doors.map((d) => (d.id === door.id ? { ...d, state: doorState } : d))
		}
	};
	if (doorState === 'closed' || doorState === 'locked') return state;
	// Those keeping the party in see the door of the place open
	return watchParty(revealBehind(state, actor, door), { by: actor, door });
}
