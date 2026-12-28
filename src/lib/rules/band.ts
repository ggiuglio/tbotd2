import { isAsleep } from '$lib/engine/characters';
import { canSeeCharacter } from '$lib/engine/sight';
import type { Character } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { findCharacter, type GameState } from './game';

// An NPC turns hostile to the party, e.g. attacked by it or by an event of the map, and the living NPCs of its band with it (see Character.band),
// wherever they are: those in sections not yet revealed are found hostile there. One already hostile raises no
// alarm, so the others of its band talked round since stay as they are. Party members have no mood to change.
// The band that stands up for it (see Character.guardedBy) turns hostile as well, but only when one of them sees it
// happen: a living one, awake, with no wall or closed door between it and the NPC. Out of their sight, e.g. in a
// back alley, nobody comes
export function turnHostile(state: GameState, npcId: string): GameState {
	const npc = findCharacter(state, npcId);
	if (!npc.mood || npc.mood === 'hostile') return state;
	const guards = npc.guardedBy !== undefined && npc.guardedBy !== npc.band && seenBy(state, npc, npc.guardedBy);
	const others = state.characters.filter(
		(c) =>
			c.id !== npc.id &&
			c.band !== undefined &&
			(c.band === npc.band || (guards && c.band === npc.guardedBy)) &&
			c.mood &&
			c.mood !== 'hostile' &&
			!c.dead
	);
	if (others.length > 0) log({ type: 'alarmRaised', actor: npc, others: others.length });
	const turning = new Set([npc.id, ...others.map((c) => c.id)]);
	return {
		...state,
		characters: state.characters.map((c) => (turning.has(c.id) ? { ...c, mood: 'hostile' } : c))
	};
}

// Whether someone of the band sees the character: alive and awake, with nothing between the two to hide it
function seenBy(state: GameState, character: Character, band: string): boolean {
	return state.characters.some(
		(c) => c.band === band && !c.dead && !isAsleep(c) && canSeeCharacter(state.map, c, character)
	);
}
