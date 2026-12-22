import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Three Pearls, a nightclub of the Dock Ward
export const area: Area = { name: 'The Three Pearls', map, npcs, partyStart };
