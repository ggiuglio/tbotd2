import type { GameMap, Point, Wall } from '$lib/engine/types';

// A map as it is stored and sent: like the map itself, but with its walls written short. Walls come by the
// thousand in a city and mostly repeat themselves: each is a line of the map, with the same few descriptions.
// So the descriptions are listed once, and a run of walls that follow one another with the same description is
// one list of numbers: the index of the description, then the x and y of each point of the line through them
export type StoredMap = Omit<GameMap, 'walls'> & { descriptions: string[]; walls: number[][] };

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

// The map with its walls written short. They stay in the order they are in, so storedMap() and gameMap() undo
// each other exactly
export function storedMap(map: GameMap): StoredMap {
	const descriptions: string[] = [];
	const lines: number[][] = [];
	let last: Wall | undefined;
	for (const wall of map.walls) {
		if (last && last.description === wall.description && same(last.to, wall.from)) {
			lines[lines.length - 1].push(wall.to.x, wall.to.y);
		} else {
			let index = descriptions.indexOf(wall.description);
			if (index < 0) index = descriptions.push(wall.description) - 1;
			lines.push([index, wall.from.x, wall.from.y, wall.to.x, wall.to.y]);
		}
		last = wall;
	}
	const { walls: _, ...rest } = map;
	return { ...rest, descriptions, walls: lines };
}

// The map as the game plays it, with one wall for each stretch of each line
export function gameMap(stored: StoredMap): GameMap {
	const { descriptions, walls: lines, ...rest } = stored;
	const walls: Wall[] = [];
	for (const [index, ...points] of lines) {
		for (let i = 0; i + 3 < points.length; i += 2) {
			walls.push({
				from: { x: points[i], y: points[i + 1] },
				to: { x: points[i + 2], y: points[i + 3] },
				description: descriptions[index]
			});
		}
	}
	return { ...rest, walls };
}
