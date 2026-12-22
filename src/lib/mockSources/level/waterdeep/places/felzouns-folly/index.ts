import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern of the Trades Ward
export const area: Area = { name: "Felzoun's Folly", map, npcs, partyStart };
