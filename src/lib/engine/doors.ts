import type { Door, GameMap, Wall } from './types';

// Open and broken doors let characters, sight and missiles through
export function isPassable(door: Door): boolean {
	return door.state === 'open' || door.state === 'broken';
}

// Size of a square of the grid the walls are sorted into, in pixels
const CELL_SIZE = 100;

// The walls of a map sorted by the squares of a grid they lie across, so that a check near a point only looks
// at the walls around it: a level of Waterdeep has over a thousand, and finding a path checks every cell of the map.
// Kept for each list of walls, which never changes once the map is made
type WallGrid = { cols: number; rows: number; cells: Wall[][] };
const grids = new WeakMap<Wall[], WallGrid>();

function wallGrid(map: GameMap): WallGrid {
	let grid = grids.get(map.walls);
	if (grid) return grid;
	const cols = Math.max(1, Math.ceil(map.width / CELL_SIZE));
	const rows = Math.max(1, Math.ceil(map.height / CELL_SIZE));
	grid = { cols, rows, cells: Array.from({ length: cols * rows }, () => []) };
	for (const wall of map.walls) {
		const [c1, r1, c2, r2] = cellRange(grid, wall.from.x, wall.from.y, wall.to.x, wall.to.y, 0);
		for (let r = r1; r <= r2; r++) for (let c = c1; c <= c2; c++) grid.cells[r * cols + c].push(wall);
	}
	grids.set(map.walls, grid);
	return grid;
}

// The cells of the grid under the box around the two points, grown by the margin, as [first column, first row,
// last column, last row]; clamped to the grid, so a wall or a box past the edge counts in the cells along it
function cellRange(grid: WallGrid, x1: number, y1: number, x2: number, y2: number, margin: number): number[] {
	const cell = (v: number, count: number) => Math.min(count - 1, Math.max(0, Math.floor(v / CELL_SIZE)));
	return [
		cell(Math.min(x1, x2) - margin, grid.cols),
		cell(Math.min(y1, y2) - margin, grid.rows),
		cell(Math.max(x1, x2) + margin, grid.cols),
		cell(Math.max(y1, y2) + margin, grid.rows)
	];
}

// What blocks like a wall and may come within the margin of the box around the two points: the walls near it,
// some more than once, and every door that is not open. Anything farther away is surely left out
export function blockingWallsNear(
	map: GameMap,
	from: { x: number; y: number },
	to: { x: number; y: number },
	margin: number
): Wall[] {
	const grid = wallGrid(map);
	const [c1, r1, c2, r2] = cellRange(grid, from.x, from.y, to.x, to.y, margin);
	const result: Wall[] = map.doors.filter((d) => !isPassable(d));
	for (let r = r1; r <= r2; r++) {
		for (let c = c1; c <= c2; c++) {
			for (const wall of grid.cells[r * grid.cols + c]) result.push(wall);
		}
	}
	return result;
}
