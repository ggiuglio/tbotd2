import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A cellar tavern of the Trades Ward, where mercenaries meet
export const level: Level = { name: 'The Bowels of the Earth', map, npcs, partyStart };
