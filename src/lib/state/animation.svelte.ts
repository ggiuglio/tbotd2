import { startMove, timeToWalk, type MoveAnimation } from '$lib/engine/animation';
import type { Character, Point } from '$lib/engine/types';

// The move being shown on the map, null when none is: while it runs the map draws the in-between positions
// and clicks are ignored
class AnimationStore {
	current = $state.raw<MoveAnimation | null>(null);
	// Those walking along with it, e.g. the party following the PG that walks outside combat
	followers = $state.raw<MoveAnimation[]>([]);

	// The character walks the path from where it stands, and the followers each their own along with it, each
	// setting off once the leader has walked the gap it keeps behind, so they do not walk into one another
	start(character: Character, path: Point[], followers: { character: Character; path: Point[]; behind: number }[] = []) {
		const now = performance.now();
		const leader = startMove(character, path, now);
		this.followers = followers.map((f) => startMove(f.character, f.path, now, { delay: timeToWalk(leader, f.behind) }));
		this.current = leader;
	}

	stop() {
		this.current = null;
		this.followers = [];
	}
}

export const animationStore = new AnimationStore();
