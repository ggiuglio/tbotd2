import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Skewered Serpent, a sailors' tavern of the Dock Ward
export const level: Level = { name: 'The Skewered Serpent', map, npcs, partyStart };
