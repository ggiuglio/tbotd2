import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A rowdy haulers' tavern of the Southern Ward
export const area: Area = { name: 'The Full Cup', map, npcs, partyStart };
