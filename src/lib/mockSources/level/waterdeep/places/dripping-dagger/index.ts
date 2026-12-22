import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// An inn of the Trades Ward
export const area: Area = { name: 'The Inn of the Dripping Dagger', map, npcs, partyStart };
