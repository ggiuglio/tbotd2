import type { Point, Wall } from '$lib/engine/types';

// Round rooms and towers, e.g. the alchemist's tower. scripts/draw-mage-tower.mjs draws them from the same numbers

// The point on a circle at the angle, in degrees: 0 east, 90 south (y grows down the map). Rounded to a tenth,
// so a wall and the door in its gap meet exactly
export function pointOnCircle(center: Point, r: number, degrees: number): Point {
	const radians = ((((degrees % 360) + 360) % 360) * Math.PI) / 180;
	return { x: Math.round((center.x + Math.cos(radians) * r) * 10) / 10, y: Math.round((center.y + Math.sin(radians) * r) * 10) / 10 };
}

// The wall of a round room, in straight stretches of at most 15 degrees, with gaps for doors and ways through,
// each from one angle to another (clockwise, e.g. [-9, 9] east)
export function roundRoomWalls(center: Point, r: number, gaps: [number, number][], description: string): Wall[] {
	const sorted = [...gaps].sort((a, b) => a[0] - b[0]);
	const walls: Wall[] = [];
	sorted.forEach(([, from], i) => {
		const to = i + 1 < sorted.length ? sorted[i + 1][0] : sorted[0][0] + 360;
		const count = Math.ceil((to - from) / 15);
		for (let k = 0; k < count; k++) {
			walls.push({
				from: pointOnCircle(center, r, from + ((to - from) * k) / count),
				to: pointOnCircle(center, r, from + ((to - from) * (k + 1)) / count),
				description
			});
		}
	});
	return walls;
}
