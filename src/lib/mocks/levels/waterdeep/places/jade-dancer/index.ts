import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern and festhall of the Southern Ward, with its dancing statue of jade
export const level: Level = { name: 'The Jade Dancer', map, npcs, partyStart };
