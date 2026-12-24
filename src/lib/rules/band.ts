import { isRevealedAt } from '$lib/engine/sections';
import type { Character, Door, Rect } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { findCharacter, type GameState } from './game';

// An NPC turns hostile to the party, e.g. attacked by it, and the living NPCs of its band with it (see Character.band),
// wherever they are: those in sections not yet revealed are found hostile there. One already hostile raises no
// alarm, so the others of its band talked round since stay as they are. Party members have no mood to change
export function turnHostile(state: GameState, npcId: string): GameState {
	const npc = findCharacter(state, npcId);
	if (!npc.mood || npc.mood === 'hostile') return state;
	const others = state.characters.filter(
		(c) => c.id !== npc.id && npc.band !== undefined && c.band === npc.band && c.mood && c.mood !== 'hostile' && !c.dead
	);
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

// How far outside its area a keeper still counts a door as one of its own, in pixels
const DOOR_SLACK = 5;

function onEdge(rect: Rect, door: Door): boolean {
	const x = (door.from.x + door.to.x) / 2;
	const y = (door.from.y + door.to.y) / 2;
	return (
		x >= rect.x - DOOR_SLACK &&
		x <= rect.x + rect.width + DOOR_SLACK &&
		y >= rect.y - DOOR_SLACK &&
		y <= rect.y + rect.height + DOOR_SLACK
	);
}

// The party has moved, or one of it has opened the door given: a living NPC in play that keeps it somewhere
// (see Character.keepsIn) and is not hostile yet turns hostile, with its band, when it finds a living party member
// out of there, or sees one open a door of the place. That happens once: it and its band keep nobody in from then on
export function watchParty(state: GameState, opened?: { by: Character; door: Door }): GameState {
	for (const { id } of state.characters) {
		const keeper = findCharacter(state, id);
		const area = keeper.keepsIn;
		if (!area || keeper.dead || !keeper.mood || keeper.mood === 'hostile') continue;
		if (!isRevealedAt(state.map, keeper.position)) continue;
		const runaway =
			opened?.by.type === 'PG' && onEdge(area, opened.door)
				? opened.by
				: state.characters.find((c) => c.type === 'PG' && !c.dead && !inside(area, c));
		if (!runaway) continue;
		log({ type: 'sawLeaving', actor: keeper, runaway });
		state = turnHostile(state, keeper.id);
		// The party is out: there is nobody left to keep in, and one talked round later does not start again
		state = {
			...state,
			characters: state.characters.map((c) =>
				c.id === keeper.id || (keeper.band !== undefined && c.band === keeper.band) ? { ...c, keepsIn: undefined } : c
			)
		};
	}
	return state;
}
