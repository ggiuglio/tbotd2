import { distance } from './geometry';
import type { Character, Point } from './types';

// Pixels per second
const MOVE_SPEED = 400;
const MIN_DURATION_MS = 150;

export type MoveAnimation = {
	id: string;
	// Starting position followed by the waypoints
	path: Point[];
	// Distance walked when reaching each point of the path
	distances: number[];
	start: number;
	duration: number;
	// At an even pace from start to end, instead of easing in and out: for walks made of short steps one after another
	linear?: boolean;
};

// How a walk is shown: it starts after the delay, in milliseconds (until then the character stands where it is),
// at the speed in pixels per second (the usual one when omitted), and linear when it is one of many short steps
export type MoveOptions = { delay?: number; speed?: number; linear?: boolean };

export function startMove(
	character: Character,
	waypoints: Point[],
	now: number,
	{ delay = 0, speed = MOVE_SPEED, linear = false }: MoveOptions = {}
): MoveAnimation {
	const path = [character.position, ...waypoints];
	const distances = [0];
	for (let i = 1; i < path.length; i++) {
		distances.push(distances[i - 1] + distance(path[i - 1], path[i]));
	}
	const total = distances[distances.length - 1];
	const duration = Math.max(MIN_DURATION_MS, (total / speed) * 1000);
	return { id: character.id, path, distances, start: now + delay, duration, linear };
}

// How long after it starts the walk has covered these pixels, in milliseconds, e.g. to let a follower wait until
// the leader has walked the gap between them; the whole duration when the walk is shorter
export function timeToWalk(animation: MoveAnimation, pixels: number): number {
	const total = animation.distances[animation.distances.length - 1];
	if (total === 0 || pixels >= total) return animation.duration;
	return easeInOutInverse(pixels / total) * animation.duration;
}

export function isMoveFinished(animation: MoveAnimation, now: number): boolean {
	return progress(animation, now) >= 1;
}

// Characters as they should be drawn at the given time
export function applyMove(characters: Character[], animation: MoveAnimation, now: number): Character[] {
	const position = shownAt(animation, now);
	return characters.map((c) => (c.id === animation.id ? { ...c, position } : c));
}

// Where the walker is shown at the given time, and the rest of its walk from there to the end
export function walkAhead(animation: MoveAnimation, now: number): Point[] {
	const at = shownAt(animation, now);
	const t = animation.linear ? progress(animation, now) : easeInOut(progress(animation, now));
	const walked = t * animation.distances[animation.distances.length - 1];
	return [at, ...animation.path.filter((_, i) => animation.distances[i] > walked)];
}

function shownAt(animation: MoveAnimation, now: number): Point {
	const t = progress(animation, now);
	return positionAt(animation, animation.linear ? t : easeInOut(t));
}

// Position along the path, t going from 0 (start) to 1 (end)
function positionAt(animation: MoveAnimation, t: number): Point {
	const { path, distances } = animation;
	const walked = t * distances[distances.length - 1];
	for (let i = 1; i < path.length; i++) {
		if (walked > distances[i]) continue;
		const length = distances[i] - distances[i - 1];
		const s = length === 0 ? 1 : (walked - distances[i - 1]) / length;
		const from = path[i - 1];
		const to = path[i];
		return { x: from.x + (to.x - from.x) * s, y: from.y + (to.y - from.y) * s };
	}
	return path[path.length - 1];
}

function progress(animation: MoveAnimation, now: number): number {
	return Math.max(0, Math.min(1, (now - animation.start) / animation.duration));
}

function easeInOut(t: number): number {
	return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

// The time, from 0 to 1, at which easeInOut() reaches the share of the walk
function easeInOutInverse(share: number): number {
	return share <= 0.5 ? Math.sqrt(share / 2) : 1 - Math.sqrt((1 - share) / 2);
}
