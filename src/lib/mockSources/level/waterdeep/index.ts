import { PLACES, levelOf, place } from '$lib/level/places';
import type { Area, Place } from '$lib/level/types';
import type { SourceLevel } from '$lib/mockSources/types';
import { npcs as cryptNpcs, partyStart as cryptPartyStart } from '../crypt/characters';
import { map as cryptMap } from '../crypt/map';
import { npcs as experimentNpcs, partyStart as experimentPartyStart } from '../experiment/characters';
import { map as experimentMap } from '../experiment/map';
import { arrivals as streetArrivals, npcs as streetNpcs, partyStart as streetPartyStart } from '../street/characters';
import { map as streetMap } from '../street/map';
import { npcs as southernWardNpcs } from './street/southern-ward';
import { tileMap, type Tile } from './tiles';

export const WATERDEEP_ID = 'waterdeep';

// The party starts at the door of this place, with folk about on the street
const START_PLACE = 'drunken-calf';

// The places of Waterdeep as they are played, each in the folder named after the place's id
const placeFiles = import.meta.glob<Area>('./places/*/index.ts', { eager: true, import: 'area' });

// The tiles of the city, as scripts/waterdeep/trace.py writes them: do not edit them by hand
const tiles = import.meta.glob<Tile>('./tiles/*.json', { eager: true, import: 'default' });

// Only the places that can be played have a door in the city: their own, or another one named by the place
const open = PLACES.filter((p) => p.level || Object.keys(placeFiles).some((path) => path.split('/').at(-2) === p.id));

const about = (id: string) => PLACES.find((p) => levelOf(p) === id)?.about ?? '';
const start = place(START_PLACE);

// Waterdeep. The maps of its main location are the tiles of the city, from waterdeep-a1 to waterdeep-d16, each
// leading on to its neighbours and to the places on it (taverns, temples, ...)
export const waterdeep: SourceLevel = {
	id: WATERDEEP_ID,
	name: 'Waterdeep',
	start: start.tile,
	// At the door of the inn
	partyStart: start.arrivals,
	main: {
		maps: Object.values(tiles).map((tile) =>
			tileMap(
				tile,
				open.filter((p) => p.tile === tile.id)
			)
		),
		npcs: southernWardNpcs.map((npc) => ({ ...npc, tile: start.tile }))
	},
	places: [
		...Object.entries(placeFiles).map(([path, area]): Place => {
			const id = path.split('/').at(-2)!;
			return { id, description: about(id), ...area };
		}),
		// The Drunken Calf, its crypt and the goblin lair: the adventure
		{
			id: 'crypt',
			name: 'The Drunken Calf and its crypt',
			description: about('crypt'),
			map: cryptMap,
			npcs: cryptNpcs,
			partyStart: cryptPartyStart
		},
		// Not in the city, only reached by their address: a street outside the walls and the old manor on it,
		// a testing ground
		{
			id: 'street',
			name: 'The street',
			description: 'A street outside the walls, in front of the old manor.',
			map: streetMap,
			npcs: streetNpcs,
			partyStart: streetPartyStart,
			arrivals: streetArrivals
		},
		{
			id: 'experiment',
			name: 'The old manor',
			description: 'An old manor, a testing ground.',
			map: experimentMap,
			npcs: experimentNpcs,
			partyStart: experimentPartyStart
		}
	]
};
