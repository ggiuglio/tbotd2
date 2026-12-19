import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// Shippers' Hall, the hall of the shippers' guild, in the Dock Ward
export const level: Level = { name: "Shippers' Hall", map, npcs, partyStart };
