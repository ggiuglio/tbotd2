import data from '$lib/mocks/level/waterdeep/places.json';
import type { PlaceSite } from './types';

// The places of Waterdeep the party can go into, see PlaceSite
export const PLACES = data.places as PlaceSite[];

export function place(id: string): PlaceSite {
	const found = PLACES.find((p) => p.id === id);
	if (!found) throw new Error(`No place of Waterdeep has the id ${id}`);
	return found;
}

// The level the door of a place leads to
export function levelOf(p: PlaceSite): string {
	return p.level ?? p.id;
}

// The level a place's own door leads back to: the tile of the city its door is on
export function streetOf(id: string): string {
	return place(id).tile;
}
