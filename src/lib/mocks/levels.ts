import type { Character, GameMap, Point } from '$lib/engine/types';
import { campaignLevels } from './campaigns';
import { npcs as cryptNpcs, partyStart as cryptPartyStart } from './levels/crypt/characters';
import { map as cryptMap } from './levels/crypt/map';
import { npcs as experimentNpcs, partyStart as experimentPartyStart } from './levels/experiment/characters';
import { map as experimentMap } from './levels/experiment/map';
import { arrivals as streetArrivals, npcs as streetNpcs, partyStart as streetPartyStart } from './levels/street/characters';
import { map as streetMap } from './levels/street/map';
import { placeLevels, waterdeep } from './levels/waterdeep';
import { place } from './levels/waterdeep/places/place';
import { npcs as southernWardNpcs } from './levels/waterdeep/street/southern-ward';
import type { PartyMember } from './party';

// What a level starts with: its name, the map, the NPCs on it and where the party stands, one spot per member
// in the order of the party. Arrivals are the spots to use instead when the party comes from another level:
// by the id of the door it came through, or else by that level's id, e.g. in front of the door that leads back to it
export type Level = {
	// Shown to the player, e.g. in the list of saved games
	name: string;
	map: GameMap;
	npcs: Character[];
	partyStart: Point[];
	arrivals?: Record<string, Point[]>;
};

// Temporary hardcoded levels, by id. The game starts in Waterdeep, at the door of the Drunken Calf (see DEFAULT_LEVEL);
// the street's doors lead to Waterdeep and the old manor (see Door.leadsTo); ?level= in the page URL goes straight to
// one: the crypt is the adventure (the Drunken Calf, its crypt and the goblin lair), the experiment a testing ground,
// and waterdeep-a1 to waterdeep-d16 the city of Waterdeep, each tile leading on to its neighbours and to the places
// on it (taverns, temples, ...), each a level by its own id, see levels/waterdeep/places. The levels of the chapters of the
// campaigns join them, see campaigns/
const START = place('drunken-calf');

export const levels: Record<string, Level> = {
	street: { name: 'The street', map: streetMap, npcs: streetNpcs, partyStart: streetPartyStart, arrivals: streetArrivals },
	crypt: { name: 'The Drunken Calf and its crypt', map: cryptMap, npcs: cryptNpcs, partyStart: cryptPartyStart },
	experiment: { name: 'The old manor', map: experimentMap, npcs: experimentNpcs, partyStart: experimentPartyStart },
	...Object.fromEntries(
		waterdeep.map(({ id, name, map, partyStart, arrivals }) => [
			id,
			// The tile a new game starts on: the party stands at the door of the inn, with folk about on the street
			id === START.tile
				? { name, map, npcs: southernWardNpcs, partyStart: START.arrivals, arrivals }
				: { name, map, npcs: [], partyStart, arrivals }
		])
	),
	...placeLevels,
	...campaignLevels
};

// Where a new game starts: Waterdeep, in the Southern Ward, at the door of the Drunken Calf (the inn of the crypt)
export const DEFAULT_LEVEL = START.tile;

// The id itself when there is a level with it, the default one otherwise
export function levelId(id: string): string {
	return Object.hasOwn(levels, id) ? id : DEFAULT_LEVEL;
}

// The level with this id, or the default one when there is none
export function level(id: string): Level {
	return levels[levelId(id)];
}

// Everyone on the level when it starts: the party, placed on its starting spots, then the NPCs.
// Coming from another level, given by its id and the id of the door it came through, the party stands on the spots
// for arriving through that door, or else from that level, if any.
// A level with fewer spots than party members cannot be started
export function levelCharacters(level: Level, party: PartyMember[], from?: string, through?: string): Character[] {
	const spots =
		(through !== undefined && level.arrivals?.[through]) ||
		(from !== undefined && level.arrivals?.[from]) ||
		level.partyStart;
	if (spots.length < party.length) {
		throw new Error(`The level has ${spots.length} starting spots for a party of ${party.length}`);
	}
	return [...party.map((member, index) => ({ ...member, position: spots[index] })), ...level.npcs];
}
