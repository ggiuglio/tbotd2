import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The slaughterhouse of the Guild of Butchers, in the Field Ward
export const area: Area = { name: 'The Slaughterhouse', map, npcs, partyStart };
