import type { Ability, Character, Skill } from '$lib/engine/types';
import { abilityModifier } from './characters';
import { check, type CheckResult } from './checks';
import { featSkillBonus } from './feats';

// Every character has this many points to put in its skills at first level
export const FIRST_LEVEL_SKILL_POINTS = 6;

// Each skill, in the order shown, with the ability it is checked with
export const SKILLS: { key: Skill; name: string; ability: Ability }[] = [
	{ key: 'diplomacy', name: 'Diplomacy', ability: 'cha' },
	{ key: 'intimidation', name: 'Intimidation', ability: 'cha' },
	{ key: 'investigation', name: 'Investigation', ability: 'int' },
	{ key: 'arcana', name: 'Arcana', ability: 'int' },
	{ key: 'perception', name: 'Perception', ability: 'wis' },
	{ key: 'insight', name: 'Insight', ability: 'wis' },
	{ key: 'sleightOfHand', name: 'Sleight of Hand', ability: 'dex' },
	{ key: 'stealth', name: 'Stealth', ability: 'dex' },
	{ key: 'endurance', name: 'Endurance', ability: 'con' },
	{ key: 'concentration', name: 'Concentration', ability: 'con' }
];

export function skillPoints(character: Character, skill: Skill): number {
	return character.skills?.[skill] ?? 0;
}

// The points the character has put in all its skills
export function spentSkillPoints(character: Character): number {
	return SKILLS.reduce((sum, { key }) => sum + skillPoints(character, key), 0);
}

// The skill's ability modifier + the points put in the skill + what the feats add to it
export function skillBonus(character: Character, skill: Skill): number {
	const ability = SKILLS.find(({ key }) => key === skill)!.ability;
	return (
		abilityModifier(character.abilities[ability]) +
		skillPoints(character, skill) +
		featSkillBonus(character, skill)
	);
}

// d20 + skill bonus against the DC
export function skillCheck(character: Character, skill: Skill, dc: number): CheckResult {
	return check(skillBonus(character, skill), dc, 'DC');
}
