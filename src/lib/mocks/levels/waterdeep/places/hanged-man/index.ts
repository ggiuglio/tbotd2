import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Hanged Man, a gloomy tavern of the Dock Ward
export const level: Level = { name: 'The Hanged Man', map, npcs, partyStart };
