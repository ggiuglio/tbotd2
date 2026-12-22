import type { Campaign } from '$lib/campaign/types';
import { freePlay } from './campaign/freePlay';
import { ub } from './campaign/ub';
import { darkholdLevels } from './campaign/ub/darkhold/levels';
import { waterdeep } from './level/waterdeep';
import type { SourceLevel } from './types';

// What the mocks are written from, see scripts/build-mocks.mjs: the campaigns, in the order they are listed, and
// every level a scene is played in. Nothing in the game reads these: it reads the JSON in $lib/mocks
export const campaigns: Campaign[] = [ub, freePlay];
export const levels: SourceLevel[] = [waterdeep, ...darkholdLevels];
