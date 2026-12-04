import { startMove, type MoveAnimation } from '$lib/engine/animation';
import type { Character, Point } from '$lib/engine/types';

// The move being shown on the map, null when none is: while it runs the map draws the in-between positions
// and clicks are ignored
class AnimationStore {
	current = $state.raw<MoveAnimation | null>(null);

	// The character walks the path from where it stands
	start(character: Character, path: Point[]) {
		this.current = startMove(character, path, performance.now());
	}

	stop() {
		this.current = null;
	}
}

export const animationStore = new AnimationStore();
