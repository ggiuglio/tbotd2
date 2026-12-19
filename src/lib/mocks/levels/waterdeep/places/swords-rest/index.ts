import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// An inn of the Southern Ward, for caravan guards and drovers
export const level: Level = { name: "The Sword's Rest", map, npcs, partyStart };
