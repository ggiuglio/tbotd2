import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A luxury inn of the Trades Ward
export const area: Area = { name: "The Unicorn's Horn", map, npcs, partyStart };
