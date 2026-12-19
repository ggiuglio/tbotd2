import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// Muleskull Tavern, the tavern of the Dungsweepers' Guild, in the Dock Ward
export const level: Level = { name: 'Muleskull Tavern', map, npcs, partyStart };
