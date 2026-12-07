import { characterRadius } from '$lib/engine/characters';
import { distance } from '$lib/engine/geometry';
import type { Character, Point, Strike } from '$lib/engine/types';

// A short animation played over the map: so far the strike of a weapon on its target.
// Only for show: the rules have already decided what happened
export type MapEffect = {
	id: number;
	kind: Strike;
	// Where the attacker and the target stand, and how big they are, in map pixels
	from: Point;
	fromRadius: number;
	center: Point;
	radius: number;
	// The way from the target to the attacker, in degrees clockwise from east, as the canvas turns
	angle: number;
	hit: boolean;
	// Milliseconds before it starts: several strikes at once play one after the other
	delay: number;
	// Milliseconds it plays for
	duration: number;
};

// How long a strike over the target plays, and how long the next strike waits for the one before
const STRIKE_MS: Record<Exclude<Strike, 'arrow'>, number> = { slash: 420, poke: 400, smash: 460 };
const STRIKE_GAP_MS = 260;

// An arrow takes the time of its flight, in map pixels per second, then stays stuck in the target for a moment
const ARROW_SPEED = 1100;
const ARROW_MIN_FLIGHT_MS = 140;
const ARROW_STUCK_MS = 260;

// The effects playing now, each taken away when it is over
class EffectsStore {
	current = $state.raw<MapEffect[]>([]);
	#next = 0;
	// When the last strike queued starts
	#lastStart = 0;

	// The weapon's animation: over the target for a blow, from the attacker to the target for a missile
	strike(kind: Strike, attacker: Character, target: Character, hit: boolean) {
		const now = performance.now();
		const start = Math.max(now, this.#lastStart + STRIKE_GAP_MS);
		this.#lastStart = start;
		const flight = (distance(attacker.position, target.position) / ARROW_SPEED) * 1000;
		const effect: MapEffect = {
			id: this.#next++,
			kind,
			from: attacker.position,
			fromRadius: characterRadius(attacker),
			center: target.position,
			radius: characterRadius(target),
			angle:
				(Math.atan2(attacker.position.y - target.position.y, attacker.position.x - target.position.x) * 180) /
				Math.PI,
			hit,
			delay: start - now,
			duration: kind === 'arrow' ? Math.max(ARROW_MIN_FLIGHT_MS, flight) + ARROW_STUCK_MS : STRIKE_MS[kind]
		};
		this.current = [...this.current, effect];
		setTimeout(() => {
			this.current = this.current.filter((e) => e.id !== effect.id);
		}, effect.delay + effect.duration);
	}

	// e.g. when another level or a saved game takes the place of the map
	clear() {
		this.current = [];
		this.#lastStart = 0;
	}
}

export const effectsStore = new EffectsStore();
