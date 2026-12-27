import { characterRadius, isAsleep, isUnaware, viewCone } from '$lib/engine/characters';
import { distance, inCone, pathLength, PIXELS_PER_METER, truncatePath } from '$lib/engine/geometry';
import { isRevealedAt } from '$lib/engine/sections';
import { wallBetween } from '$lib/engine/sight';
import type { Character, GameMap, Point } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { areEnemies } from './teams';
import { findCharacter, updateCharacter, type GameState } from './game';
import type { CheckResult } from './checks';
import { d20 } from './dice';
import { skillBonus } from './skills';

// The stealth check of a move an unaware NPC could see: harder when the move crosses the cone of its view
export const STEALTH_DC = 10;
export const STEALTH_DC_IN_VIEW = 16;

// Pixels between the points of a move checked against the views of the NPCs
const SNEAK_STEP = 4;

// The NPCs in play that have not noticed the party and could: hostile, alive, awake and in a revealed section
export function unawareNpcs(map: GameMap, characters: Character[]): Character[] {
	return characters.filter((c) => isUnaware(c) && !isAsleep(c) && isRevealedAt(map, c.position));
}

// The stealth state: there are hostile NPCs in play, and none of them has noticed the party or is awake to.
// Turns and time count as in combat, but the NPCs let theirs pass
export function inStealth(map: GameMap, characters: Character[]): boolean {
	const hostile = characters.filter(
		(c) => c.type === 'PNG' && c.mood === 'hostile' && !c.dead && isRevealedAt(map, c.position)
	);
	return hostile.length > 0 && hostile.every((c) => isUnaware(c) || isAsleep(c));
}

// Distance helps: for every so many meters between the mover and the NPC (edge to edge), a bonus to the check
const DISTANCE_STEP = 9;
const DISTANCE_BONUS = 2;

// What the NPC makes of the move: the difficulty of the stealth check for it not to notice,
// STEALTH_DC_IN_VIEW when any of the move crosses the cone of its view and STEALTH_DC otherwise, and the bonus
// for the distance, counted where the mover comes closest in its sight. Null when a wall hides all of the move:
// no check then
function watch(
	map: GameMap,
	npc: Character,
	mover: Character,
	start: Point,
	path: Point[]
): { dc: number; distanceBonus: number } | null {
	const cone = viewCone(npc);
	const radius = characterRadius(mover);
	const total = pathLength(start, path);
	let dc: number | null = null;
	let closest = Infinity;
	for (let travelled = 0; ; travelled += SNEAK_STEP) {
		const step = Math.min(travelled, total);
		const at = step === 0 ? start : truncatePath(start, path, step).at(-1)!;
		if (!wallBetween(map, npc.position, at)) {
			dc = dc === STEALTH_DC_IN_VIEW || inCone(cone, at, radius) ? STEALTH_DC_IN_VIEW : STEALTH_DC;
			closest = Math.min(closest, distance(npc.position, at) - characterRadius(npc) - radius);
		}
		if (step === total) break;
	}
	if (dc === null) return null;
	const meters = Math.max(0, closest) / PIXELS_PER_METER;
	return { dc, distanceBonus: Math.floor(meters / DISTANCE_STEP) * DISTANCE_BONUS };
}

// A party member has walked the path from where it started: a stealth check against each unaware enemy
// that could see the move, with a bonus for the distance from it. Those whose difficulty it does not reach
// notice the party.
// One check for each action spent on moving (the move action, or the standard one, so two a round at most): the walk
// that starts the action rolls the die, and the walks that go on with the same action keep the roll without
// another check, unless it falls short of what they meet
export function sneak(state: GameState, mover: Character, start: Point, path: Point[], newAction: boolean): GameState {
	if (mover.type !== 'PG') return state;
	if (newAction) state = { ...state, turns: { ...state.turns, stealthRoll: undefined } };
	const watchers = unawareNpcs(state.map, state.characters).flatMap((npc) => {
		if (!areEnemies(npc, mover)) return [];
		const watched = watch(state.map, npc, mover, start, path);
		return watched ? [{ npc, ...watched }] : [];
	});
	if (watchers.length === 0) return state;
	const kept = state.turns.stealthRoll;
	const rolled = kept ?? d20();
	state = { ...state, turns: { ...state.turns, stealthRoll: rolled } };
	const skill = skillBonus(mover, 'stealth');
	for (const { npc, dc, distanceBonus } of watchers) {
		const modifier = skill + distanceBonus;
		const total = rolled + modifier;
		const check: CheckResult = { roll: rolled, modifier, total, dc, against: 'DC', success: total >= dc };
		// Walking on with the same action is no new check: the roll stands, and is only heard of again
		// if it no longer is enough, e.g. as the mover walks into a view
		if (kept !== undefined && check.success) continue;
		log({
			type: 'stealthCheck',
			actor: mover,
			npc,
			check,
			inView: dc === STEALTH_DC_IN_VIEW,
			distanceBonus,
			kept: kept !== undefined
		});
		if (!check.success) state = notice(state, npc.id, mover);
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
