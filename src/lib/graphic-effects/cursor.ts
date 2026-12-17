import { actionCursor, type CursorIcon } from '$lib/components/actionIcons';
import type { AutoAction } from '$lib/rules/auto';
import { usableAttacks } from '$lib/rules/combat';
import type { GameState } from '$lib/rules/game';
import { canBurstAt, canCastAt, SPELLS, type Spell } from '$lib/rules/spells';
import type { Sighting } from '$lib/engine/sight';
import type { ActionMode, Character, Point } from '$lib/engine/types';

// The CSS cursor over the map for what is under the mouse: the selected action's icon where it applies.
// Look and move work on characters, objects and doors; talk only on living characters, with the not-allowed cursor
// anywhere else; attack only on characters the actor can hit, with the not-allowed cursor over the others;
// a cone or cube spell is cast anywhere, a burst wherever it can land, another only on characters it can be cast at,
// with the not-allowed cursor anywhere else.
// The auto action shows the icon of what it picked, everywhere on the map: the hand when it uses what is
// under the mouse, e.g. opens a door.
// Undefined leaves the default arrow
export function mapCursor(
	state: GameState,
	actor: Character,
	mode: ActionMode,
	sighting: Sighting | undefined,
	auto?: AutoAction,
	spell?: Spell,
	// Where the mouse is on the map, for a burst
	point?: Point
): string | undefined {
	if (mode === 'auto') return auto && actionCursor(autoIcon(auto));
	const target = sighting?.character;
	if (mode === 'cast') {
		if (!spell) return 'not-allowed';
		const { shape } = SPELLS[spell].area;
		if (shape === 'cone' || shape === 'cube') return actionCursor(mode);
		if (shape === 'burst') {
			const at = point ?? sighting?.point;
			return at && canBurstAt(state, actor, spell, at) ? actionCursor(mode) : 'not-allowed';
		}
		return target && canCastAt(state, actor, spell, target) ? actionCursor(mode) : 'not-allowed';
	}
	if (mode === 'attack') {
		if (!target) return undefined;
		const usable = usableAttacks(state.map, state.characters, actor, target);
		return usable.length > 0 ? actionCursor(mode) : 'not-allowed';
	}
	if (mode === 'talk') return target && !target.dead ? actionCursor(mode) : 'not-allowed';
	if (target) return actionCursor(mode);
	return sighting?.object || sighting?.door ? actionCursor(mode) : undefined;
}

// The icon of what the auto action picked: the action's own, or the hand for anything done with a door,
// an object or a body
export function autoIcon(auto: AutoAction): CursorIcon {
	const { kind } = auto;
	return kind === 'move' || kind === 'look' || kind === 'talk' || kind === 'attack' || kind === 'cast'
		? kind
		: 'use';
}
