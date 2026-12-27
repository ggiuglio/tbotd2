import { characterRadius } from '$lib/engine/characters';
import { distance, type AreaShape } from '$lib/engine/geometry';
import type { Character, Point, Strike } from '$lib/engine/types';
import type { SpellElement } from '$lib/rules/spells';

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

// A spell's element filling its area: a cone or a square from the caster, or a full circle (angle 360)
// around where it lands or its target
export type ElementEffect = { id: number; element: SpellElement; area: AreaShape; duration: number };

const ELEMENT_MS: Record<SpellElement, number> = { fire: 900, lightning: 750, ice: 1100, wind: 950, acid: 1000, sleep: 1700 };

// Around a single target the element fills a circle this many times its radius, and at least so many map pixels
const AROUND_TARGET = 2;
const AROUND_MIN = 30;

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
	elements = $state.raw<ElementEffect[]>([]);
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

	// A spell's element over its area: it bursts out of the apex of the cone (or the middle of a circle), fills it and dies down
	element(element: SpellElement, area: AreaShape) {
		const effect: ElementEffect = { id: this.#next++, element, area, duration: ELEMENT_MS[element] };
		this.elements = [...this.elements, effect];
		setTimeout(() => {
			this.elements = this.elements.filter((e) => e.id !== effect.id);
		}, effect.duration);
	}

	// A spell's element on a single target: a circle around it
	elementOn(element: SpellElement, target: Character) {
		const length = Math.max(AROUND_MIN, characterRadius(target) * AROUND_TARGET);
		this.element(element, { apex: target.position, direction: -Math.PI / 2, length, angle: 360 });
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
		this.elements = [];
		this.missiles = [];
		this.#lastStart = 0;
	}
}

export const effectsStore = new EffectsStore();
