import { characterRadius, teamOf } from './characters';
import { blockingWallsNear } from './doors';
import { distance, pointSegmentDistance, segmentDistance, shapeGap, shapeSegmentGap } from './geometry';
import type { Character, GameMap, Point } from './types';

// Half of the wall line width used in render
const WALL_HALF_THICKNESS = 2;

// Walking past someone of its own team, the mover counts only this much of the other's size: friends make room,
// so one of them does not block a corridor for the others. Those of another team count whole
const FRIEND_SPACE = 0.5;

// How much room the other takes in the mover's way: see FRIEND_SPACE
function spaceInTheWay(mover: Character, other: Character): number {
	return characterRadius(other) * (teamOf(mover) === teamOf(other) ? FRIEND_SPACE : 1);
}

// The mover's circle fits at the point without touching a wall, an object or another character: where it can stand
export function fits(map: GameMap, characters: Character[], mover: Character, point: Point): boolean {
	return hasRoom(map, characters, mover, point, false);
}

// The same for a point the mover only walks through: those of its team take half the room, see FRIEND_SPACE.
// Where a walk ends the mover must fit whole, see fits()
export function passes(map: GameMap, characters: Character[], mover: Character, point: Point): boolean {
	return hasRoom(map, characters, mover, point, true);
}

function hasRoom(map: GameMap, characters: Character[], mover: Character, point: Point, passing: boolean): boolean {
	const radius = characterRadius(mover);

	if (
		point.x < radius ||
		point.y < radius ||
		point.x > map.width - radius ||
		point.y > map.height - radius
	) {
		return false;
	}

	for (const wall of blockingWallsNear(map, point, point, radius + WALL_HALF_THICKNESS)) {
		if (pointSegmentDistance(point, wall.from, wall.to) < radius + WALL_HALF_THICKNESS) return false;
	}

	for (const obj of map.objects) {
		if (shapeGap(obj, point) < radius) return false;
	}

	// Bodies on the floor can be walked over
	for (const other of characters) {
		if (other.id === mover.id || other.dead) continue;
		const room = passing ? spaceInTheWay(mover, other) : characterRadius(other);
		if (distance(other.position, point) < radius + room) return false;
	}

	return true;
}

// The mover slides in a straight line from one point to the other: the path is blocked if the moving circle
// touches a wall, an object or another character, those of its team taking half the room (see FRIEND_SPACE).
// It says nothing of standing at the end: see fits()
export function isPathClear(
	map: GameMap,
	characters: Character[],
	mover: Character,
	from: Point,
	to: Point
): boolean {
	if (!passes(map, characters, mover, to)) return false;

	const radius = characterRadius(mover);

	for (const wall of blockingWallsNear(map, from, to, radius + WALL_HALF_THICKNESS)) {
		if (segmentDistance(from, to, wall.from, wall.to) < radius + WALL_HALF_THICKNESS) return false;
	}

	for (const obj of map.objects) {
		if (shapeSegmentGap(obj, from, to) < radius) return false;
	}

	// Bodies on the floor can be walked over
	for (const other of characters) {
		if (other.id === mover.id || other.dead) continue;
		if (pointSegmentDistance(other.position, from, to) < radius + spaceInTheWay(mover, other)) {
			return false;
		}
	}

	return true;
}

export function moveCharacter(characters: Character[], id: string, target: Point): Character[] {
	return characters.map((c) => (c.id === id ? { ...c, position: target } : c));
}
