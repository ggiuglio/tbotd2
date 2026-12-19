import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A caravan outfitter's shop in the Southern Ward
export const level: Level = { name: "Bellister's Hand", map, npcs, partyStart };
