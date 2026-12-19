import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Blushing Mermaid, a notorious inn and festhall of the Dock Ward
export const level: Level = { name: 'The Blushing Mermaid', map, npcs, partyStart };
