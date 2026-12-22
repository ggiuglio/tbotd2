import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Bloody Fist, a rough tavern of the Dock Ward, with a fighting ring
export const area: Area = { name: 'The Bloody Fist', map, npcs, partyStart };
