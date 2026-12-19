import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The slaughterhouse of the Guild of Butchers, in the Field Ward
export const level: Level = { name: 'The Slaughterhouse', map, npcs, partyStart };
