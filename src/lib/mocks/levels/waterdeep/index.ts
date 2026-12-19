import type { Door, GameMap, Point, Wall } from '$lib/engine/types';
import type { Level } from '$lib/mocks/levels';
import { PLACES, levelOf } from './places/place';

// Waterdeep, cut into a grid of levels 4 wide and 16 high, from waterdeep-a1 in the north-west corner to
// waterdeep-d16 in the south-east; the tiles that are only sea are left out. Traced from the map of the city by
// scripts/waterdeep/trace.py and drawn by scripts/waterdeep/draw.mjs: do not edit the tiles by hand.
// Where a street crosses the edge between two tiles, each has a way on (a door that is a passage, see Door) that
// leads to the other, and the other has spots for the party to arrive on, by the id of that way on.
// The places the party can go into (taverns, temples, ...) have a door on their tile, leading to their own level,
// and spots in front of it to come back out on, by the place's id: see places/place.ts

// A tile as the tracer writes it. A wall is the index of its description followed by the x and y of each point of
// a line through them: one line of walls, written short
type Tile = {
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

export type WaterdeepTile = { id: string; name: string; map: GameMap; partyStart: Point[]; arrivals: Record<string, Point[]> };

const files = import.meta.glob<Tile>('./tiles/*.json', { eager: true, import: 'default' });

// The levels of the places, by the place's id: the folder each is in
const placeFiles = import.meta.glob<Level>('./places/*/index.ts', { eager: true, import: 'level' });
export const placeLevels: Record<string, Level> = Object.fromEntries(
	Object.entries(placeFiles).map(([path, level]) => [path.split('/')[2], level])
);
// Only the places with a level have a door in the city: their own, or another one named by the place
const placesIn = (tile: string) => PLACES.filter((p) => p.tile === tile && (p.level || Object.hasOwn(placeLevels, p.id)));

function walls(tile: Tile): Wall[] {
	const result: Wall[] = [];
	for (const [index, ...points] of tile.walls) {
		const description = tile.descriptions[index];
		for (let i = 0; i + 3 < points.length; i += 2) {
			result.push({
				from: { x: points[i], y: points[i + 1] },
				to: { x: points[i + 2], y: points[i + 3] },
				description
			});
		}
	}
	return result;
}

// By id, in no particular order
export const waterdeep: WaterdeepTile[] = Object.values(files).map((tile) => ({
	id: tile.id,
	name: tile.name,
	map: {
		width: tile.width,
		height: tile.height,
		walls: walls(tile),
		doors: [
			...tile.doors,
			...placesIn(tile.id).map((p): Door => ({ ...p.door, state: 'closed', leadsTo: levelOf(p) }))
		],
		objects: [],
		backgrounds: [{ src: `/maps/waterdeep/${tile.id}.svg`, area: { x: 0, y: 0, width: tile.width, height: tile.height } }]
	},
	partyStart: tile.partyStart,
	// Coming back out of a place, by the id of its level
	arrivals: { ...tile.arrivals, ...Object.fromEntries(placesIn(tile.id).map((p) => [levelOf(p), p.arrivals])) }
}));

// How the tiles lie in the city, for the minimap: a grid of tiles of the same size, see waterdeepTile()
export const WATERDEEP = {
	cols: 4,
	rows: 16,
	tileWidth: 7120,
	tileHeight: 3628,
	// The whole city, small, its size that of the grid divided by the scale of the tracing (8)
	overview: '/maps/waterdeep/overview.svg'
};

// Where the level with this id lies in the grid of Waterdeep, from 0 at the north-west corner;
// undefined when it is not a level of Waterdeep
export function waterdeepTile(id: string): { col: number; row: number } | undefined {
	const match = /^waterdeep-([a-d])(\d+)$/.exec(id);
	if (!match) return undefined;
	return { col: match[1].charCodeAt(0) - 'a'.charCodeAt(0), row: Number(match[2]) - 1 };
}
