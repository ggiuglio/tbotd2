import { actionCursor } from '$lib/components/actionIcons';
import { usableAttacks } from '$lib/rules/combat';
import type { GameState } from '$lib/rules/game';
import type { Sighting } from '$lib/engine/sight';
import type { ActionMode, Character } from '$lib/engine/types';

// The CSS cursor over the map for what is under the mouse: the selected action's icon where it applies.
// Look and move work on characters, objects and doors; talk only on living characters, with the not-allowed cursor
// anywhere else; attack only on characters the actor can hit, with the not-allowed cursor over the others.
// Undefined leaves the default arrow
export function mapCursor(
	state: GameState,
	actor: Character,
	mode: ActionMode,
	sighting: Sighting | undefined
): string | undefined {
	const target = sighting?.character;
	if (mode === 'attack') {
		if (!target) return undefined;
		const usable = usableAttacks(state.map, state.characters, actor, target);
		return usable.length > 0 ? actionCursor(mode) : 'not-allowed';
	}
	if (mode === 'talk') return target && !target.dead ? actionCursor(mode) : 'not-allowed';
	if (target) return actionCursor(mode);
	return sighting?.object || sighting?.door ? actionCursor(mode) : undefined;
}
