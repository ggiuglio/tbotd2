// Checks the places of Waterdeep as the game reads them (src/lib/mocks/level/waterdeep/places, written from
// src/lib/mockSources/level/waterdeep/places by scripts/build-mocks.mjs: run that first). Run with
// node scripts/waterdeep/check-places.mjs [place ids...], all of them when none are given
import { existsSync } from 'node:fs';
import { closestPointOnSegment } from '$lib/engine/geometry';
import { fits } from '$lib/engine/movement';
import { findPath, findPathNextTo } from '$lib/engine/pathfinding';
import type { Character, GameMap, Point } from '$lib/engine/types';
import { PLACES, streetOf } from '$lib/level/places';
import { areas, level } from '$lib/level/levels';
import type { Area } from '$lib/level/types';

// Everything played as one map in Waterdeep, by id: its tiles and its places
const levels = areas(level('waterdeep'));
// The places of the city with a map of their own, by the place's id
const placeLevels: Record<string, Area> = Object.fromEntries(
	PLACES.filter((p) => !p.level && Object.hasOwn(levels, p.id)).map((p) => [p.id, levels[p.id]])
);
const wanted = (process.env.PLACES ?? '').split(/[\s,]+/).filter(Boolean);
const ids = wanted.length ? wanted : Object.keys(placeLevels);
const mover = { id: 'checker', size: 'medium', position: { x: 0, y: 0 } } as unknown as Character;
let problems = 0;
const problem = (id: string, text: string) => {
	problems++;
	console.log(`${id}: ${text}`);
};

// Ids must be unique over every level of the game
const seen = new Map<string, string>();
for (const [levelId, level] of Object.entries(levels)) {
	if (levelId.startsWith('waterdeep-')) continue;
	const all = [
		...level.map.doors.map((d) => d.id),
		...level.map.objects.map((o) => o.id),
		...level.npcs.map((c) => c.id),
		...(level.map.sections ?? []).map((s) => s.id)
	];
	for (const id of all) {
		const other = seen.get(id);
		// Only the places' own: the older levels share a few ids, which they may as they are never played together
		if (other && other !== levelId && (levelId in placeLevels || other in placeLevels))
			problem(levelId, `id ${id} is also used in ${other}`);
		seen.set(id, levelId);
	}
}

function reachable(map: GameMap, from: Point, target: Point, maxDistance: number): boolean {
	const m = { ...mover, position: from } as Character;
	for (let dx = -maxDistance; dx <= maxDistance; dx += 8)
		for (let dy = -maxDistance; dy <= maxDistance; dy += 8) {
			const p = { x: Math.round(target.x + dx), y: Math.round(target.y + dy) };
			if (Math.hypot(dx, dy) > maxDistance || !fits(map, [], m, p)) continue;
			if (findPath(map, [], m, p)) return true;
		}
	return false;
}

for (const id of ids) {
	const level = placeLevels[id];
	if (!PLACES.some((p) => p.id === id)) problem(id, 'not a place in places.json');
	if (!level) {
		problem(id, 'has no map (places/<id>/index.ts exporting area, then build-mocks)');
		continue;
	}
	const { npcs, partyStart } = level;
	// Doors inside the place can be opened (or unlocked) on the way: walk as if they were open
	const map = {
		...level.map,
		doors: level.map.doors.map((d) => (d.leadsTo ? d : { ...d, state: 'open' as const }))
	};
	if (partyStart.length < 4) problem(id, `${partyStart.length} partyStart spots, at least 4 wanted`);
	for (const p of partyStart) if (!fits(map, npcs, mover, p)) problem(id, `start ${p.x},${p.y} does not fit`);
	const start = partyStart[0];
	const exits = map.doors.filter((d) => d.leadsTo === streetOf(id));
	if (exits.length === 0) problem(id, `no door leads back to ${streetOf(id)}`);
	for (const door of map.doors) {
		if (door.leadsTo && !levels[door.leadsTo]) problem(id, `${door.id} leads to ${door.leadsTo}, not a level`);
		if (door.leadsTo && door.state === 'open') problem(id, `${door.id} leads to another level and is open`);
	}
	for (const door of exits) {
		const mid = closestPointOnSegment(start, door.from, door.to);
		if (!reachable(map, start, mid, 18.75 + 37.5)) problem(id, `${door.id} cannot be reached from the start`);
	}
	for (const npc of npcs) {
		if (!fits(map, npcs.filter((n) => n !== npc), npc, npc.position)) problem(id, `${npc.id} does not fit where it stands`);
		const m = { ...mover, position: start } as Character;
		if (!findPathNextTo(map, [], m, { center: npc.position, radius: 18.75 } as never))
			problem(id, `${npc.id} cannot be walked up to from the start`);
	}
	for (const object of map.objects) {
		const m = { ...mover, position: start } as Character;
		if (!findPathNextTo(map, [], m, object as never)) problem(id, `${object.id} cannot be walked up to from the start`);
	}
	for (const background of map.backgrounds ?? []) {
		if (!existsSync(`static${background.src}`)) problem(id, `background ${background.src} is missing`);
	}
	for (const wall of map.walls) {
		for (const p of [wall.from, wall.to])
			if (p.x < 0 || p.y < 0 || p.x > map.width || p.y > map.height) problem(id, `a wall runs off the map at ${p.x},${p.y}`);
	}
	console.log(`${id}: ${map.walls.length} walls, ${map.doors.length} doors, ${map.objects.length} objects, ${npcs.length} NPCs`);
}
console.log(`${ids.length} places checked, ${problems} problems`);
