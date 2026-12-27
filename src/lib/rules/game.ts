import { isAsleep } from '$lib/engine/characters';
import type { Character, GameMap } from '$lib/engine/types';
import { inCombat } from './combat';
import {
	FULL_ACTIONS,
	quickBlock,
	spendAction,
	type ActionBlock,
	type Actions,
	type TurnState
} from './turns';
import { log } from '$lib/controls/gameControls/log/logger';
import type { LogEvent } from '$lib/controls/gameControls/log/events';

// Everything an action can change: actions take a state and return the new one
export type GameState = {
	map: GameMap;
	characters: Character[];
	turns: TurnState;
};

export function findCharacter(state: GameState, id: string): Character {
	const character = state.characters.find((c) => c.id === id);
	if (!character) throw new Error(`No character ${id}`);
	return character;
}

export function updateCharacter(state: GameState, character: Character): GameState {
	return {
		...state,
		characters: state.characters.map((c) => (c.id === character.id ? character : c))
	};
}

// Outside combat time is unlimited: every block is available and none is spent
export function availableActions(state: GameState): Actions {
	return inCombat(state.map, state.characters) ? state.turns.actions : FULL_ACTIONS;
}

// Takes the block out of the actor's turn, or logs that there is no time left and returns null
export function spendActionTime(
	state: GameState,
	actor: Character,
	block: ActionBlock,
	action: Extract<LogEvent, { type: 'noTime' }>['action']
): GameState | null {
	// Asleep, nobody does anything
	if (isAsleep(findCharacter(state, actor.id))) {
		log({ type: 'asleep', actor });
		return null;
	}
	if (!availableActions(state)[block]) {
		log({ type: 'noTime', actor, action });
		return null;
	}
	if (!inCombat(state.map, state.characters)) return state;
	return { ...state, turns: spendAction(state.turns, block) };
}

// A quick action takes the quick block first, then the move one, keeping the standard one for last
export function spendQuickActionTime(
	state: GameState,
	actor: Character,
	action: Extract<LogEvent, { type: 'noTime' }>['action']
): GameState | null {
	return spendActionTime(state, actor, quickBlock(availableActions(state)) ?? 'quick', action);
}
