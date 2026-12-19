import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The mausoleum of the Cassalanter family in the City of the Dead, its crypt a space of its own beyond the inner door
export const level: Level = { name: 'The Cassalanter Crypt', map, npcs, partyStart };
