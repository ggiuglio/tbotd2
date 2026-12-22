import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// An inn of the Southern Ward, for caravan guards and drovers
export const area: Area = { name: "The Sword's Rest", map, npcs, partyStart };
