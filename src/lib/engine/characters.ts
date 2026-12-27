import { PIXELS_PER_METER, type Cone } from './geometry';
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

// How far an NPC sees in front of itself unless it says otherwise (viewMeters), in meters from its edge,
// and how wide its view opens (viewAngle), in degrees
export const VIEW_METERS = 10;
export const VIEW_ANGLE = 90;

// A living hostile NPC that has not noticed the party
export function isUnaware(character: Character): boolean {
	return character.type === 'PNG' && character.mood === 'hostile' && character.unaware === true && !character.dead;
}

// Alive and asleep: see rules/sleep.ts
export function isAsleep(character: Character): boolean {
	return character.asleep === true && !character.dead;
}

// The cone of the character's view: from its center, the way it faces
export function viewCone(character: Character): Cone {
	return {
		apex: character.position,
		direction: ((character.facing ?? 0) * Math.PI) / 180,
		length: characterRadius(character) + (character.viewMeters ?? VIEW_METERS) * PIXELS_PER_METER,
		angle: character.viewAngle ?? VIEW_ANGLE
	};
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

// Everyone is in a team. The party is one; the NPCs are all in one too unless they say otherwise (Character.team)
export const PARTY_TEAM = 'party';
export const NPC_TEAM = 'npcs';

export function teamOf(character: Character): string {
	return character.type === 'PG' ? PARTY_TEAM : (character.team ?? NPC_TEAM);
}
