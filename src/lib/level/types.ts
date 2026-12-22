import type { Character, Door, GameMap, Point } from '$lib/engine/types';

// A party member before a level places them on its map
export type PartyMember = Omit<Character, 'position'>;

// One map as it is played: its name, the map, the NPCs on it and where the party stands, one spot per member
// in the order of the party. Arrivals are the spots to use instead when the party comes from another map of the
// level: by the id of the door it came through, or else by that map's id, e.g. in front of the door that leads back
// to it. Every map and every place of a level is played as one, see areas() in levels.ts
export type Area = {
	// Shown to the player, e.g. in the list of saved games
	name: string;
	map: GameMap;
	npcs: Character[];
	partyStart: Point[];
	arrivals?: Record<string, Point[]>;
};

// A map of the main location of a level, by its id: what the doors that lead to it name, see Door.leadsTo
export type LevelMap = {
	id: string;
	name: string;
	map: GameMap;
	partyStart: Point[];
	arrivals?: Record<string, Point[]>;
};

// An NPC of the main location: the tile is the id of the map it starts on
export type LocationNpc = Character & { tile: string };

// Somewhere the party can go into from the main location, e.g. a tavern: a map of its own, by its id, and the NPCs in it
export type Place = {
	id: string;
	name: string;
	description: string;
	map: GameMap;
	npcs: Character[];
	partyStart: Point[];
	arrivals?: Record<string, Point[]>;
};

// What a level says about a place in it: the place itself, with its map and its NPCs, is loaded when the party
// goes into it
export type PlaceSummary = { id: string; name: string; description: string };

// Where a scene is played: a main location, e.g. a city, made of one or more maps with the NPCs on them, and the
// places in it. The party starts on the map of the main location with the id in `start`, on that map's starting
// spots or on the level's own when it has some. The ids of the maps and of the places are unique within the level
export type Level = {
	id: string;
	name: string;
	start: string;
	partyStart?: Point[];
	main: { maps: LevelMap[]; npcs: LocationNpc[] };
	places: PlaceSummary[];
};

// Where a place of Waterdeep stands in the city, with its door on a street: written by
// scripts/waterdeep/places.py, which says where each one stands. Each has its own level, by the place's id, in a
// folder of its own in $lib/mockSources/level/waterdeep/places (<id>/index.ts, exporting `area`); a place without one has no door in the city yet
export type PlaceSite = {
	id: string;
	name: string;
	// One of the ids in $lib/mocks/level/waterdeep/wards.json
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
