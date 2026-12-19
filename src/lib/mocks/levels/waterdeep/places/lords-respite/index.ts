import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A tomb of the Lords of Waterdeep, in the City of the Dead
export const level: Level = { name: "Lord's Respite", map, npcs, partyStart };
