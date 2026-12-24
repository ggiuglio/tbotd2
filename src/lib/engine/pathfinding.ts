import { distance, pointsAroundShape, shapeGap } from './geometry';
import { characterRadius } from './characters';
import { fits, isPathClear, passes } from './movement';
import type { Character, GameMap, Point, Shape } from './types';

// Size of a grid cell in pixels: smaller is more precise but slower
const CELL_SIZE = 10;
// How far (in cells) to look around the start and target for a cell to hook onto the grid
const HOOK_RANGE = 2;

// The map cut into cells for one mover: which ones it can walk through (see passes()), and which of those it can walk to from where it
// stands. Made once for a search, however many targets are tried in it
type Grid = { cols: number; rows: number; walkable: Uint8Array; reachable: Uint8Array };

function center(grid: Grid, cell: number): Point {
	return {
		x: (cell % grid.cols) * CELL_SIZE + CELL_SIZE / 2,
		y: Math.floor(cell / grid.cols) * CELL_SIZE + CELL_SIZE / 2
	};
}

// Cells near a point that the mover can walk to from that point in a straight line, or from them to the point
function hooks(
	grid: Grid,
	map: GameMap,
	characters: Character[],
	mover: Character,
	point: Point,
	towardsPoint: boolean
): number[] {
	const col = Math.floor(point.x / CELL_SIZE);
	const row = Math.floor(point.y / CELL_SIZE);
	const result: number[] = [];
	for (let r = row - HOOK_RANGE; r <= row + HOOK_RANGE; r++) {
		for (let c = col - HOOK_RANGE; c <= col + HOOK_RANGE; c++) {
			if (r < 0 || c < 0 || r >= grid.rows || c >= grid.cols) continue;
			const cell = r * grid.cols + c;
			if (!grid.walkable[cell]) continue;
			const clear = towardsPoint
				? isPathClear(map, characters, mover, center(grid, cell), point)
				: isPathClear(map, characters, mover, point, center(grid, cell));
			if (clear) result.push(cell);
		}
	}
	return result;
}

// Whether the step from a cell to the one next to it, dc columns and dr rows away, can be walked: the cell there
// is walkable, and a diagonal step cuts no corner
function canStep(grid: Grid, col: number, row: number, dc: number, dr: number): boolean {
	const c = col + dc;
	const r = row + dr;
	if (r < 0 || c < 0 || r >= grid.rows || c >= grid.cols) return false;
	if (!grid.walkable[r * grid.cols + c]) return false;
	return dr === 0 || dc === 0 || (grid.walkable[row * grid.cols + c] === 1 && grid.walkable[r * grid.cols + col] === 1);
}

function buildGrid(map: GameMap, characters: Character[], mover: Character): Grid {
	const cols = Math.ceil(map.width / CELL_SIZE);
	const rows = Math.ceil(map.height / CELL_SIZE);
	const grid: Grid = { cols, rows, walkable: new Uint8Array(cols * rows), reachable: new Uint8Array(cols * rows) };
	for (let cell = 0; cell < grid.walkable.length; cell++) {
		grid.walkable[cell] = passes(map, characters, mover, center(grid, cell)) ? 1 : 0;
	}
	// Everything that can be walked to from the start, so a target cut off from it is told without a search
	const queue = hooks(grid, map, characters, mover, mover.position, false);
	for (const cell of queue) grid.reachable[cell] = 1;
	while (queue.length > 0) {
		const cell = queue.pop()!;
		const col = cell % cols;
		const row = Math.floor(cell / cols);
		for (let dr = -1; dr <= 1; dr++) {
			for (let dc = -1; dc <= 1; dc++) {
				if ((dr === 0 && dc === 0) || !canStep(grid, col, row, dc, dr)) continue;
				const next = (row + dr) * cols + col + dc;
				if (grid.reachable[next]) continue;
				grid.reachable[next] = 1;
				queue.push(next);
			}
		}
	}
	return grid;
}

// Returns the waypoints to walk through to reach the target (the target is the last one),
// or null when there is no way to get there
export function findPath(
	map: GameMap,
	characters: Character[],
	mover: Character,
	target: Point
): Point[] | null {
	return findPathWith(map, characters, mover, target, () => buildGrid(map, characters, mover));
}

// The same, but when the mover does not fit at the target (too close to a wall, an object or someone) it goes
// to the closest place it fits and can walk to, no farther than the range from the target; null when there is none
export function findPathNear(
	map: GameMap,
	characters: Character[],
	mover: Character,
	target: Point,
	range: number
): Point[] | null {
	let grid: Grid | undefined;
	const gridOf = () => (grid ??= buildGrid(map, characters, mover));
	if (fits(map, characters, mover, target)) return findPathWith(map, characters, mover, target, gridOf);

	const cells = Math.ceil(range / CELL_SIZE);
	const col = Math.floor(target.x / CELL_SIZE);
	const row = Math.floor(target.y / CELL_SIZE);
	const spots: Point[] = [];
	for (let r = Math.max(0, row - cells); r <= Math.min(gridOf().rows - 1, row + cells); r++) {
		for (let c = Math.max(0, col - cells); c <= Math.min(gridOf().cols - 1, col + cells); c++) {
			const cell = r * gridOf().cols + c;
			const spot = center(gridOf(), cell);
			if (gridOf().reachable[cell] && distance(spot, target) <= range) spots.push(spot);
		}
	}
	spots.sort((a, b) => distance(a, target) - distance(b, target));
	for (const spot of spots) {
		const path = findPathWith(map, characters, mover, spot, gridOf);
		if (path) return path;
	}
	return null;
}

// The same, with the grid made only when a straight line does not do, by the function given
function findPathWith(
	map: GameMap,
	characters: Character[],
	mover: Character,
	target: Point,
	gridOf: () => Grid
): Point[] | null {
	const start = mover.position;
	// Friends on the way are walked past, but where the walk ends the mover must have room to stand
	if (!fits(map, characters, mover, target)) return null;
	if (isPathClear(map, characters, mover, start, target)) return [target];

	const grid = gridOf();
	const { cols, rows } = grid;
	const startCells = hooks(grid, map, characters, mover, start, false);
	const goalCells = new Set(hooks(grid, map, characters, mover, target, true).filter((cell) => grid.reachable[cell]));
	if (startCells.length === 0 || goalCells.size === 0) return null;

	// A* over the grid, 8 directions
	const cost = new Float64Array(cols * rows).fill(Infinity);
	const cameFrom = new Int32Array(cols * rows).fill(-1);
	const open = new MinHeap();
	for (const cell of startCells) {
		cost[cell] = distance(start, center(grid, cell));
		open.push(cell, cost[cell] + distance(center(grid, cell), target));
	}

	let reached = -1;
	while (open.size > 0) {
		const cell = open.pop();
		if (goalCells.has(cell)) {
			reached = cell;
			break;
		}
		const col = cell % cols;
		const row = Math.floor(cell / cols);
		for (let dr = -1; dr <= 1; dr++) {
			for (let dc = -1; dc <= 1; dc++) {
				if ((dr === 0 && dc === 0) || !canStep(grid, col, row, dc, dr)) continue;
				const next = (row + dr) * cols + col + dc;
				const nextCost = cost[cell] + (dr !== 0 && dc !== 0 ? Math.SQRT2 : 1) * CELL_SIZE;
				if (nextCost >= cost[next]) continue;
				cost[next] = nextCost;
				cameFrom[next] = cell;
				open.push(next, nextCost + distance(center(grid, next), target));
			}
		}
	}
	if (reached === -1) return null;

	const points: Point[] = [target];
	for (let cell = reached; cell !== -1; cell = cameFrom[cell]) points.push(center(grid, cell));
	points.push(start);
	points.reverse();

	return smooth(points, (from, to) => isPathClear(map, characters, mover, from, to));
}

// From each point jump to the farthest later point reachable in a straight line.
// The start is dropped from the result.
function smooth(points: Point[], clear: (from: Point, to: Point) => boolean): Point[] {
	const result: Point[] = [];
	let i = 0;
	while (i < points.length - 1) {
		let j = points.length - 1;
		while (j > i + 1 && !clear(points[i], points[j])) j--;
		result.push(points[j]);
		i = j;
	}
	return result;
}

class MinHeap {
	private items: { value: number; priority: number }[] = [];

	get size() {
		return this.items.length;
	}

	push(value: number, priority: number) {
		const items = this.items;
		items.push({ value, priority });
		let i = items.length - 1;
		while (i > 0) {
			const parent = (i - 1) >> 1;
			if (items[parent].priority <= items[i].priority) break;
			[items[parent], items[i]] = [items[i], items[parent]];
			i = parent;
		}
	}

	pop(): number {
		const items = this.items;
		const top = items[0];
		const last = items.pop()!;
		if (items.length > 0) {
			items[0] = last;
			let i = 0;
			while (true) {
				const left = 2 * i + 1;
				const right = left + 1;
				let smallest = i;
				if (left < items.length && items[left].priority < items[smallest].priority) smallest = left;
				if (right < items.length && items[right].priority < items[smallest].priority)
					smallest = right;
				if (smallest === i) break;
				[items[smallest], items[i]] = [items[i], items[smallest]];
				i = smallest;
			}
		}
		return top.value;
	}
}

// Space left between the mover and the thing it stops next to
const ADJACENT_GAP = 2;
// How many spots around the thing are tried, more around a long box
const ADJACENT_SPOTS = 24;

// The path to the closest reachable spot right next to a thing (an object, a character or a door),
// or null when no spot around it can be reached
export function findPathNextTo(
	map: GameMap,
	characters: Character[],
	mover: Character,
	shape: Shape
): Point[] | null {
	const spots = pointsAroundShape(shape, characterRadius(mover) + ADJACENT_GAP, ADJACENT_SPOTS)
		.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }))
		.filter((spot) => fits(map, characters, mover, spot));
	spots.sort((a, b) => distance(mover.position, a) - distance(mover.position, b));

	// One grid for all the spots, made when the first of them needs it
	let grid: Grid | undefined;
	const gridOf = () => (grid ??= buildGrid(map, characters, mover));
	for (const spot of spots) {
		const path = findPathWith(map, characters, mover, spot, gridOf);
		if (path) return path;
	}
	return null;
}

// Already within the adjacent gap of the thing, so no need to move
export function isNextTo(mover: Character, shape: Shape): boolean {
	return shapeGap(shape, mover.position) - characterRadius(mover) <= ADJACENT_GAP + 1;
}
