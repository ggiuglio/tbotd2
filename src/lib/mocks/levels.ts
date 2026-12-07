import type { Character, GameMap, Point } from '$lib/engine/types';
import { npcs as cryptNpcs, partyStart as cryptPartyStart } from './levels/crypt/characters';
import { map as cryptMap } from './levels/crypt/map';
import { npcs as experimentNpcs, partyStart as experimentPartyStart } from './levels/experiment/characters';
import { map as experimentMap } from './levels/experiment/map';
import { arrivals as streetArrivals, npcs as streetNpcs, partyStart as streetPartyStart } from './levels/street/characters';
import { map as streetMap } from './levels/street/map';
import type { PartyMember } from './party';

// What a level starts with: its name, the map, the NPCs on it and where the party stands, one spot per member
// in the order of the party. Arrivals are the spots to use instead when the party comes from another level,
// by that level's id, e.g. in front of the door that leads back to it
export type Level = {
	// Shown to the player, e.g. in the list of saved games
	name: string;
	map: GameMap;
	npcs: Character[];
	partyStart: Point[];
	arrivals?: Record<string, Point[]>;
};

// Temporary hardcoded levels, by id. The game starts in the street, whose doors lead to the others
// (see Door.leadsTo); ?level= in the page URL goes straight to one:
// the crypt is the adventure (the inn, the crypt and the goblin lair), the experiment a testing ground
export const levels: Record<string, Level> = {
	street: { name: 'The street', map: streetMap, npcs: streetNpcs, partyStart: streetPartyStart, arrivals: streetArrivals },
	crypt: { name: 'The inn and the crypt', map: cryptMap, npcs: cryptNpcs, partyStart: cryptPartyStart },
	experiment: { name: 'The old manor', map: experimentMap, npcs: experimentNpcs, partyStart: experimentPartyStart }
};

export const DEFAULT_LEVEL = 'street';

// The id itself when there is a level with it, the default one otherwise
export function levelId(id: string): string {
	return Object.hasOwn(levels, id) ? id : DEFAULT_LEVEL;
}

// The level with this id, or the default one when there is none
export function level(id: string): Level {
	return levels[levelId(id)];
}

// Everyone on the level when it starts: the party, placed on its starting spots, then the NPCs.
// Coming from another level, given by its id, the party stands on the spots for arriving from there, if any.
// A level with fewer spots than party members cannot be started
export function levelCharacters(level: Level, party: PartyMember[], from?: string): Character[] {
	const spots = (from !== undefined && level.arrivals?.[from]) || level.partyStart;
	if (spots.length < party.length) {
		throw new Error(`The level has ${spots.length} starting spots for a party of ${party.length}`);
	}
	return [...party.map((member, index) => ({ ...member, position: spots[index] })), ...level.npcs];
}
