import type { Campaign } from '$lib/campaign/types';
import { gameMap, type StoredMap } from '$lib/level/storedMap';
import type { Level, LevelMap, Place } from '$lib/level/types';
import freePlay from './campaign/free-play.json';
import ub from './campaign/ub.json';

// Temporary hardcoded data, all of it JSON: what the backend will answer with. Written from $lib/mockSources by
// scripts/build-mocks.mjs: do not edit the files by hand

// In the order they are listed
const campaigns = [ub, freePlay] as unknown as Campaign[];

// A map, and what has one, as they are in the files: with the walls written short, see storedMap()
type Stored<T extends { map: unknown }> = Omit<T, 'map'> & { map: StoredMap };

// By the folder each is in: level/<level id>/level.json, without the maps of its main location, which are in
// level/<level id>/maps/<map id>.json, and its places in level/<level id>/places/<place id>.json
const levels = import.meta.glob<Omit<Level, 'main'> & { main: Omit<Level['main'], 'maps'> }>('./level/*/level.json', {
	eager: true,
	import: 'default'
});
const maps = import.meta.glob<Stored<LevelMap>>('./level/*/maps/*.json', { eager: true, import: 'default' });
const places = import.meta.glob<Stored<Place>>('./level/*/places/*.json', { eager: true, import: 'default' });

// The campaigns, in the order they are listed
export function listCampaigns(): Campaign[] {
	return campaigns;
}

// The campaign with this id: its characters, its chapters and their scenes. Undefined when there is none
export function loadCampaign(id: string): Campaign | undefined {
	return campaigns.find((c) => c.id === id);
}

// The level with this id: its main location, with its maps and its NPCs, and what its places are called.
// Undefined when there is none
export function loadLevel(id: string): Level | undefined {
	const level = levels[`./level/${id}/level.json`];
	if (!level) return undefined;
	const folder = `./level/${id}/maps/`;
	const own = Object.entries(maps)
		.filter(([path]) => path.startsWith(folder))
		.map(([, stored]): LevelMap => ({ ...stored, map: gameMap(stored.map) }));
	return { ...level, main: { ...level.main, maps: own } };
}

// The place of the level with these ids: its map and its NPCs. Undefined when there is none
export function loadPlace(levelId: string, placeId: string): Place | undefined {
	const stored = places[`./level/${levelId}/places/${placeId}.json`];
	return stored && { ...stored, map: gameMap(stored.map) };
}
