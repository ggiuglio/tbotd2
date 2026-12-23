import { characterRadius, isUnaware, viewCone } from '$lib/engine/characters';
import { inCone, pathLength, truncatePath } from '$lib/engine/geometry';
import { isRevealedAt } from '$lib/engine/sections';
import { wallBetween } from '$lib/engine/sight';
import type { Character, GameMap, Point } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { areEnemies } from './combat';
import { findCharacter, updateCharacter, type GameState } from './game';
import type { CheckResult } from './checks';
import { d20 } from './dice';
import { skillBonus } from './skills';

// The stealth check of a move an unaware NPC could see: harder when the move crosses the cone of its view
export const STEALTH_DC = 10;
export const STEALTH_DC_IN_VIEW = 16;

// Pixels between the points of a move checked against the views of the NPCs
const SNEAK_STEP = 4;

// The NPCs in play that have not noticed the party: hostile, alive and in a revealed section
export function unawareNpcs(map: GameMap, characters: Character[]): Character[] {
	return characters.filter((c) => isUnaware(c) && isRevealedAt(map, c.position));
}

// The stealth state: there are hostile NPCs in play, and none of them has noticed the party.
// Turns and time count as in combat, but the NPCs let theirs pass
export function inStealth(map: GameMap, characters: Character[]): boolean {
	const hostile = characters.filter(
		(c) => c.type === 'PNG' && c.mood === 'hostile' && !c.dead && isRevealedAt(map, c.position)
	);
	return hostile.length > 0 && hostile.every(isUnaware);
}

// What the mover must roll on stealth for the NPC not to notice the move: STEALTH_DC_IN_VIEW when any of it
// crosses the cone of the NPC's view, STEALTH_DC otherwise. Null when a wall hides all of it: no check then
function sneakDC(map: GameMap, npc: Character, mover: Character, start: Point, path: Point[]): number | null {
	const cone = viewCone(npc);
	const radius = characterRadius(mover);
	const total = pathLength(start, path);
	let dc: number | null = null;
	for (let travelled = 0; ; travelled += SNEAK_STEP) {
		const step = Math.min(travelled, total);
		const at = step === 0 ? start : truncatePath(start, path, step).at(-1)!;
		if (!wallBetween(map, npc.position, at)) {
			if (inCone(cone, at, radius)) return STEALTH_DC_IN_VIEW;
			dc = STEALTH_DC;
		}
		if (step === total) return dc;
	}
}

// A party member has walked the path from where it started: a stealth check against each unaware enemy
// that could see the move. Those whose difficulty it does not reach notice the party.
// The die is rolled once for each action: a walk that starts a new one (a move action, or the standard action
// spent on moving, so twice a round at most) rolls it, and the walks that go on with the same action keep the roll
export function sneak(state: GameState, mover: Character, start: Point, path: Point[], newAction: boolean): GameState {
	if (mover.type !== 'PG') return state;
	if (newAction) state = { ...state, turns: { ...state.turns, stealthRoll: undefined } };
	const watchers = unawareNpcs(state.map, state.characters).flatMap((npc) => {
		if (!areEnemies(npc, mover)) return [];
		const dc = sneakDC(state.map, npc, mover, start, path);
		return dc === null ? [] : [{ npc, dc }];
	});
	if (watchers.length === 0) return state;
	const hardest = Math.max(...watchers.map((w) => w.dc));
	const kept = state.turns.stealthRoll;
	const rolled = kept ?? d20();
	state = { ...state, turns: { ...state.turns, stealthRoll: rolled } };
	const modifier = skillBonus(mover, 'stealth');
	const total = rolled + modifier;
	const check: CheckResult = { roll: rolled, modifier, total, dc: hardest, against: 'DC', success: total >= hardest };
	log({ type: 'stealthCheck', actor: mover, check, inView: hardest === STEALTH_DC_IN_VIEW, kept: kept !== undefined });
	for (const { npc, dc } of watchers) {
		if (check.total < dc) state = notice(state, npc.id, mover);
	}
	return state;
}

// The NPC is no longer unaware: it has seen the character given, or was hurt. From now on it takes its turns
export function notice(state: GameState, npcId: string, seen?: Character): GameState {
	const npc = findCharacter(state, npcId);
	if (!npc.unaware) return state;
	log({ type: 'noticed', actor: npc, seen });
	return updateCharacter(state, { ...npc, unaware: false });
}
