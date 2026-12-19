import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The towering temple of all the faiths, in the Trades Ward
export const level: Level = { name: 'The Plinth', map, npcs, partyStart };
