import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A caravan outfitter's shop in the Southern Ward
export const area: Area = { name: "Bellister's Hand", map, npcs, partyStart };
