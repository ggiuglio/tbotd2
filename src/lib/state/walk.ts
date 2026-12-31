import { doorDescription, type Sighting } from '$lib/engine/sight';
import type { Character, Door, MapObject, Point } from '$lib/engine/types';
import { inReachOfDoor } from '$lib/rules/doors';
import { inReachOfBody } from '$lib/rules/loot';
import { follow, move, movementAvailable } from '$lib/rules/move';
import { inReach } from '$lib/rules/objects';
import { animationStore } from './animation.svelte';
import { charactersStore } from './characters.svelte';
import { apply, game } from './game';
import { mapStore } from './map.svelte';
import { turnsStore } from './turns.svelte';

// What the character who is walking does on arrival, once within reach of what it walks up to: see reachAndDo()
let pending: { characterId: string; arrive: (walker: Character) => void } | undefined;

// Runs the move rule to the point, or next to what was found there, and shows the walk; returns whether
// the mover set off. The mover is held on to: if it dies on the way, the turn passes and the active character changes.
// A new walk drops what the last one was for
export function walkTo(mover: Character, target: Point, sighting?: Sighting): boolean {
	pending = undefined;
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

// The walk shown is over: what the walker went there for is done, unless it fell on the way, lost its turn, or
// stopped short of the thing
export function finishWalk() {
	animationStore.stop();
	const waiting = pending;
	pending = undefined;
	if (!waiting) return;
	const walker = charactersStore.find(waiting.characterId);
	if (walker && !walker.dead && turnsStore.activeId === walker.id) waiting.arrive(walker);
}

// Nobody is on their way to do anything any more, e.g. another game was loaded
export function dropPending() {
	pending = undefined;
}

// Does something with a thing on the map that has to be within reach. Out of reach with movement left, the actor
// first walks up to the thing, and it is done on arrival, if that got it within reach: the options under the log,
// offered after looking at a thing, all work this way.
// Within reach it is done at once; so it is out of reach with no movement left, for the rule to say why not.
// The thing is found again each time, as it is then: undefined once it is gone
export function reachAndDo<T>(
	actor: Character,
	sighting: Sighting,
	find: () => T | undefined,
	reaches: (walker: Character, thing: T) => boolean,
	action: (walker: Character, thing: T) => void
) {
	const thing = find();
	if (thing === undefined) return;
	if (reaches(actor, thing) || movementAvailable(game(), actor) <= 0) {
		action(actor, thing);
		return;
	}
	if (!walkTo(actor, sighting.point, sighting)) return;
	pending = {
		characterId: actor.id,
		arrive: (walker) => {
			const there = find();
			if (there !== undefined && reaches(walker, there)) action(walker, there);
		}
	};
}

// With a door: walked up to at its middle
export function reachDoor(actor: Character, door: Door, action: (walker: Character, door: Door) => void) {
	const middle = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 };
	reachAndDo(
		actor,
		{ description: doorDescription(door), point: middle, door },
		() => mapStore.current.doors.find((d) => d.id === door.id),
		inReachOfDoor,
		action
	);
}

// With an object
export function reachObject(actor: Character, object: MapObject, action: (walker: Character, object: MapObject) => void) {
	reachAndDo(
		actor,
		{ description: object.description, point: object.center, object },
		() => mapStore.current.objects.find((o) => o.id === object.id),
		inReach,
		action
	);
}

// With another character, dead or alive, within the reach given: a body's by default
export function reachCharacter(
	actor: Character,
	other: Character,
	action: (walker: Character, other: Character) => void,
	reaches: (walker: Character, other: Character) => boolean = inReachOfBody
) {
	reachAndDo(
		actor,
		{ description: other.name, point: other.position, character: other },
		() => charactersStore.find(other.id),
		reaches,
		action
	);
}
