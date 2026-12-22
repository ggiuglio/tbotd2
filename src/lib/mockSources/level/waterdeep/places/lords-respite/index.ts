import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tomb of the Lords of Waterdeep, in the City of the Dead
export const area: Area = { name: "Lord's Respite", map, npcs, partyStart };
