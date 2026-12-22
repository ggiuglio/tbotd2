import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern and festhall of the Southern Ward, with its dancing statue of jade
export const area: Area = { name: 'The Jade Dancer', map, npcs, partyStart };
