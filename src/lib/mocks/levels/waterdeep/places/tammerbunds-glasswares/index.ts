import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

export const level: Level = { name: "Tammerbund's Glasswares", map, npcs, partyStart };
