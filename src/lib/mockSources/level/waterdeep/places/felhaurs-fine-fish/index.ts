import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// Felhaur's Fine Fish, a fishmonger of the Dock Ward
export const area: Area = { name: "Felhaur's Fine Fish", map, npcs, partyStart };
