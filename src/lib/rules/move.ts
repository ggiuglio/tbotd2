import { characterRadius, teamOf } from '$lib/engine/characters';
import { distance, pathLength, PIXELS_PER_METER, truncatePath } from '$lib/engine/geometry';
import { fits, isPathClear, moveCharacter } from '$lib/engine/movement';
import { findPath, findPathNear, findPathNextTo, isNextTo } from '$lib/engine/pathfinding';
import type { Sighting } from '$lib/engine/sight';
import type { Character, Point, Shape } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { checkOpportunityAttack } from './attack';
import { movement } from './characters';
import { inCombat, opportunityAttacks } from './combat';
import { fireEvents } from './events';
import type { GameState } from './game';
import { checkAwake } from './sleep';
import { sneak } from './stealth';
import { movementLeft, spendMovement } from './turns';

// How far a door sticks out of its line, for stopping next to it
const DOOR_HALF_THICKNESS = 4;

// Clicking where the mover does not fit walks to the closest place it does, within this of the point, in pixels
const NEARBY = 2 * PIXELS_PER_METER;

// A thing to walk next to: a character, an object, or the middle of a door
export type Thing = { name: string; shape: Shape };

// What a move did, and the path walked (null when the mover did not move) for the page to animate
export type MoveResult = { state: GameState; path: Point[] | null };

// Clicking a character or an object walks next to it, anywhere else walks to the point.
// Too far: walks the same path as far as the movement left allows. Enemies strike as the mover leaves
// their reach, and dropping to 0 HP stops it where it was hit
export function move(
	state: GameState,
	mover: Character,
	target: Point,
	sighting?: Sighting
): MoveResult {
	const unmoved = { state, path: null };
	const left = checkMovementLeft(state, mover);
	if (left === null) return unmoved;

	const thing = thingAt(sighting);
	const route = findRoute(state, mover, target, thing);
	if (!route) return unmoved;

	return walk(state, mover, route, left, target, thing?.name);
}

// Walks the route as far as the movement left allows, see move(). Target and name are what the walk
// is headed for, for the log; short when the route itself stops before it, e.g. at a weapon's reach
export function walk(
	state: GameState,
	mover: Character,
	route: Point[],
	left: number,
	target: Point,
	name?: string,
	short = false
): MoveResult {
	const unmoved = { state, path: null };
	let { path, meters, stopped } = limitToMovement(mover, route, left);
	stopped ||= short;
	// Cut short it may end among friends it was walking past: it stops before them, where it has room to stand
	const room = backToRoom(state, mover, path);
	if (!room) {
		log({ type: 'cannotGetThere', actor: mover, name });
		return unmoved;
	}
	if (room !== path) {
		path = room;
		meters = pathLength(mover.position, path) / PIXELS_PER_METER;
		stopped = true;
	}
	// Nowhere to go is no move: nothing is spent, logged or shown, and an NPC looks for something else to do
	if (meters < MIN_WALK) return unmoved;
	if (!canSpendMovement(state, mover, meters)) return unmoved;

	const { actions } = state.turns;
	// Resolved before the move is shown, so the attacks are logged first
	const { state: struck, fatal } = checkOpportunityAttack(
		state,
		mover,
		opportunityAttacks(state.map, state.characters, mover, path, state.turns.opportunityAttacks)
	);
	state = struck;
	if (fatal) {
		path = fatal.travelled > 0 ? truncatePath(mover.position, path, fatal.travelled) : [fatal.at];
		meters = fatal.travelled / PIXELS_PER_METER;
		stopped = true;
	} else {
		// A dead mover is out of the turn order already: its leftover movement does not matter
		state = spendMovementTime(state, mover, meters);
	}
	// The walk took a block of the turn's time, rather than going on with the move action under way
	const newAction = state.turns.actions !== actions;

	const destination = path[path.length - 1];
	state = { ...state, characters: moveCharacter(state.characters, mover.id, destination) };
	log({ type: 'moved', actor: mover, meters, name, target, destination, stopped });
	// Enemies that have not noticed the party may notice the move
	if (!fatal) state = sneak(state, mover, mover.position, path, newAction);
	// Where the party now stands may start the events of the map
	if (mover.type === 'PG') state = fireEvents(state, { type: 'moved' }).state;
	return { state, path };
}

// A walk shorter than this, in meters, is not made: it would show as a move of 0 m
const MIN_WALK = 0.05;

// Pixels between the points tried going back along a path for one with room to stand
const ROOM_STEP = 2;

// The path itself when the mover has room to stand at its end, otherwise cut back to the last point where it has:
// walking past those of its team it takes less room than standing (see passes()). Null when there is none
function backToRoom(state: GameState, mover: Character, path: Point[]): Point[] | null {
	const fitsAt = (at: Point) => fits(state.map, state.characters, mover, at);
	if (fitsAt(path[path.length - 1])) return path;
	for (let length = pathLength(mover.position, path) - ROOM_STEP; length > 0; length -= ROOM_STEP) {
		const cut = truncatePath(mover.position, path, length);
		if (fitsAt(cut[cut.length - 1])) return cut;
	}
	return null;
}

// How far the mover can still go this turn; unlimited outside combat
export function movementAvailable(state: GameState, mover: Character): number {
	return inCombat(state.map, state.characters) ? movementLeft(state.turns, movement(mover)) : Infinity;
}

// The meters left, or null (logged) when the mover has no time left to move
export function checkMovementLeft(state: GameState, mover: Character): number | null {
	if (!checkAwake(mover)) return null;
	const left = movementAvailable(state, mover);
	if (left > 0) return left;
	log({ type: 'noTime', actor: mover, action: 'move' });
	return null;
}

// What the sighting is to walk next to; null for a wall or bare floor
export function thingAt(sighting?: Sighting): Thing | null {
	const character = sighting?.character;
	// A body on the floor is no one to stop next to: it is walked over, to the point clicked
	if (character && !character.dead) {
		return {
			name: character.name,
			shape: { center: character.position, radius: characterRadius(character) }
		};
	}
	if (sighting?.object) {
		return { name: sighting.object.description, shape: sighting.object };
	}
	// A door is walked up to from either side, at its middle
	if (sighting?.door) {
		const { description, from, to } = sighting.door;
		return {
			name: description,
			shape: { center: { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }, radius: DOOR_HALF_THICKNESS }
		};
	}
	return null;
}

// The waypoints to the target (or as near it as the mover fits, see NEARBY), or next to the thing; null (logged) when already there or no way leads there
export function findRoute(
	state: GameState,
	mover: Character,
	target: Point,
	thing: Thing | null
): Point[] | null {
	if (thing && isNextTo(mover, thing.shape)) {
		log({ type: 'alreadyNextTo', actor: mover, name: thing.name });
		return null;
	}
	const search = (characters: Character[]) =>
		thing
			? findPathNextTo(state.map, characters, mover, thing.shape)
			: findPathNear(state.map, characters, mover, target, NEARBY);
	// Straight through its friends when there is no time limit. Should that end where one of them stands, the way
	// round them is taken if there is one; if not, the walk stops short of them, see backToRoom()
	let path = search(inTheWay(state, mover));
	const end = path?.[path.length - 1];
	if (end && !fits(state.map, state.characters, mover, end)) path = search(state.characters) ?? path;
	if (!path) log({ type: 'cannotGetThere', actor: mover, name: thing?.name });
	return path;
}

// Who the mover has to walk round. With no time limit, i.e. outside combat, those of its team are not in its way:
// it walks straight through them, as they would step aside and back. It still needs room to stand where it stops
function inTheWay(state: GameState, mover: Character): Character[] {
	if (inCombat(state.map, state.characters)) return state.characters;
	return state.characters.filter((c) => c.id === mover.id || teamOf(c) !== teamOf(mover));
}

// The route cut to the meters left; stopped when it falls short of the end
export function limitToMovement(
	mover: Character,
	route: Point[],
	left: number
): { path: Point[]; meters: number; stopped: boolean } {
	const meters = pathLength(mover.position, route) / PIXELS_PER_METER;
	if (meters <= left) return { path: route, meters, stopped: false };
	return {
		path: truncatePath(mover.position, route, left * PIXELS_PER_METER),
		meters: left,
		stopped: true
	};
}

// Whether the turn has the time for the meters; logged when it has not
function canSpendMovement(state: GameState, mover: Character, meters: number): boolean {
	if (!inCombat(state.map, state.characters) || spendMovement(state.turns, movement(mover), meters))
		return true;
	log({ type: 'tooFar', actor: mover, meters });
	return false;
}

// Takes the meters walked out of the turn; outside combat time is not counted
export function spendMovementTime(state: GameState, mover: Character, meters: number): GameState {
	if (!inCombat(state.map, state.characters)) return state;
	return {
		...state,
		turns: spendMovement(state.turns, movement(mover), meters) ?? state.turns
	};
}

// Space left between party members walking in a line, in pixels
const FOLLOW_GAP = 6;

// Outside combat the party keeps together: when a PG has walked the path from where it started, the other living
// PGs follow it in a line, nearest first, each stopping a step behind the one before along the same path.
// Each takes the leader's route (to where it started, then along its path) when it can walk straight to its start,
// and finds its own way otherwise; one that finds none, or no room to stand, stays where it is.
// Returns the state with them where they stop, the path each walks to get there and how far behind the leader
// it keeps along the path, in pixels
export function follow(
	state: GameState,
	leader: Character,
	start: Point,
	path: Point[]
): { state: GameState; paths: { character: Character; path: Point[]; behind: number }[] } {
	if (leader.type !== 'PG' || inCombat(state.map, state.characters)) return { state, paths: [] };
	const destination = path[path.length - 1];
	const followers = state.characters
		.filter((c) => c.type === 'PG' && !c.dead && c.id !== leader.id)
		.sort((a, b) => distance(a.position, destination) - distance(b.position, destination));
	const length = pathLength(start, path);
	const paths: { character: Character; path: Point[]; behind: number }[] = [];
	let behind = 0;
	let ahead = leader;
	for (const follower of followers) {
		behind += characterRadius(ahead) + characterRadius(follower) + FOLLOW_GAP;
		ahead = follower;
		if (behind >= length) break;
		const trail = truncatePath(start, path, length - behind);
		const spot = trail[trail.length - 1];
		if (!fits(state.map, state.characters, follower, spot)) continue;
		// Like the leader, it walks through the others of the party on its way
		const others = inTheWay(state, follower);
		const route = isPathClear(state.map, others, follower, follower.position, start)
			? [start, ...trail]
			: findPath(state.map, others, follower, spot);
		if (!route) continue;
		state = { ...state, characters: moveCharacter(state.characters, follower.id, spot) };
		paths.push({ character: follower, path: route, behind });
	}
	return { state: paths.length > 0 ? fireEvents(state, { type: 'moved' }).state : state, paths };
}
