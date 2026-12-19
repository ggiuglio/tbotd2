import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Bloody Fist, a rough tavern of the Dock Ward, with a fighting ring
export const level: Level = { name: 'The Bloody Fist', map, npcs, partyStart };
