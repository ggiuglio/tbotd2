import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// Shippers' Hall, the hall of the shippers' guild, in the Dock Ward
export const area: Area = { name: "Shippers' Hall", map, npcs, partyStart };
