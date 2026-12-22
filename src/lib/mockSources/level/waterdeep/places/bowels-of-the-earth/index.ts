import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A cellar tavern of the Trades Ward, where mercenaries meet
export const area: Area = { name: 'The Bowels of the Earth', map, npcs, partyStart };
