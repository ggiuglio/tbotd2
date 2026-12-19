import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Three Pearls, a nightclub of the Dock Ward
export const level: Level = { name: 'The Three Pearls', map, npcs, partyStart };
