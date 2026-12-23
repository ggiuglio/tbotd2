import { isRevealedAt } from '$lib/engine/sections';
import type { Character, Rect } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { findCharacter, type GameState } from './game';

// An NPC turns hostile, e.g. attacked, and the living NPCs of its band with it (see Character.band), wherever they
// are: those in sections not yet revealed are found hostile there. Party members have no mood to change
export function turnHostile(state: GameState, npcId: string): GameState {
	const npc = findCharacter(state, npcId);
	if (!npc.mood) return state;
	const others = state.characters.filter(
		(c) => c.id !== npc.id && npc.band !== undefined && c.band === npc.band && c.mood && c.mood !== 'hostile' && !c.dead
	);
	if (npc.mood === 'hostile' && others.length === 0) return state;
	if (others.length > 0) log({ type: 'alarmRaised', actor: npc, others: others.length });
	const turning = new Set([npc.id, ...others.map((c) => c.id)]);
	return {
		...state,
		characters: state.characters.map((c) => (turning.has(c.id) ? { ...c, mood: 'hostile' } : c))
	};
}

function inside(rect: Rect, character: Character): boolean {
	const { x, y } = character.position;
	return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

// The party has moved: a living NPC in play that keeps it somewhere (see Character.keepsIn) and is not hostile yet
// turns hostile, with its band, when it finds a living party member out of there
export function watchParty(state: GameState): GameState {
	for (const { id } of state.characters) {
		const keeper = findCharacter(state, id);
		const area = keeper.keepsIn;
		if (!area || keeper.dead || !keeper.mood || keeper.mood === 'hostile') continue;
		if (!isRevealedAt(state.map, keeper.position)) continue;
		const runaway = state.characters.find((c) => c.type === 'PG' && !c.dead && !inside(area, c));
		if (!runaway) continue;
		log({ type: 'sawLeaving', actor: keeper, runaway });
		state = turnHostile(state, keeper.id);
	}
	return state;
}
