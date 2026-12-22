import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The shop of Aurora's Realms on the High Road, in the Trades Ward
export const area: Area = { name: "Aurora's Realms Shop", map, npcs, partyStart };
