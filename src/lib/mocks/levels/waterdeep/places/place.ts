import type { Door, Point } from '$lib/engine/types';
import data from '../places.json';

// The places of Waterdeep the party can go into, each with its door on a street of the city: written by
// scripts/waterdeep/places.py, which says where each one stands. Each has its own level, by the place's id, in a
// folder of its own here (<id>/index.ts, exporting `level`); a place without one has no door in the city yet
export type Place = {
	id: string;
	name: string;
	// One of the ids in ../wards.json
	ward: string;
	// What it is: tavern, inn, shop, guild, temple, fortress, palace, tower, arena, maze, villa, crypt
	kind: string;
	// What it is like, to build its level from
	about: string;
	// The id of its level, when it is not the place's own in places/<id>: e.g. the Drunken Calf's is the crypt
	level?: string;
	// The tile of the city its door is on, and the door, in that tile's pixels
	tile: string;
	door: Omit<Door, 'state' | 'leadsTo'>;
	// Where the party stands in front of the door, coming back out
	arrivals: Point[];
	// Where its name is written on the tile, behind the door, and in pixels of the whole city for the minimap
	label: { x: number; y: number; angle: number };
	city: Point;
};

export const PLACES = data.places as Place[];

export function place(id: string): Place {
	const found = PLACES.find((p) => p.id === id);
	if (!found) throw new Error(`No place of Waterdeep has the id ${id}`);
	return found;
}

// The level the door of a place leads to
export function levelOf(p: Place): string {
	return p.level ?? p.id;
}

// The level a place's own door leads back to: the tile of the city its door is on
export function streetOf(id: string): string {
	return place(id).tile;
}
