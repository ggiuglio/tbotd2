import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Shipwrights' House, the hall of the shipwrights' guild, in the Dock Ward
export const area: Area = { name: "The Shipwrights' House", map, npcs, partyStart };
