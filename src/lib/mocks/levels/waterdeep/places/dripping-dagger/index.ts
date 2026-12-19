import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// An inn of the Trades Ward
export const level: Level = { name: 'The Inn of the Dripping Dagger', map, npcs, partyStart };
