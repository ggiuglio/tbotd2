import { characterRadius } from './characters';
import { blockingWallsNear } from './doors';
import { closestPointOnSegment, distance, segmentsCross, shapeGap, type Cone } from './geometry';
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
	const doorPicked = best;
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

	// A way found in an object, e.g. a grate under a drain, lies inside it: it wins over the object that hid it,
	// or it could never be picked
	const hidden = (doorPicked as Sighting | undefined)?.door;
	if (hidden?.passage && (best as Sighting | undefined)?.object) return doorPicked;

	return best;
}

// Name and description, and for an NPC how it looks: dead, or its mood; a hostile one also shows
// how it fights (defensive when not set)
function characterDescription(character: Character): string {
	const base = `${character.name}, ${character.description}`;
	if (character.dead) return `${base}, dead`;
	if (character.asleep) return `${base}, fast asleep`;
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

// Degrees between the rays cast to find what of a cone the walls leave in sight
const VIEW_RAY_STEP = 1;

// What of the cone is in sight of its apex: the cone cut short where walls and closed doors stand in the way,
// as the corners of its outline, starting at the apex
export function visibleCone(map: GameMap, cone: Cone): Point[] {
	const { apex, direction, length, angle } = cone;
	const walls = blockingWallsNear(
		map,
		{ x: apex.x - length, y: apex.y - length },
		{ x: apex.x + length, y: apex.y + length },
		0
	);
	const outline = [apex];
	const rays = Math.ceil(angle / VIEW_RAY_STEP);
	for (let i = 0; i <= rays; i++) {
		const turn = direction + (((i / rays - 0.5) * angle) * Math.PI) / 180;
		const dx = Math.cos(turn);
		const dy = Math.sin(turn);
		let reach = length;
		for (const { from, to } of walls) {
			// Where the ray meets the wall's line: how far along the ray, and how far along the wall (0 to 1)
			const wx = to.x - from.x;
			const wy = to.y - from.y;
			const across = dx * wy - dy * wx;
			if (across === 0) continue;
			const far = ((from.x - apex.x) * wy - (from.y - apex.y) * wx) / across;
			const along = ((from.x - apex.x) * dy - (from.y - apex.y) * dx) / across;
			if (far > 0 && far < reach && along >= 0 && along <= 1) reach = far;
		}
		outline.push({ x: apex.x + dx * reach, y: apex.y + dy * reach });
	}
	return outline;
}
