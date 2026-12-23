import { characterRadius } from '$lib/engine/characters';
import { pathLength, PIXELS_PER_METER, truncatePath } from '$lib/engine/geometry';
import { findPathNextTo } from '$lib/engine/pathfinding';
import { canSeeCharacter } from '$lib/engine/sight';
import type { Character, Point } from '$lib/engine/types';
import { attack } from './attack';
import { areEnemies, areFriends, edgeDistance, heldAttacks, isDead, usableAttacks } from './combat';
import { availableActions, type GameState } from './game';
import { log } from '$lib/controls/gameControls/log/logger';
import { activeId, endTurn } from './turns';
import { movementAvailable, walk } from './move';
import { canCastAt, cast, SPELLS, spellVictims, unusedSpells, type Spell } from './spells';

// Pixels between the points of the way checked for the first one the target can be attacked from
const REACH_STEP = 2;

// What one step of an NPC's turn did, and the path walked (null when it did not move) for the page to animate
export type NpcStep = { state: GameState; path: Point[] | null };

// One action of the NPC's turn: the page calls it again after each step, until the turn passes.
// Only hostile NPCs that have noticed the party fight, and only enemies they can see:
// - the closest enemy in sight is the target; with none in sight, the NPC does nothing
// - it casts a spell at the target if it has one left that can be cast at it: the one that hurts most
// - otherwise it attacks the target if it can
// - otherwise it walks to where it can attack the target (its weapon's reach), if one move gets it
//   there with time left to attack
// - otherwise an aggressive NPC walks towards it with both its moves, a defensive one stays
// When there is nothing left to do, the turn ends
export function npcStep(state: GameState, npc: Character): NpcStep {
	// Only when the NPC has nothing to do: ending the turn writes it in the log
	const stay = () => ({ state: finishTurn(state, npc), path: null });
	if (npc.mood !== 'hostile' || npc.unaware || isDead(npc)) return stay();

	// Without the standard action left, there is no spell to cast and no attack to walk to
	if (!availableActions(state).standard) return stay();

	const target = closestInSight(state, npc);
	if (!target) return stay();

	const spell = spellFor(state, npc, target);
	if (spell) return { state: cast(state, npc, spell, target.position, target), path: null };
	if (heldAttacks(npc).length === 0) return stay();

	if (usableAttacks(state.map, state.characters, npc, target).length > 0) {
		return { state: attack(state, npc, target), path: null };
	}

	const way = routeToReach(state, npc, target);
	if (!way) return stay();
	const { route, short } = way;
	const meters = pathLength(npc.position, route) / PIXELS_PER_METER;
	if (!canMoveAndAttack(state, npc, meters) && npc.attitude !== 'aggressive') return stay();

	const left = movementAvailable(state, npc);
	const result = walk(state, npc, route, left, target.position, target.name, short);
	if (!result.path) return stay();
	return result;
}

// Ends the NPC's turn, unless it is no longer its turn (e.g. it died to an opportunity attack)
function finishTurn(state: GameState, npc: Character): GameState {
	if (activeId(state.turns) !== npc.id) return state;
	log({ type: 'turnEnded', actor: npc });
	return { ...state, turns: endTurn(state.turns, state.characters) };
}

// The spell the NPC casts at the target now, if any: of those not yet cast that reach it, the one that hurts most
// on average. Never one that would catch a friend of the NPC in its area
function spellFor(state: GameState, npc: Character, target: Character): Spell | undefined {
	return unusedSpells(npc)
		.filter(
			(spell) =>
				canCastAt(state, npc, spell, target) &&
				!spellVictims(state, npc, spell, target.position).some((c) => areFriends(npc, c))
		)
		.sort((a, b) => averageDamage(b) - averageDamage(a))[0];
}

function averageDamage(spell: Spell): number {
	const { dice, bonus } = SPELLS[spell].damage;
	return dice.reduce((sum, d) => sum + (d.count * (d.sides + 1)) / 2, bonus);
}

// The closest living enemy the NPC can see
function closestInSight(state: GameState, npc: Character): Character | undefined {
	return state.characters
		.filter((c) => !isDead(c) && areEnemies(npc, c) && canSeeCharacter(state.map, npc, c))
		.sort((a, b) => edgeDistance(npc, a) - edgeDistance(npc, b))[0];
}

// Whether one move of the given meters leaves the NPC time to attack: a move that needs
// the standard block does not
function canMoveAndAttack(state: GameState, npc: Character, meters: number): boolean {
	if (state.turns.movement <= 0 && !availableActions(state).move) return false;
	return meters <= movementAvailable(state, npc);
}

// The way towards the target, cut where the NPC can first attack it: at its weapon's reach rather than
// next to it (short). Null when there is no way
function routeToReach(
	state: GameState,
	npc: Character,
	target: Character
): { route: Point[]; short: boolean } | null {
	// The same way move() finds next to a character
	const route = findPathNextTo(state.map, state.characters, npc, {
		center: target.position,
		radius: characterRadius(target)
	});
	if (!route) return null;
	const length = pathLength(npc.position, route);
	for (let walked = REACH_STEP; walked < length; walked += REACH_STEP) {
		const cut = truncatePath(npc.position, route, walked);
		const there = { ...npc, position: cut[cut.length - 1] };
		if (usableAttacks(state.map, state.characters, there, target).length > 0) {
			return { route: cut, short: true };
		}
	}
	return { route, short: false };
}
