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

// A two-handed weapon is one item held in both hands, and the rules count on it being the very same one.
// Written as JSON and read back it comes out as two alike: this makes them one again
export function relinked(character: Character): Character {
	const { leftHand, rightHand } = character.inventory.equipped;
	if (!leftHand || !rightHand || leftHand === rightHand) return character;
	if (rightHand.type !== 'twoHandedWeapon' || leftHand.type !== 'twoHandedWeapon' || leftHand.id !== rightHand.id) {
		return character;
	}
	return {
		...character,
		inventory: { ...character.inventory, equipped: { ...character.inventory.equipped, leftHand: rightHand } }
	};
}
