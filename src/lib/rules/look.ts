import { canSee, type Sighting } from '$lib/engine/sight';
import type { Character } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import type { GameState } from './game';

// Looking takes no time and changes nothing: the log describes what is in sight,
// and an object looked at offers what can be done with it
export function look(state: GameState, viewer: Character, sighting: Sighting | undefined): GameState {
	if (!sighting) log({ type: 'sawNothing', actor: viewer });
	else if (!canSee(state.map, viewer, sighting)) log({ type: 'cannotSeeThere', actor: viewer });
	else log({ type: 'saw', actor: viewer, sighting });
	return state;
}
