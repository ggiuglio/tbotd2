import { isAsleep } from '$lib/engine/characters';
import type { Character } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { edgeDistance, weaponReach } from './combat';
import { findCharacter, spendQuickActionTime, updateCharacter, type GameState } from './game';

// Asleep (Character.asleep), a character cannot act: its turns are passed over, it makes no opportunity attacks and
// answers nobody. Attacked, it is caught like one that has not noticed its attacker: easier to hit and hurt twice as
// much, see strike(). It wakes when it takes damage, or when someone next to it wakes it

// Whether the actor can act; logged when it is asleep
export function checkAwake(actor: Character): boolean {
	if (!isAsleep(actor)) return true;
	log({ type: 'asleep', actor });
	return false;
}

// The sleeper is awake from now on, e.g. hurt, or woken by the character given
export function wakeUp(state: GameState, sleeperId: string, by?: Character): GameState {
	const sleeper = findCharacter(state, sleeperId);
	if (!isAsleep(sleeper)) return state;
	log({ type: 'wokeUp', actor: sleeper, by });
	return updateCharacter(state, { ...sleeper, asleep: false });
}

// Whether the actor stands close enough to shake the sleeper awake
export function canWake(actor: Character, sleeper: Character): boolean {
	return edgeDistance(actor, sleeper) <= weaponReach();
}

// A quick action: shaking awake a sleeper within arm's reach. Done when the sleeper was woken
export function wake(state: GameState, actor: Character, sleeper: Character): { state: GameState; done: boolean } {
	const current = findCharacter(state, sleeper.id);
	if (!isAsleep(current)) return { state, done: false };
	if (!canWake(actor, current)) {
		log({ type: 'outOfReach', actor, name: current.name });
		return { state, done: false };
	}
	const spent = spendQuickActionTime(state, actor, 'wake someone');
	if (!spent) return { state, done: false };
	return { state: wakeUp(spent, current.id, actor), done: true };
}
