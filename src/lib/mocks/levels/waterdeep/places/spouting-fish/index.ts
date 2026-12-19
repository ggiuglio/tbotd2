import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tavern of the Southern Ward, by the South Gate, named for the stone fish that spouts in its common room
export const level: Level = { name: 'The Spouting Fish', map, npcs, partyStart };
