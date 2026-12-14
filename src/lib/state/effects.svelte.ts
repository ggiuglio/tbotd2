import { characterRadius } from '$lib/engine/characters';
import { distance, type Cone } from '$lib/engine/geometry';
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

// Flames filling the cone of a spell
export type FireEffect = { id: number; cone: Cone; duration: number };

const FIRE_MS = 800;

// A dart of force flying from the caster's edge to the middle of its target, where it bursts
export type MissileEffect = {
	id: number;
	from: Point;
	// Pixels from the caster's center to where the dart starts and to where it ends
	start: number;
	end: number;
	// The way to the target, in degrees clockwise from east, as the canvas turns
	angle: number;
	duration: number;
};

// A dart takes the time of its flight, in map pixels per second, then bursts for a moment
const MISSILE_SPEED = 900;
const MISSILE_MIN_FLIGHT_MS = 220;
const MISSILE_BURST_MS = 260;
// Exported for the animation, which bursts for the last part of its time
export const MISSILE_BURST = MISSILE_BURST_MS;

// The effects playing now, each taken away when it is over
class EffectsStore {
	current = $state.raw<MapEffect[]>([]);
	fires = $state.raw<FireEffect[]>([]);
	missiles = $state.raw<MissileEffect[]>([]);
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

	// A spell's flames: they burst out of the apex of the cone, fill it and die down
	fire(cone: Cone) {
		const effect: FireEffect = { id: this.#next++, cone, duration: FIRE_MS };
		this.fires = [...this.fires, effect];
		setTimeout(() => {
			this.fires = this.fires.filter((e) => e.id !== effect.id);
		}, effect.duration);
	}

	// A spell's dart, from the caster to the target it cannot miss
	missile(caster: Character, target: Character) {
		const far = distance(caster.position, target.position);
		const effect: MissileEffect = {
			id: this.#next++,
			from: caster.position,
			start: Math.min(far, characterRadius(caster)),
			end: far,
			angle:
				(Math.atan2(target.position.y - caster.position.y, target.position.x - caster.position.x) * 180) /
				Math.PI,
			duration: Math.max(MISSILE_MIN_FLIGHT_MS, (far / MISSILE_SPEED) * 1000) + MISSILE_BURST_MS
		};
		this.missiles = [...this.missiles, effect];
		setTimeout(() => {
			this.missiles = this.missiles.filter((e) => e.id !== effect.id);
		}, effect.duration);
	}

	// e.g. when another level or a saved game takes the place of the map
	clear() {
		this.current = [];
		this.fires = [];
		this.missiles = [];
		this.#lastStart = 0;
	}
}

export const effectsStore = new EffectsStore();
