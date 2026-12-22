import type { Door, Point } from '$lib/engine/types';
import { levelOf } from '$lib/level/places';
import { gameMap } from '$lib/level/storedMap';
import type { LevelMap, PlaceSite } from '$lib/level/types';

// Waterdeep, cut into a grid of levels 4 wide and 16 high, from waterdeep-a1 in the north-west corner to
// waterdeep-d16 in the south-east; the tiles that are only sea are left out. Traced from the map of the city by
// scripts/waterdeep/trace.py and drawn by scripts/waterdeep/draw.mjs: do not edit the tiles by hand.
// Where a street crosses the edge between two tiles, each has a way on (a door that is a passage, see Door) that
// leads to the other, and the other has spots for the party to arrive on, by the id of that way on.
// The places the party can go into (taverns, temples, ...) have a door on their tile, leading to their own level,
// and spots in front of it to come back out on, by the place's id: see $lib/level/places.ts

// A tile as the tracer writes it. A wall is the index of its description followed by the x and y of each point of
// a line through them: one line of walls, written short
export type Tile = {
	id: string;
	name: string;
	width: number;
	height: number;
	descriptions: string[];
	walls: number[][];
	doors: Door[];
	partyStart: Point[];
	arrivals: Record<string, Point[]>;
};

// The map of a tile, with the doors of the places on it that the party can go into
export function tileMap(tile: Tile, places: PlaceSite[]): LevelMap {
	return {
		id: tile.id,
		name: tile.name,
		map: gameMap({
			width: tile.width,
			height: tile.height,
			descriptions: tile.descriptions,
			walls: tile.walls,
			doors: [...tile.doors, ...places.map((p): Door => ({ ...p.door, state: 'closed', leadsTo: levelOf(p) }))],
			objects: [],
			backgrounds: [{ src: `/maps/waterdeep/${tile.id}.svg`, area: { x: 0, y: 0, width: tile.width, height: tile.height } }]
		}),
		partyStart: tile.partyStart,
		// Coming back out of a place, by the id of its level
		arrivals: { ...tile.arrivals, ...Object.fromEntries(places.map((p) => [levelOf(p), p.arrivals])) }
	};
}
