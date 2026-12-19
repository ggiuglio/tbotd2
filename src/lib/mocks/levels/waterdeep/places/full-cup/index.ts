import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A rowdy haulers' tavern of the Southern Ward
export const level: Level = { name: 'The Full Cup', map, npcs, partyStart };
