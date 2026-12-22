import type { Area } from '$lib/level/types';
import { npcs, partyStart } from './characters';
import { map } from './map';

export const area: Area = {
	name: 'Trollskull Tavern',
	map,
	npcs,
	partyStart
};
