import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The shop of Aurora's Realms on the High Road, in the Trades Ward
export const level: Level = { name: "Aurora's Realms Shop", map, npcs, partyStart };
