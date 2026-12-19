import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Xoblob Shop, a purple curiosity shop of the Dock Ward
export const level: Level = { name: 'The Xoblob Shop', map, npcs, partyStart };
