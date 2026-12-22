import type { Campaign } from '$lib/campaigns/types';
import { characters } from './characters';
import { darkhold } from './darkhold';

export const ub: Campaign = {
	id: 'ub',
	name: 'UB',
	characters,
	chapters: [darkhold]
};
