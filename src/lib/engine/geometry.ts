import type { Box, Point, Shape } from './types';

// Map scale: a medium character (0.75 m radius) is 37.5 pixels wide
export const PIXELS_PER_METER = 25;

// Most pixels between two spots around a box, see pointsAroundShape()
const BOX_SPOT_SPACING = 15;

export function distance(a: Point, b: Point): number {
	return Math.hypot(b.x - a.x, b.y - a.y);
}

// Length of the path from the start through every waypoint
export function pathLength(start: Point, waypoints: Point[]): number {
	let length = 0;
	let from = start;
	for (const to of waypoints) {
		length += distance(from, to);
		from = to;
	}
	return length;
}

// The same path cut short after the given length: the waypoints up to there, ending at the cut point
export function truncatePath(start: Point, waypoints: Point[], length: number): Point[] {
	const result: Point[] = [];
	let from = start;
	let left = length;
	for (const to of waypoints) {
		const step = distance(from, to);
		if (step >= left) {
			const t = step === 0 ? 0 : left / step;
			result.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
			return result;
		}
		result.push(to);
		left -= step;
		from = to;
	}
	return result;
}

export function closestPointOnSegment(p: Point, a: Point, b: Point): Point {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const lengthSq = dx * dx + dy * dy;
	if (lengthSq === 0) return a;
	const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq));
	return { x: a.x + t * dx, y: a.y + t * dy };
}

export function pointSegmentDistance(p: Point, a: Point, b: Point): number {
	return distance(p, closestPointOnSegment(p, a, b));
}

export function segmentDistance(a: Point, b: Point, c: Point, d: Point): number {
	if (segmentsCross(a, b, c, d)) return 0;
	return Math.min(
		pointSegmentDistance(a, c, d),
		pointSegmentDistance(b, c, d),
		pointSegmentDistance(c, a, b),
		pointSegmentDistance(d, a, b)
	);
}

// Strict crossing only; touching and collinear cases are covered by the point distances
export function segmentsCross(a: Point, b: Point, c: Point, d: Point): boolean {
	const o1 = cross(a, b, c);
	const o2 = cross(a, b, d);
	const o3 = cross(c, d, a);
	const o4 = cross(c, d, b);
	return o1 * o2 < 0 && o3 * o4 < 0;
}

function cross(o: Point, a: Point, b: Point): number {
	return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

// The strip between two circles: the two lines joining the opposite sides of the circles,
// at right angles to the line between the centers. Its four corners, in drawing order
export function band(a: Point, radiusA: number, b: Point, radiusB: number): Point[] {
	const length = distance(a, b) || 1;
	// Unit vector at right angles to a -> b
	const nx = -(b.y - a.y) / length;
	const ny = (b.x - a.x) / length;
	return [
		{ x: a.x + nx * radiusA, y: a.y + ny * radiusA },
		{ x: b.x + nx * radiusB, y: b.y + ny * radiusB },
		{ x: b.x - nx * radiusB, y: b.y - ny * radiusB },
		{ x: a.x - nx * radiusA, y: a.y - ny * radiusA }
	];
}

// Evenly spaced points on a circle, starting from the right and going around
export function pointsAround(center: Point, radius: number, count: number): Point[] {
	return Array.from({ length: count }, (_, i) => {
		const angle = (i / count) * Math.PI * 2;
		return { x: center.x + Math.cos(angle) * radius, y: center.y + Math.sin(angle) * radius };
	});
}

// The four corners of a box, in drawing order from the top left
function corners(box: Box): Point[] {
	const left = box.center.x - box.width / 2;
	const right = box.center.x + box.width / 2;
	const top = box.center.y - box.height / 2;
	const bottom = box.center.y + box.height / 2;
	return [
		{ x: left, y: top },
		{ x: right, y: top },
		{ x: right, y: bottom },
		{ x: left, y: bottom }
	];
}

// Gap between the point and the edge of the shape, negative inside it
export function shapeGap(shape: Shape, p: Point): number {
	if ('radius' in shape) return distance(p, shape.center) - shape.radius;
	const dx = Math.abs(p.x - shape.center.x) - shape.width / 2;
	const dy = Math.abs(p.y - shape.center.y) - shape.height / 2;
	if (dx <= 0 && dy <= 0) return Math.max(dx, dy);
	return Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
}

// The segment passes through the inside of the shape; only touching its edge does not count
export function segmentCrossesShape(shape: Shape, a: Point, b: Point): boolean {
	if ('radius' in shape) return pointSegmentDistance(shape.center, a, b) < shape.radius;
	// The stretch of the segment (from 0 at a to 1 at b) inside the box, clipped one axis at a time
	let enter = 0;
	let leave = 1;
	const axes = [
		{ from: a.x, delta: b.x - a.x, center: shape.center.x, half: shape.width / 2 },
		{ from: a.y, delta: b.y - a.y, center: shape.center.y, half: shape.height / 2 }
	];
	for (const { from, delta, center, half } of axes) {
		if (delta === 0) {
			if (Math.abs(from - center) >= half) return false;
			continue;
		}
		const t1 = (center - half - from) / delta;
		const t2 = (center + half - from) / delta;
		enter = Math.max(enter, Math.min(t1, t2));
		leave = Math.min(leave, Math.max(t1, t2));
	}
	return enter < leave;
}

// Gap between the segment and the edge of the shape, 0 or less when it passes through it
export function shapeSegmentGap(shape: Shape, a: Point, b: Point): number {
	if ('radius' in shape) return pointSegmentDistance(shape.center, a, b) - shape.radius;
	if (segmentCrossesShape(shape, a, b)) return 0;
	const [c1, c2, c3, c4] = corners(shape);
	return Math.min(
		segmentDistance(a, b, c1, c2),
		segmentDistance(a, b, c2, c3),
		segmentDistance(a, b, c3, c4),
		segmentDistance(a, b, c4, c1)
	);
}

// Evenly spaced points all around the shape, at the given gap from its edge; at least the count,
// more around a long box so they stay close to each other
export function pointsAroundShape(shape: Shape, gap: number, count: number): Point[] {
	if ('radius' in shape) return pointsAround(shape.center, shape.radius + gap, count);
	const [c1, c2, c3, c4] = corners(shape);
	const sides = [
		[c1, c2],
		[c2, c3],
		[c3, c4],
		[c4, c1]
	];
	const perimeter = 2 * (shape.width + shape.height);
	const spacing = Math.min(perimeter / count, BOX_SPOT_SPACING);
	const points: Point[] = [];
	for (const [from, to] of sides) {
		// Unit vectors along the side and out of the box
		const length = distance(from, to);
		const along = { x: (to.x - from.x) / length, y: (to.y - from.y) / length };
		const out = { x: along.y, y: -along.x };
		const steps = Math.max(1, Math.round(length / spacing));
		for (let i = 0; i < steps; i++) {
			const t = (i / steps) * length;
			points.push({
				x: from.x + along.x * t + out.x * gap,
				y: from.y + along.y * t + out.y * gap
			});
		}
		// Straight out of the corner at the end of the side, at the same gap
		const diagonal = gap * Math.SQRT1_2;
		points.push({
			x: to.x + (along.x + out.x) * diagonal,
			y: to.y + (along.y + out.y) * diagonal
		});
	}
	return points;
}

// A cone on the map: from its apex, in a direction (radians, clockwise from east as the canvas turns),
// as long as its length in pixels and opening by the angle in degrees
export type Cone = { apex: Point; direction: number; length: number; angle: number };

// The cone from the apex towards the point; undefined when the point is the apex, which gives no direction
export function coneTowards(apex: Point, towards: Point, length: number, angle: number): Cone | undefined {
	if (towards.x === apex.x && towards.y === apex.y) return undefined;
	return { apex, direction: Math.atan2(towards.y - apex.y, towards.x - apex.x), length, angle };
}

// Whether a circle is at least partly inside the cone
export function inCone(cone: Cone, center: Point, radius: number): boolean {
	const far = distance(cone.apex, center);
	if (far - radius > cone.length) return false;
	if (far <= radius) return true;
	const towards = Math.atan2(center.y - cone.apex.y, center.x - cone.apex.x);
	// The smallest angle between the two directions
	const off = Math.abs(Math.atan2(Math.sin(towards - cone.direction), Math.cos(towards - cone.direction)));
	const half = (cone.angle * Math.PI) / 360;
	return off <= half + Math.asin(Math.min(1, radius / far));
}

// A square on the map: the middle of one side at the apex, reaching away from it in the direction
// (radians, clockwise from east as the canvas turns) by its side in pixels
export type Square = { apex: Point; direction: number; side: number };

// Where a spell's area lies on the map
export type AreaShape = Cone | Square;

export function isSquare(area: AreaShape): area is Square {
	return 'side' in area;
}

// The square from the apex towards the point; undefined when the point is the apex, which gives no direction
export function squareTowards(apex: Point, towards: Point, side: number): Square | undefined {
	if (towards.x === apex.x && towards.y === apex.y) return undefined;
	return { apex, direction: Math.atan2(towards.y - apex.y, towards.x - apex.x), side };
}

// Whether a circle is at least partly inside the square
export function inSquare(square: Square, center: Point, radius: number): boolean {
	const dx = center.x - square.apex.x;
	const dy = center.y - square.apex.y;
	const cos = Math.cos(square.direction);
	const sin = Math.sin(square.direction);
	// Along the square, away from the apex, and across it
	const along = dx * cos + dy * sin;
	const across = -dx * sin + dy * cos;
	const half = square.side / 2;
	const nearAlong = Math.max(0, Math.min(square.side, along));
	const nearAcross = Math.max(-half, Math.min(half, across));
	return Math.hypot(along - nearAlong, across - nearAcross) <= radius;
}

// The outline of a cone or a square as an SVG path, scaled, e.g. by the zoom of the map
export function areaPath(area: AreaShape, scale = 1): string {
	if (!isSquare(area)) return conePath(area, scale);
	const { apex, direction, side } = area;
	const corner = (along: number, across: number) => {
		const x = (apex.x + Math.cos(direction) * along - Math.sin(direction) * across) * scale;
		const y = (apex.y + Math.sin(direction) * along + Math.cos(direction) * across) * scale;
		return `${x} ${y}`;
	};
	const half = side / 2;
	return `M${corner(0, -half)} L${corner(side, -half)} L${corner(side, half)} L${corner(0, half)} Z`;
}

// The outline of the cone as an SVG path, scaled, e.g. by the zoom of the map: a circle for one opening all the way round
export function conePath(cone: Cone, scale = 1): string {
	if (cone.angle >= 360) {
		const r = cone.length * scale;
		const { x, y } = { x: cone.apex.x * scale, y: cone.apex.y * scale };
		return `M${x - r} ${y} A${r} ${r} 0 1 0 ${x + r} ${y} A${r} ${r} 0 1 0 ${x - r} ${y} Z`;
	}
	const half = (cone.angle * Math.PI) / 360;
	const corner = (turn: number) => ({
		x: (cone.apex.x + Math.cos(cone.direction + turn) * cone.length) * scale,
		y: (cone.apex.y + Math.sin(cone.direction + turn) * cone.length) * scale
	});
	const from = corner(-half);
	const to = corner(half);
	const radius = cone.length * scale;
	return (
		`M${cone.apex.x * scale} ${cone.apex.y * scale} L${from.x} ${from.y} ` +
		`A${radius} ${radius} 0 0 1 ${to.x} ${to.y} Z`
	);
}
