import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// Muleskull Tavern, the tavern of the Dungsweepers' Guild, in the Dock Ward
export const area: Area = { name: 'Muleskull Tavern', map, npcs, partyStart };
