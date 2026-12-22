import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Skewered Serpent, a sailors' tavern of the Dock Ward
export const area: Area = { name: 'The Skewered Serpent', map, npcs, partyStart };
