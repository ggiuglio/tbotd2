import type { Character, Skill } from '$lib/engine/types';

export type FeatInfo = { name: string; description: string };

// The feats a character can take, with what each one grants. The description is only shown on the character
// sheet: what the rules apply is in FEAT_EFFECTS. The feats about skills name the game's own skills (SKILLS);
// some still name checks the game does not have, e.g. Jump or Ride
export const FEATS = {
	acrobatic: { name: 'Acrobatic', description: 'Grants a +2 bonus on Jump and Tumble checks.' },
	agile: { name: 'Agile', description: 'Grants a +2 bonus on Balance and Escape Artist checks.' },
	alertness: { name: 'Alertness', description: 'Grants a +2 bonus on Perception checks.' },
	animalAffinity: {
		name: 'Animal Affinity',
		description: 'Grants a +2 bonus on Handle Animal and Ride checks.'
	},
	armorProficiencyHeavy: {
		name: 'Armor Proficiency (Heavy)',
		description:
			'Removes the -4 nonproficiency penalty on attack rolls and checks while wearing heavy armor.'
	},
	armorProficiencyLight: {
		name: 'Armor Proficiency (Light)',
		description:
			'Removes the -4 nonproficiency penalty on attack rolls and checks while wearing light armor.'
	},
	armorProficiencyMedium: {
		name: 'Armor Proficiency (Medium)',
		description:
			'Removes the -4 nonproficiency penalty on attack rolls and checks while wearing medium armor.'
	},
	athletic: { name: 'Athletic', description: 'Grants a +2 bonus on Climb and Swim checks.' },
	augmentSummoning: {
		name: 'Augment Summoning',
		description: 'Summoned creatures gain a +4 enhancement bonus to Strength and Constitution.'
	},
	blindFight: {
		name: 'Blind-Fight',
		description:
			'Reroll melee miss chances for concealment once per miss, and keep your Dexterity bonus to AC against invisible melee attackers.'
	},
	brewPotion: {
		name: 'Brew Potion',
		description: 'Allows creating magic potions of spells up to 3rd level.'
	},
	cleave: {
		name: 'Cleave',
		description: 'Grants 1 extra melee attack at the same bonus after dropping a creature.'
	},
	combatCasting: {
		name: 'Combat Casting',
		description:
			'Grants a +4 bonus on Concentration checks to cast defensively or while grappled.'
	},
	combatExpertise: {
		name: 'Combat Expertise',
		description: 'Trade up to -5 attack bonus for up to a +5 dodge bonus to AC.'
	},
	combatReflexes: {
		name: 'Combat Reflexes',
		description:
			'Grants additional attacks of opportunity per round equal to your Dexterity modifier.'
	},
	craftMagicArmsAndArmor: {
		name: 'Craft Magic Arms and Armor',
		description: 'Allows creating magic weapons, armor, and shields.'
	},
	craftRod: { name: 'Craft Rod', description: 'Allows creating magic rods.' },
	craftStaff: { name: 'Craft Staff', description: 'Allows creating magic staffs.' },
	craftWand: {
		name: 'Craft Wand',
		description: 'Allows creating magic wands of spells up to 4th level.'
	},
	craftWondrousItem: {
		name: 'Craft Wondrous Item',
		description: 'Allows creating miscellaneous magic items.'
	},
	deceitful: {
		name: 'Deceitful',
		description: 'Grants a +2 bonus on Disguise and Forgery checks.'
	},
	deflectArrows: {
		name: 'Deflect Arrows',
		description: 'Deflect 1 ranged attack per round automatically when you have a free hand.'
	},
	deftHands: {
		name: 'Deft Hands',
		description: 'Grants a +2 bonus on Sleight of Hand checks.'
	},
	diehard: {
		name: 'Diehard',
		description:
			'Automatically stabilize at negative hit points and remain conscious (disabled) rather than unconscious.'
	},
	diligent: {
		name: 'Diligent',
		description: 'Grants a +2 bonus on Appraise and Decipher Script checks.'
	},
	dodge: {
		name: 'Dodge',
		description: 'Grants a +1 dodge bonus to AC against one designated opponent.'
	},
	empowerSpell: {
		name: 'Empower Spell',
		description:
			'Increases variable numeric spell effects by +50% using a spell slot +2 levels higher.'
	},
	endurance: {
		name: 'Endurance',
		description: 'Grants a +4 bonus on Endurance checks.'
	},
	enlargeSpell: {
		name: 'Enlarge Spell',
		description: "Doubles a spell's range (+100%) using a spell slot +1 level higher."
	},
	eschewMaterials: {
		name: 'Eschew Materials',
		description: 'Cast spells without material components costing 1 gp or less.'
	},
	exoticWeaponProficiency: {
		name: 'Exotic Weapon Proficiency',
		description:
			'Eliminates the -4 nonproficiency penalty on attack rolls with one chosen exotic weapon.'
	},
	extendSpell: {
		name: 'Extend Spell',
		description: "Doubles a spell's duration (+100%) using a spell slot +1 level higher."
	},
	extraTurning: {
		name: 'Extra Turning',
		description: 'Grants +4 additional uses of turn or rebuke undead per day.'
	},
	farShot: {
		name: 'Far Shot',
		description:
			'Increases range increments by +50% for projectile weapons and +100% for thrown weapons.'
	},
	forgeRing: { name: 'Forge Ring', description: 'Allows creating magic rings.' },
	greatCleave: {
		name: 'Great Cleave',
		description: 'Removes the 1-per-round limit on extra melee attacks from Cleave.'
	},
	greatFortitude: {
		name: 'Great Fortitude',
		description: 'Grants a +2 bonus on all Fortitude saving throws.'
	},
	greaterSpellFocus: {
		name: 'Greater Spell Focus',
		description:
			'Grants an additional +1 bonus to save DCs for one school of magic (+2 total with Spell Focus).'
	},
	greaterSpellPenetration: {
		name: 'Greater Spell Penetration',
		description:
			'Grants an additional +2 bonus on caster level checks to beat spell resistance (+4 total with Spell Penetration).'
	},
	greaterTwoWeaponFighting: {
		name: 'Greater Two-Weapon Fighting',
		description: 'Grants a 3rd off-hand attack at a -10 penalty.'
	},
	greaterWeaponFocus: {
		name: 'Greater Weapon Focus',
		description:
			'Grants an additional +1 bonus on attack rolls with one weapon (+2 total with Weapon Focus).'
	},
	greaterWeaponSpecialization: {
		name: 'Greater Weapon Specialization',
		description:
			'Grants an additional +2 bonus on damage rolls with one weapon (+4 total with Weapon Specialization).'
	},
	heightenSpell: {
		name: 'Heighten Spell',
		description:
			"Increases a spell's effective level and save DC up to 9th level, using a spell slot of that higher level."
	},
	improvedBullRush: {
		name: 'Improved Bull Rush',
		description:
			'Avoids provoking attacks of opportunity when bull rushing and grants a +4 bonus on the Strength check.'
	},
	improvedCounterspell: {
		name: 'Improved Counterspell',
		description:
			'Counter spells using any spell of the same school that is at least 1 level higher.'
	},
	improvedCritical: {
		name: 'Improved Critical',
		description: 'Doubles (2x) the critical threat range of one chosen weapon.'
	},
	improvedDisarm: {
		name: 'Improved Disarm',
		description:
			'Avoids provoking attacks of opportunity when disarming and grants a +4 bonus on the disarm roll.'
	},
	improvedFeint: {
		name: 'Improved Feint',
		description:
			'Allows feinting in combat as a move action instead of a standard action.'
	},
	improvedGrapple: {
		name: 'Improved Grapple',
		description:
			'Avoids provoking attacks of opportunity when starting a grapple and grants a +4 bonus on grapple checks.'
	},
	improvedInitiative: {
		name: 'Improved Initiative',
		description: 'Grants a +4 bonus on initiative checks.'
	},
	improvedOverrun: {
		name: 'Improved Overrun',
		description:
			'Prevents targets from avoiding your overrun and grants a +4 bonus on the Strength check.'
	},
	improvedPreciseShot: {
		name: 'Improved Precise Shot',
		description:
			'Ranged attacks ignore AC bonuses and miss chances from anything less than total cover or total concealment.'
	},
	improvedShieldBash: {
		name: 'Improved Shield Bash',
		description: 'Retain your shield bonus to AC when making a shield bash attack.'
	},
	improvedSunder: {
		name: 'Improved Sunder',
		description:
			'Avoids provoking attacks of opportunity when sundering and grants a +4 bonus on the attack roll.'
	},
	improvedTrip: {
		name: 'Improved Trip',
		description:
			'Avoids provoking attacks of opportunity when tripping, grants a +4 bonus on the Strength check, and grants an immediate melee follow-up attack.'
	},
	improvedTurning: {
		name: 'Improved Turning',
		description: 'Grants a +1 bonus to your effective cleric level for turning checks.'
	},
	improvedTwoWeaponFighting: {
		name: 'Improved Two-Weapon Fighting',
		description: 'Grants a 2nd off-hand attack at a -5 penalty.'
	},
	improvedUnarmedStrike: {
		name: 'Improved Unarmed Strike',
		description:
			'Unarmed attacks no longer provoke attacks of opportunity and can deal lethal damage.'
	},
	investigator: {
		name: 'Investigator',
		description: 'Grants a +2 bonus on Investigation checks.'
	},
	ironWill: { name: 'Iron Will', description: 'Grants a +2 bonus on all Will saving throws.' },
	leadership: {
		name: 'Leadership',
		description:
			'Attracts a loyal cohort and followers based on your Leadership score (character level + Cha modifier).'
	},
	lightningReflexes: {
		name: 'Lightning Reflexes',
		description: 'Grants a +2 bonus on all Reflex saving throws.'
	},
	magicalAptitude: {
		name: 'Magical Aptitude',
		description: 'Grants a +2 bonus on Arcana checks.'
	},
	manyshot: {
		name: 'Manyshot',
		description:
			'Fire 2 to 4 arrows simultaneously as a standard action with a -4 to -8 penalty depending on arrow count.'
	},
	martialWeaponProficiency: {
		name: 'Martial Weapon Proficiency',
		description:
			'Eliminates the -4 nonproficiency penalty on attack rolls with one chosen martial weapon.'
	},
	maximizeSpell: {
		name: 'Maximize Spell',
		description:
			'Maximizes all variable numeric spell effects using a spell slot +3 levels higher.'
	},
	mobility: {
		name: 'Mobility',
		description:
			'Grants a +4 dodge bonus to AC against attacks of opportunity provoked by moving out of threatened squares.'
	},
	mountedArchery: {
		name: 'Mounted Archery',
		description:
			'Reduces ranged attack penalties while mounted by 50% (-2 instead of -4 when moving, -4 instead of -8 when running).'
	},
	mountedCombat: {
		name: 'Mounted Combat',
		description:
			"Once per round, negate a hit on your mount if your Ride check beats the opponent's attack roll."
	},
	naturalSpell: {
		name: 'Natural Spell',
		description:
			'Allows casting spells (with verbal and somatic components) while in Wild Shape.'
	},
	negotiator: {
		name: 'Negotiator',
		description: 'Grants a +2 bonus on Diplomacy and Insight checks.'
	},
	nimbleFingers: {
		name: 'Nimble Fingers',
		description: 'Grants a +2 bonus on checks to pick a lock.'
	},
	persuasive: {
		name: 'Persuasive',
		description: 'Grants a +2 bonus on Intimidation checks.'
	},
	pointBlankShot: {
		name: 'Point Blank Shot',
		description:
			'Grants a +1 bonus on attack and damage rolls with ranged weapons within 30 feet.'
	},
	powerAttack: {
		name: 'Power Attack',
		description:
			'Trade up to your base attack bonus for melee damage (+1 damage per -1 attack one-handed; +2 damage per -1 attack two-handed).'
	},
	preciseShot: {
		name: 'Precise Shot',
		description:
			'Eliminates the -4 penalty for firing or throwing ranged weapons into melee.'
	},
	quickDraw: {
		name: 'Quick Draw',
		description: 'Draw a weapon as a free action instead of a move action.'
	},
	quickenSpell: {
		name: 'Quicken Spell',
		description: 'Cast a spell as a free/swift action using a spell slot +4 levels higher.'
	},
	rapidReload: {
		name: 'Rapid Reload',
		description:
			'Reduces crossbow reload time to a free action (hand/light crossbow) or move action (heavy crossbow).'
	},
	rapidShot: {
		name: 'Rapid Shot',
		description:
			'Gain 1 extra ranged attack per round at your highest bonus, taking a -2 penalty on all attacks that round.'
	},
	rideByAttack: {
		name: 'Ride-By Attack',
		description:
			'Move both before and after a mounted charge without provoking an attack of opportunity from the target.'
	},
	run: {
		name: 'Run',
		description:
			'Run at 5x speed (instead of 4x), keep your Dexterity bonus to AC while running, and gain a +4 bonus on running Jump checks.'
	},
	scribeScroll: {
		name: 'Scribe Scroll',
		description: 'Allows creating magic scrolls of any spell you know.'
	},
	selfSufficient: {
		name: 'Self-Sufficient',
		description: 'Grants a +2 bonus on Heal and Survival checks.'
	},
	shieldProficiency: {
		name: 'Shield Proficiency',
		description:
			'Eliminates the -4 nonproficiency penalty on attack rolls and checks when using bucklers, light shields, or heavy shields.'
	},
	shotOnTheRun: {
		name: 'Shot on the Run',
		description: 'Move both before and after making a single ranged attack.'
	},
	silentSpell: {
		name: 'Silent Spell',
		description:
			'Cast a spell without verbal components using a spell slot +1 level higher.'
	},
	simpleWeaponProficiency: {
		name: 'Simple Weapon Proficiency',
		description:
			'Eliminates the -4 nonproficiency penalty on attack rolls with all simple weapons.'
	},
	skillFocus: {
		name: 'Skill Focus',
		description: 'Grants a +3 bonus on all checks with one chosen skill.'
	},
	snatchArrows: {
		name: 'Snatch Arrows',
		description:
			'Catch incoming ranged weapons when using Deflect Arrows instead of knocking them away.'
	},
	spellFocus: {
		name: 'Spell Focus',
		description:
			'Grants a +1 bonus to save DCs for all spells from one chosen school of magic.'
	},
	spellMastery: {
		name: 'Spell Mastery',
		description:
			'Wizards can prepare a number of chosen spells equal to their Intelligence modifier without a spellbook.'
	},
	spellPenetration: {
		name: 'Spell Penetration',
		description: 'Grants a +2 bonus on caster level checks to overcome spell resistance.'
	},
	spiritedCharge: {
		name: 'Spirited Charge',
		description:
			'Deals double damage (2x)—or triple damage (3x) with a lance—on a mounted charge.'
	},
	springAttack: {
		name: 'Spring Attack',
		description:
			'Move both before and after a melee attack without provoking an attack of opportunity from the target.'
	},
	stealthy: {
		name: 'Stealthy',
		description: 'Grants a +2 bonus on Stealth checks.'
	},
	stillSpell: {
		name: 'Still Spell',
		description:
			'Cast a spell without somatic components using a spell slot +1 level higher.'
	},
	stunningFist: {
		name: 'Stunning Fist',
		description:
			'Force a target struck unarmed to make a Fortitude save (DC 10 + 1/2 level + Wis mod) or be stunned for 1 round.'
	},
	toughness: {
		name: 'Toughness',
		description: 'Grants +3 hit points (can be taken multiple times).'
	},
	towerShieldProficiency: {
		name: 'Tower Shield Proficiency',
		description:
			'Eliminates the -4 nonproficiency penalty on attack rolls and checks when using a tower shield.'
	},
	track: {
		name: 'Track',
		description:
			'Allows using the Survival skill to follow tracks across difficult surfaces or higher DCs.'
	},
	trample: {
		name: 'Trample',
		description:
			"Prevents targets from avoiding your mount's overrun and grants your mount 1 hoof attack at +4 against prone targets."
	},
	twoWeaponDefense: {
		name: 'Two-Weapon Defense',
		description:
			'Grants a +1 shield bonus to AC (+2 when fighting defensively) while wielding two weapons.'
	},
	twoWeaponFighting: {
		name: 'Two-Weapon Fighting',
		description:
			'Reduces two-weapon attack penalties by +2 for your primary hand and +6 for your off-hand (resulting in -2/-2 with a light off-hand weapon).'
	},
	weaponFinesse: {
		name: 'Weapon Finesse',
		description:
			'Use your Dexterity modifier instead of Strength on attack rolls with light weapons (plus rapier, whip, and spiked chain).'
	},
	weaponFocus: {
		name: 'Weapon Focus',
		description: 'Grants a +1 bonus on attack rolls with one chosen weapon.'
	},
	weaponSpecialization: {
		name: 'Weapon Specialization',
		description: 'Grants a +2 bonus on damage rolls with one chosen weapon.'
	},
	whirlwindAttack: {
		name: 'Whirlwind Attack',
		description:
			'Make 1 melee attack at your highest base attack bonus against every opponent within reach as a full-attack action.'
	},
	widenSpell: {
		name: 'Widen Spell',
		description:
			'Doubles (+100%) the area of burst, emanation, line, or spread spells using a spell slot +3 levels higher.'
	}
} satisfies Record<string, FeatInfo>;

export type Feat = keyof typeof FEATS;

// What a feat changes in the rules
export type FeatEffects = {
	// Added to the maximum hit points
	hitPoints?: number;
	// Added to the checks of each skill
	skills?: Partial<Record<Skill, number>>;
	// Added to the check to pick a lock
	lockpick?: number;
};

// The feats the rules apply, as their descriptions say. A feat left out is listed but changes nothing yet
export const FEAT_EFFECTS: Partial<Record<Feat, FeatEffects>> = {
	alertness: { skills: { perception: 2 } },
	deftHands: { skills: { sleightOfHand: 2 } },
	endurance: { skills: { endurance: 4 } },
	investigator: { skills: { investigation: 2 } },
	magicalAptitude: { skills: { arcana: 2 } },
	negotiator: { skills: { diplomacy: 2, insight: 2 } },
	nimbleFingers: { lockpick: 2 },
	persuasive: { skills: { intimidation: 2 } },
	stealthy: { skills: { stealth: 2 } },
	toughness: { hitPoints: 3 }
};

// What the feats add together to the maximum hit points
export function featHitPoints(feats: Feat[] = []): number {
	return feats.reduce((sum, feat) => sum + (FEAT_EFFECTS[feat]?.hitPoints ?? 0), 0);
}

// What the character's feats add together to the checks of the skill
export function featSkillBonus(character: Character, skill: Skill): number {
	return (character.feats ?? []).reduce(
		(sum, feat) => sum + (FEAT_EFFECTS[feat]?.skills?.[skill] ?? 0),
		0
	);
}

// What the character's feats add together to the check to pick a lock
export function featLockpickBonus(character: Character): number {
	return (character.feats ?? []).reduce((sum, feat) => sum + (FEAT_EFFECTS[feat]?.lockpick ?? 0), 0);
}
