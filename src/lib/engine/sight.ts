import { characterRadius } from './characters';
import { blockingWallsNear } from './doors';
import { closestPointOnSegment, distance, segmentsCross, shapeGap } from './geometry';
import type { Character, Door, GameMap, Point, MapObject, Wall } from './types';

// How far outside a wall, an object or a character a click still picks it
const PICK_TOLERANCE = 8;

// What a click picked: its description, the point to look at, and the wall, door, object or character it is
export type Sighting = {
	description: string;
	point: Point;
	wall?: Wall;
	door?: Door;
	object?: MapObject;
	character?: Character;
};

// What the door looks like from where it is: open, closed, locked or broken. A way on is only the way it goes
export function doorDescription(door: Door): string {
	if (door.passage) return door.description;
	return `${door.description}, ${door.state === 'broken' ? 'broken open' : door.state}`;
}

// The thing closest to the point, ignoring the viewer, or undefined when the point is on bare floor
export function pick(
	map: GameMap,
	characters: Character[],
	viewer: Character,
	point: Point
): Sighting | undefined {
	let best: Sighting | undefined;
	let bestGap = PICK_TOLERANCE;
	// Gap between the point and the edge of the thing, negative inside it
	const consider = (gap: number, sighting: Sighting) => {
		if (gap > bestGap) return;
		best = sighting;
		bestGap = gap;
	};

	for (const wall of map.walls) {
		const closest = closestPointOnSegment(point, wall.from, wall.to);
		consider(distance(point, closest), { description: wall.description, point: closest, wall });
	}
	// After the walls, so a door wins over the wall it sits in
	for (const door of map.doors) {
		const closest = closestPointOnSegment(point, door.from, door.to);
		consider(distance(point, closest), { description: doorDescription(door), point: closest, door });
	}
	for (const obj of map.objects) {
		consider(shapeGap(obj, point), {
			description: obj.description,
			point: obj.center,
			object: obj
		});
	}
	for (const character of characters) {
		if (character.id === viewer.id) continue;
		consider(distance(point, character.position) - characterRadius(character), {
			description: characterDescription(character),
			point: character.position,
			character
		});
	}

	return best;
}

// Name and description, and for an NPC how it looks: dead, or its mood; a hostile one also shows
// how it fights (defensive when not set)
function characterDescription(character: Character): string {
	const base = `${character.name}, ${character.description}`;
	if (character.dead) return `${base}, dead`;
	if (character.mood === 'hostile') return `${base}, looking hostile and ${character.attitude ?? 'defensive'}`;
	if (character.mood) return `${base}, looking ${character.mood}`;
	return base;
}

// Walls and closed doors block sight, except the one being looked at
export function canSee(map: GameMap, viewer: Character, sighting: Sighting): boolean {
	return !wallBetween(map, viewer.position, sighting.point, sighting.wall ?? sighting.door);
}

// Walls and closed doors between the two centers block the view
export function canSeeCharacter(map: GameMap, viewer: Character, other: Character): boolean {
	return !wallBetween(map, viewer.position, other.position);
}

// Some wall or closed door crosses the line between the two points, apart from the one left out
export function wallBetween(
	map: GameMap,
	from: Point,
	to: Point,
	except?: { from: Point; to: Point }
): boolean {
	return blockingWallsNear(map, from, to, 0).some(
		(wall) => !sameSegment(wall, except) && segmentsCross(from, to, wall.from, wall.to)
	);
}

function sameSegment(a: { from: Point; to: Point }, b?: { from: Point; to: Point }): boolean {
	return (
		b !== undefined &&
		a.from.x === b.from.x &&
		a.from.y === b.from.y &&
		a.to.x === b.to.x &&
		a.to.y === b.to.y
	);
}
