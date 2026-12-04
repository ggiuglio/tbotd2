import type { Door, GameMap, Wall } from './types';

// Open and broken doors let characters, sight and missiles through
export function isPassable(door: Door): boolean {
	return door.state === 'open' || door.state === 'broken';
}

// Everything that blocks like a wall: the walls, and every door that is not open
export function blockingWalls(map: GameMap): Wall[] {
	return [...map.walls, ...map.doors.filter((d) => !isPassable(d))];
}
