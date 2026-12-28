import type { GameMap, Point, Rect, Section } from './types';

function contains(rect: Rect, { x, y }: Point): boolean {
	return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

// The section the point is in, if any
export function sectionAt(map: GameMap, point: Point): Section | undefined {
	return map.sections?.find((s) => s.areas.some((area) => contains(area, point)));
}

// Whether the point can be seen on the map: in a displayed section, or anywhere on a map without sections
export function isRevealedAt(map: GameMap, point: Point): boolean {
	if (!map.sections?.length) return true;
	return sectionAt(map, point)?.view === 'display';
}

// The areas of the displayed sections; null on a map without sections, where nothing is hidden
export function revealedAreas(map: GameMap): Rect[] | null {
	if (!map.sections?.length) return null;
	return map.sections.filter((s) => s.view === 'display').flatMap((s) => s.areas);
}
