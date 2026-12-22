import type { Level, Place } from '$lib/level/types';

// A level as it is written here: with its places in full. scripts/build-mocks.mjs writes each place to a file
// of its own
export type SourceLevel = Omit<Level, 'places'> & { places: Place[] };
