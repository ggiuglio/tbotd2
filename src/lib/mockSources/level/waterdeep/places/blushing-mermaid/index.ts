import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Blushing Mermaid, a notorious inn and festhall of the Dock Ward
export const area: Area = { name: 'The Blushing Mermaid', map, npcs, partyStart };
