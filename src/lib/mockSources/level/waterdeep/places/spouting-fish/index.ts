import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern of the Southern Ward, by the South Gate, named for the stone fish that spouts in its common room
export const area: Area = { name: 'The Spouting Fish', map, npcs, partyStart };
