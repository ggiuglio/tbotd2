import type { Sighting } from '$lib/engine/sight';
import type { Character, Point } from '$lib/engine/types';
import { follow, move } from '$lib/rules/move';
import { animationStore } from './animation.svelte';
import { apply, game } from './game';

// Runs the move rule to the point, or next to what was found there, and shows the walk; returns whether
// the mover set off. The mover is held on to: if it dies on the way, the turn passes and the active character changes
export function walkTo(mover: Character, target: Point, sighting?: Sighting): boolean {
	const start = mover.position;
	const result = move(game(), mover, target, sighting);
	if (!result.path) {
		apply(result.state);
		return false;
	}
	// Outside combat the rest of the party walks along, see follow()
	const followed = follow(result.state, mover, start, result.path);
	apply(followed.state);
	animationStore.start(mover, result.path, followed.paths);
	return true;
}
