import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The towering temple of all the faiths, in the Trades Ward
export const area: Area = { name: 'The Plinth', map, npcs, partyStart };
