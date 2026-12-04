import type { Ability, Character } from '$lib/engine/types';
import { abilityModifier } from './characters';
import { d20 } from './dice';

// What a check rolls against: an armor class for attacks, a difficulty class for everything else
export type CheckTarget = 'AC' | 'DC';

export type CheckResult = {
	roll: number;
	modifier: number;
	total: number;
	// The number to reach, and what it is
	dc: number;
	against: CheckTarget;
	success: boolean;
};

// d20 + modifier, passed when the total reaches the target number
export function check(modifier: number, dc: number, against: CheckTarget): CheckResult {
	const rolled = d20();
	const total = rolled + modifier;
	return { roll: rolled, modifier, total, dc, against, success: total >= dc };
}

export function abilityCheck(character: Character, ability: Ability, dc: number): CheckResult {
	return check(abilityModifier(character.abilities[ability]), dc, 'DC');
}
