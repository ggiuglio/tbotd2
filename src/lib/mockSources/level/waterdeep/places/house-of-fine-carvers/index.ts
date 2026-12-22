import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The hall of the carvers' guild, in the Trades Ward
export const area: Area = { name: 'The House of the Fine Carvers', map, npcs, partyStart };
