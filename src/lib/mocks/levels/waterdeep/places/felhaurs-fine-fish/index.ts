import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// Felhaur's Fine Fish, a fishmonger of the Dock Ward
export const level: Level = { name: "Felhaur's Fine Fish", map, npcs, partyStart };
