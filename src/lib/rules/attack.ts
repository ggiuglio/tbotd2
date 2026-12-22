import type { Character } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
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
		const hit = checkHit(attacker, victim, attack, opportunity);
		// An attacked NPC turns hostile, hit or miss
		state = turnHostile(state, victimId);
		if (!hit.success) continue;
		state = provoke(state, victimId);
		state = calculateDamage(state, attacker, victimId, attack);
		state = checkVictimDead(state, victimId);
	}
	return state;
}

// An NPC turns hostile; party members have no mood to change
function turnHostile(state: GameState, victimId: string): GameState {
	const victim = findCharacter(state, victimId);
	return updateCharacter(state, { ...victim, mood: victim.mood && 'hostile' });
}

// What being hit does to an NPC's temper, e.g. by a spell that cannot miss: it turns hostile and aggressive
export function angerVictim(state: GameState, victimId: string): GameState {
	return provoke(turnHostile(state, victimId), victimId);
}

// A hit NPC that was not aggressive becomes so: it goes after its enemies, see npcStep()
function provoke(state: GameState, victimId: string): GameState {
	const victim = findCharacter(state, victimId);
	if (victim.type !== 'PNG' || victim.attitude === 'aggressive') return state;
	return updateCharacter(state, { ...victim, attitude: 'aggressive' });
}

// d20 + attack bonus (range and cover penalties included) against the victim's AC
export function checkHit(
	attacker: Character,
	victim: Character,
	attack: AimedAttack,
	opportunity: boolean
): CheckResult {
	const result = check(attack.bonus, armorClass(victim), 'AC');
	log({ type: 'attackRolled', actor: attacker, target: victim, attack, check: result, opportunity });
	return result;
}

// The weapon dice + the damage bonus, never below 0, taken off the victim's HP
export function calculateDamage(
	state: GameState,
	attacker: Character,
	victimId: string,
	attack: AimedAttack
): GameState {
	const victim = findCharacter(state, victimId);
	const dice = attack.weapon.damage;
	const damage = Math.max(0, (dice ? roll(dice.count, dice.sides) : 0) + attack.damageBonus);
	return dealDamage(state, attacker, victim, damage);
}

// Takes the damage off the victim's HP, never below 0
export function dealDamage(
	state: GameState,
	attacker: Character,
	victim: Character,
	damage: number
): GameState {
	const hp = { ...victim.hp, current: Math.max(0, victim.hp.current - damage) };
	log({ type: 'damaged', actor: attacker, target: victim, damage, hp });
	return updateCharacter(state, { ...victim, hp });
}

// At 0 HP the victim dies: the body stays where it fell, out of the turn order
export function checkVictimDead(state: GameState, victimId: string): GameState {
	const victim = findCharacter(state, victimId);
	if (victim.dead || victim.hp.current > 0) return state;
	log({ type: 'died', actor: victim });
	return {
		...updateCharacter(state, { ...victim, dead: true }),
		turns: removeFromTurns(state.turns, victimId)
	};
}
