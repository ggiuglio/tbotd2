import { relinked } from '$lib/engine/characters';
import type { Character } from '$lib/engine/types';
import { loadLevel, loadPlace } from '$lib/mocks';
import type { Area, Level, PartyMember } from './types';

// The level played until a scene starts another
const DEFAULT_LEVEL = 'waterdeep';

// The levels loaded so far, by id, and the areas made of their maps and places: each is only asked for once
const loaded = new Map<string, Level>();
const loadedAreas = new Map<string, Area>();

// The level with this id. There must be one: scenes name the level they are played in
export function level(id: string): Level {
	let found = loaded.get(id);
	if (!found) {
		found = loadLevel(id);
		if (!found) throw new Error(`There is no level ${id}`);
		loaded.set(id, found);
	}
	return found;
}

// Whether the level has an area with this id: a map of its main location or one of its places
function has(of: Level, id: string): boolean {
	return of.main.maps.some((m) => m.id === id) || of.places.some((p) => p.id === id);
}

// What is played as one map in the level, by its id: a map of its main location, with the NPCs that start on it,
// or one of its places, loaded the first time it is asked for. There must be one, see has()
function areaOf(of: Level, id: string): Area {
	const key = `${of.id}/${id}`;
	let found = loadedAreas.get(key);
	if (!found) {
		const map = of.main.maps.find((m) => m.id === id);
		if (map) {
			const { id: _, ...rest } = map;
			found = {
				...rest,
				// The party starts on the level's own spots, when it has some
				partyStart: id === of.start && of.partyStart ? of.partyStart : map.partyStart,
				npcs: of.main.npcs.filter((npc) => npc.tile === id).map(({ tile: _, ...npc }) => relinked(npc))
			};
		} else {
			const place = loadPlace(of.id, id);
			if (!place) throw new Error(`The level ${of.id} has no place ${id}`);
			const { id: _, description: __, ...rest } = place;
			found = { ...rest, npcs: place.npcs.map(relinked) };
		}
		loadedAreas.set(key, found);
	}
	return found;
}

// Everything in a level that is played as one map, by id: the maps of its main location and its places
export function areas(of: Level): Record<string, Area> {
	const ids = [...of.main.maps.map((m) => m.id), ...of.places.map((p) => p.id)];
	return Object.fromEntries(ids.map((id) => [id, areaOf(of, id)]));
}

// The level being played. Until a scene starts it is the default one: Waterdeep
let current = level(DEFAULT_LEVEL);

// Makes the level with this id the one being played
export function playLevel(id: string) {
	current = level(id);
}

// Whether the level with this id has an area with the other one
export function hasAreaIn(levelId: string, areaId: string): boolean {
	return has(level(levelId), areaId);
}

// Whether the level being played has an area with this id
export function hasArea(id: string): boolean {
	return has(current, id);
}

// The id of the area the party starts the level being played in
export function startArea(): string {
	return current.start;
}

// The id itself when the level being played has an area with it, the one the party starts in otherwise
export function areaId(id: string): string {
	return hasArea(id) ? id : current.start;
}

// The area of the level being played with this id, or the one the party starts in when there is none
export function area(id: string): Area {
	return areaOf(current, areaId(id));
}

// Everyone on the area when it starts: the party, placed on its starting spots, then the NPCs.
// Coming from another area, given by its id and the id of the door it came through, the party stands on the spots
// for arriving through that door, or else from that area, if any.
// An area with fewer spots than party members cannot be started
export function areaCharacters(area: Area, party: PartyMember[], from?: string, through?: string): Character[] {
	const spots =
		(through !== undefined && area.arrivals?.[through]) ||
		(from !== undefined && area.arrivals?.[from]) ||
		area.partyStart;
	if (spots.length < party.length) {
		throw new Error(`The area has ${spots.length} starting spots for a party of ${party.length}`);
	}
	return [...party.map((member, index) => ({ ...member, position: spots[index] })), ...area.npcs];
}
