import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern of the Trades Ward
export const area: Area = { name: 'The Grey Serpent', map, npcs, partyStart };
