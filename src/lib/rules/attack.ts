import { isAsleep, isUnaware } from '$lib/engine/characters';
import type { Character } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { turnHostile } from './band';
import { armorClass } from './characters';
import { check, type CheckResult } from './checks';
import {
	heldAttacks,
	isDead,
	opportunityAttacksInPlace,
	usableAttacks,
	type AimedAttack,
	type OpportunityAttack
} from './combat';
import { roll } from './dice';
import { findCharacter, spendActionTime, updateCharacter, type GameState } from './game';
import { wakeUp } from './sleep';
import { notice } from './stealth';
import { recordOpportunityAttack, removeFromTurns } from './turns';

// A standard action: one attack with each held weapon that can hit the victim. Shooting within an enemy's
// reach gives it an opportunity attack first, which may drop the attacker before it shoots
export function attack(state: GameState, attacker: Character, victim: Character): GameState {
	if (victim.dead) {
		log({ type: 'targetDead', actor: attacker, target: victim, action: 'attack' });
		return state;
	}
	if (heldAttacks(attacker).length === 0) {
		log({ type: 'noWeapon', actor: attacker });
		return state;
	}
	const usable = usableAttacks(state.map, state.characters, attacker, victim);
	if (usable.length === 0) {
		log({ type: 'cannotReach', actor: attacker, target: victim });
		return state;
	}

	const spent = spendActionTime(state, attacker, 'standard', 'attack');
	if (!spent) return state;
	state = spent;

	if (usable.some((a) => a.weapon.ranged)) {
		state = checkOpportunityAttack(state, attacker).state;
		if (isDead(findCharacter(state, attacker.id))) return state;
	}

	return strike(state, attacker, victim.id, usable, false);
}

// Enemies given the opportunity strike the target in turn, until it drops; each strike counts towards
// the enemy's opportunity attacks this round. Without opportunities given, they are the ones the target gives
// by acting where it stands (shooting, equipping) within enemy reach.
// Returns the new state, and the opportunity attack that dropped the target if any
export function checkOpportunityAttack(
	state: GameState,
	target: Character,
	opportunities = opportunityAttacksInPlace(
		state.map,
		state.characters,
		target,
		state.turns.opportunityAttacks
	)
): { state: GameState; fatal?: OpportunityAttack } {
	for (const opportunity of opportunities) {
		state = { ...state, turns: recordOpportunityAttack(state.turns, opportunity.attacker.id) };
		state = strike(state, opportunity.attacker, target.id, opportunity.attacks, true);
		if (isDead(findCharacter(state, target.id))) return { state, fatal: opportunity };
	}
	return { state };
}

// Each aimed attack in turn, until the victim drops
function strike(
	state: GameState,
	attacker: Character,
	victimId: string,
	aimed: AimedAttack[],
	opportunity: boolean
): GameState {
	for (const attack of aimed) {
		const victim = findCharacter(state, victimId);
		if (isDead(victim)) break;
		// Caught unaware: easier to hit, and hurt twice as much. The damage makes it aware, so only until the first hit
		// Asleep it is caught the same way, and the damage wakes it
		const unaware = isUnaware(victim) || isAsleep(victim);
		const hit = checkHit(attacker, victim, attack, opportunity, unaware);
		// An NPC attacked by the party turns hostile to it, hit or miss
		if (attacker.type === 'PG') state = turnHostile(state, victimId);
		if (!hit.success) continue;
		state = provoke(state, victimId);
		state = calculateDamage(state, attacker, victimId, attack, unaware);
		state = checkVictimDead(state, victimId);
	}
	return state;
}

// What being hit does to an NPC's temper, e.g. by a spell that cannot miss: it turns aggressive, and hostile
// to the party when the party did it
export function angerVictim(state: GameState, attacker: Character, victimId: string): GameState {
	return provoke(attacker.type === 'PG' ? turnHostile(state, victimId) : state, victimId);
}

// A hit NPC that was not aggressive becomes so: it goes after its enemies, see npcStep()
function provoke(state: GameState, victimId: string): GameState {
	const victim = findCharacter(state, victimId);
	if (victim.type !== 'PNG' || victim.attitude === 'aggressive') return state;
	return updateCharacter(state, { ...victim, attitude: 'aggressive' });
}

// Added to the attack on a victim that has not noticed the party, whose damage is also doubled
const UNAWARE_ATTACK_BONUS = 2;
const UNAWARE_DAMAGE_MULTIPLIER = 2;

// d20 + attack bonus (range and cover penalties included) against the victim's AC, with the bonus
// against an unaware victim
export function checkHit(
	attacker: Character,
	victim: Character,
	attack: AimedAttack,
	opportunity: boolean,
	unaware = false
): CheckResult {
	const unawareBonus = unaware ? UNAWARE_ATTACK_BONUS : 0;
	const result = check(attack.bonus + unawareBonus, armorClass(victim), 'AC');
	log({ type: 'attackRolled', actor: attacker, target: victim, attack, check: result, opportunity, unawareBonus });
	return result;
}

// The weapon dice + the damage bonus, never below 0 and doubled on an unaware victim, taken off the victim's HP
export function calculateDamage(
	state: GameState,
	attacker: Character,
	victimId: string,
	attack: AimedAttack,
	unaware = false
): GameState {
	const victim = findCharacter(state, victimId);
	const dice = attack.weapon.damage;
	const rolled = Math.max(0, (dice ? roll(dice.count, dice.sides) : 0) + attack.damageBonus);
	return dealDamage(state, attacker, victim, unaware ? rolled * UNAWARE_DAMAGE_MULTIPLIER : rolled, unaware);
}

// Takes the damage off the victim's HP, never below 0. Any damage makes an unaware victim notice the party,
// and wakes a sleeping one
export function dealDamage(
	state: GameState,
	attacker: Character,
	victim: Character,
	damage: number,
	doubled = false
): GameState {
	const hp = { ...victim.hp, current: Math.max(0, victim.hp.current - damage) };
	log({ type: 'damaged', actor: attacker, target: victim, damage, hp, doubled });
	state = updateCharacter(state, { ...victim, hp });
	return damage > 0 && hp.current > 0 ? wakeUp(notice(state, victim.id), victim.id) : state;
}

// At 0 HP the victim dies: the body stays where it fell, out of the turn order
export function checkVictimDead(state: GameState, victimId: string): GameState {
	const victim = findCharacter(state, victimId);
	if (victim.dead || victim.hp.current > 0) return state;
	log({ type: 'died', actor: victim });
	return {
		...updateCharacter(state, { ...victim, dead: true }),
		turns: removeFromTurns(state.turns, victimId, state.characters)
	};
}
