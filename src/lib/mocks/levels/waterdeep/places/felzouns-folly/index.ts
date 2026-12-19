import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern of the Trades Ward
export const level: Level = { name: "Felzoun's Folly", map, npcs, partyStart };
