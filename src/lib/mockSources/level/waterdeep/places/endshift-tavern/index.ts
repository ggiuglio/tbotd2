import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A rough tavern of the Field Ward, where off-duty guards drink
export const area: Area = { name: 'The Endshift Tavern', map, npcs, partyStart };
