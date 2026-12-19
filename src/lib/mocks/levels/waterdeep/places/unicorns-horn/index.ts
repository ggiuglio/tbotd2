import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

// A luxury inn of the Trades Ward
export const level: Level = { name: "The Unicorn's Horn", map, npcs, partyStart };
