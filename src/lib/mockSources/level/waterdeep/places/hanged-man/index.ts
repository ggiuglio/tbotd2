import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Hanged Man, a gloomy tavern of the Dock Ward
export const area: Area = { name: 'The Hanged Man', map, npcs, partyStart };
