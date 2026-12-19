import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// The Shipwrights' House, the hall of the shipwrights' guild, in the Dock Ward
export const level: Level = { name: "The Shipwrights' House", map, npcs, partyStart };
