import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Xoblob Shop, a purple curiosity shop of the Dock Ward
export const area: Area = { name: 'The Xoblob Shop', map, npcs, partyStart };
