import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A rough tavern of the Field Ward, where off-duty guards drink
export const level: Level = { name: 'The Endshift Tavern', map, npcs, partyStart };
