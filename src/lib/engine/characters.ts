import { PIXELS_PER_METER } from './geometry';
import type { Character, CharacterSize } from './types';

// Radius of the character's circle on the map, in meters
const SIZE_RADIUS: Record<CharacterSize, number> = {
	medium: 0.75,
	// Twice a medium creature, e.g. an ogre
	large: 1.5
};

export function sizeRadius(size: CharacterSize): number {
	return SIZE_RADIUS[size];
}

// In pixels, for the map
export function characterRadius(character: Character): number {
	return sizeRadius(character.size) * PIXELS_PER_METER;
}
