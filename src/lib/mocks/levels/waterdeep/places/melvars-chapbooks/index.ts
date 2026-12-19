import type { Level } from '$lib/mocks/levels';
import { npcs, partyStart } from './characters';
import { map } from './map';

export const level: Level = { name: "Melvar's Chapbooks and Folios", map, npcs, partyStart };
