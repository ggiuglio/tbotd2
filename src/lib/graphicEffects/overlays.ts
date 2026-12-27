import { attackBands, heldAttacks, menaceReach } from '$lib/rules/combat';
import { areEnemies, areFriends } from '$lib/rules/teams';
import { characterRadius, isAsleep, isUnaware } from '$lib/engine/characters';
import { band, PIXELS_PER_METER } from '$lib/engine/geometry';
import type { Area, AttackArea } from '$lib/engine/render';
import type { Character, Point } from '$lib/engine/types';

// The areas drawn over the map to show what a character can do, in pixels

// How far the mover can still walk; nothing when it has no movement left
export function moveRangeArea(mover: Character, metersLeft: number): Area | undefined {
	if (metersLeft <= 0) return undefined;
	return { center: mover.position, radius: metersLeft * PIXELS_PER_METER };
}

// The areas threatened by the mover's living enemies: neutral characters threaten no one, nor do those still unaware
export function menaceAreas(characters: Character[], mover: Character): Area[] {
	return characters.flatMap((c) => {
		if (c.id === mover.id || c.dead || isUnaware(c) || isAsleep(c) || !areEnemies(c, mover)) return [];
		const reach = menaceReach(c);
		if (reach === null) return [];
		return [{ center: c.position, radius: characterRadius(c) + reach * PIXELS_PER_METER }];
	});
}

// How far the attacker's melee weapons hit (or its bare hands), and the range bands of its ranged weapons,
// with the attack penalty in each
export function attackAreas(attacker: Character): AttackArea[] {
	return attackBands(attacker).map(({ meters, penalty }) => ({
		center: attacker.position,
		radius: characterRadius(attacker) + meters * PIXELS_PER_METER,
		penalty
	}));
}

// The line of sight from an attacker holding a ranged weapon to a living enemy: the corners of the strip
// between their circles. Nothing for friends, the dead, or an attacker without a ranged weapon
export function sightBand(attacker: Character, target: Character): Point[] | undefined {
	if (target.dead || areFriends(target, attacker)) return undefined;
	if (!heldAttacks(attacker).some((a) => a.weapon.ranged)) return undefined;
	return band(attacker.position, characterRadius(attacker), target.position, characterRadius(target));
}
