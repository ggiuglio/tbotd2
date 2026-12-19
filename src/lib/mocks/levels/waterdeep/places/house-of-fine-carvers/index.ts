import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The hall of the carvers' guild, in the Trades Ward
export const level: Level = { name: 'The House of the Fine Carvers', map, npcs, partyStart };
