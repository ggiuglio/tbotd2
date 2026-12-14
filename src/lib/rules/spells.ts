import { characterRadius } from '$lib/engine/characters';
import { coneTowards, inCone, PIXELS_PER_METER, type Cone } from '$lib/engine/geometry';
import { canSeeCharacter } from '$lib/engine/sight';
import type { Character, Dice, Point } from '$lib/engine/types';
import { log } from '$lib/log/logger';
import { angerVictim, checkVictimDead, dealDamage } from './attack';
import { edgeDistance } from './combat';
import { roll } from './dice';
import { findCharacter, spendActionTime, updateCharacter, type GameState } from './game';

// What a spell is cast at: one character up to the range in meters, edge to edge like a weapon's range,
// or everyone in a cone that starts at the caster and is as many meters long, aimed at a point
export type SpellArea = { shape: 'target'; range: number } | { shape: 'cone'; length: number };

// How a spell is shown over the map when cast
export type SpellAnimation = 'fire' | 'missile';

export type SpellInfo = {
	name: string;
	description: string;
	area: SpellArea;
	// Rolled once on everyone the spell hits, who get no saving throw: the dice plus the bonus
	damage: { dice: Dice; bonus: number };
	animation?: SpellAnimation;
};

export type Spell = 'magicMissile' | 'burningHands';

// The spells a character can know. Each is cast as a standard action, the same as an attack, and only once:
// a spell cast is used up. It always hits: there is no attack roll and no saving throw.
// Whoever is hit must be in sight of the caster
export const SPELLS: Record<Spell, SpellInfo> = {
	magicMissile: {
		name: 'Magic Missile',
		description: 'A dart of force strikes one target unerringly.',
		area: { shape: 'target', range: 40 },
		damage: { dice: { count: 1, sides: 4 }, bonus: 1 },
		animation: 'missile'
	},
	burningHands: {
		name: 'Burning Hands',
		description: 'A cone of flames shoots from the fingertips, burning everyone in it.',
		area: { shape: 'cone', length: 6 },
		damage: { dice: { count: 3, sides: 6 }, bonus: 0 },
		animation: 'fire'
	}
};

// How wide a cone opens, in degrees: a quarter of a circle
export const CONE_ANGLE = 90;

// Rounding slack in meters, so a target right on the edge of the range still counts
const RANGE_EPSILON = 0.02;

export function knownSpells(character: Character | undefined): Spell[] {
	return character?.spells ?? [];
}

// Whether the character has already cast the spell, which cannot be cast again
export function spellUsed(character: Character | undefined, spell: Spell): boolean {
	return character?.spellsUsed?.includes(spell) ?? false;
}

// The spells the character knows and has not cast yet
export function unusedSpells(character: Character | undefined): Spell[] {
	return knownSpells(character).filter((spell) => !spellUsed(character, spell));
}

// e.g. 1d4+1
export function spellDamageLabel(spell: Spell): string {
	const { dice, bonus } = SPELLS[spell].damage;
	const sign = bonus > 0 ? `+${bonus}` : bonus < 0 ? `${bonus}` : '';
	return `${dice.count}d${dice.sides}${sign}`;
}

// e.g. "1 target, range 40 m" or "cone 6 m"
export function spellAreaLabel(spell: Spell): string {
	const { area } = SPELLS[spell];
	return area.shape === 'cone' ? `cone ${area.length} m` : `1 target, range ${area.range} m`;
}

// The cone of a cone spell aimed at the point, on the map: it starts at the caster's center and reaches
// its length beyond the caster's edge. Undefined for other spells, or when aimed at the caster's own center
export function spellCone(caster: Character, spell: Spell, towards: Point): Cone | undefined {
	const { area } = SPELLS[spell];
	if (area.shape !== 'cone') return undefined;
	const length = characterRadius(caster) + area.length * PIXELS_PER_METER;
	return coneTowards(caster.position, towards, length, CONE_ANGLE);
}

// The living characters a cone catches, apart from the caster: friends too. Walls stop it
export function coneTargets(state: GameState, caster: Character, cone: Cone): Character[] {
	return state.characters.filter(
		(c) =>
			c.id !== caster.id &&
			!c.dead &&
			inCone(cone, c.position, characterRadius(c)) &&
			canSeeCharacter(state.map, caster, c)
	);
}

function inSpellRange(caster: Character, spell: Spell, target: Character): boolean {
	const { area } = SPELLS[spell];
	const reach = area.shape === 'cone' ? area.length : area.range;
	return edgeDistance(caster, target) <= reach + RANGE_EPSILON;
}

// Whether the caster still has the spell to cast and the target is one it can be cast at now: alive, in range (for a cone,
// when aimed straight at it) and in sight. Nothing is logged
export function canCastAt(state: GameState, caster: Character, spell: Spell, target: Character): boolean {
	return (
		unusedSpells(caster).includes(spell) &&
		target.id !== caster.id &&
		!target.dead &&
		inSpellRange(caster, spell, target) &&
		canSeeCharacter(state.map, caster, target)
	);
}

// A standard action. The spell is cast at the character found at the point, or for a cone towards the point,
// and deals its damage to everyone it hits: an NPC hit turns hostile, like one attacked
export function cast(
	state: GameState,
	caster: Character,
	spell: Spell,
	point: Point,
	target: Character | undefined
): GameState {
	if (!knownSpells(caster).includes(spell)) return state;
	if (spellUsed(caster, spell)) {
		log({ type: 'spellUsedUp', actor: caster, spell: SPELLS[spell].name });
		return state;
	}
	const cone = spellCone(caster, spell, point);
	if (SPELLS[spell].area.shape === 'cone') return cone ? castCone(state, caster, spell, cone) : state;
	return castAt(state, caster, spell, target);
}

function castAt(
	state: GameState,
	caster: Character,
	spell: Spell,
	target: Character | undefined
): GameState {
	const { name, animation } = SPELLS[spell];
	if (!target) {
		log({ type: 'noOneToCastAt', actor: caster, spell: name });
		return state;
	}
	if (target.dead) {
		log({ type: 'targetDead', actor: caster, target, action: 'cast' });
		return state;
	}
	if (!inSpellRange(caster, spell, target)) {
		log({ type: 'outOfSpellRange', actor: caster, target, spell: name });
		return state;
	}
	if (!canSeeCharacter(state.map, caster, target)) {
		log({ type: 'cannotSee', actor: caster, target });
		return state;
	}
	const spent = spendActionTime(state, caster, 'standard', 'cast a spell');
	if (!spent) return state;
	log({ type: 'spellCast', actor: caster, spell: name, target, animation });
	return harm(useUp(spent, caster, spell), caster, [target.id], rollDamage(spell));
}

function castCone(state: GameState, caster: Character, spell: Spell, cone: Cone): GameState {
	const { name, animation } = SPELLS[spell];
	const spent = spendActionTime(state, caster, 'standard', 'cast a spell');
	if (!spent) return state;
	const victims = coneTargets(spent, caster, cone);
	log({ type: 'spellCast', actor: caster, spell: name, cone, animation, caught: victims.length });
	return harm(useUp(spent, caster, spell), caster, victims.map((v) => v.id), rollDamage(spell));
}

// The spell is gone once cast, whoever it hit
function useUp(state: GameState, caster: Character, spell: Spell): GameState {
	const current = findCharacter(state, caster.id);
	return updateCharacter(state, { ...current, spellsUsed: [...(current.spellsUsed ?? []), spell] });
}

function rollDamage(spell: Spell): number {
	const { dice, bonus } = SPELLS[spell].damage;
	return Math.max(0, roll(dice.count, dice.sides) + bonus);
}

// The same damage to each victim in turn
function harm(state: GameState, caster: Character, victimIds: string[], damage: number): GameState {
	for (const id of victimIds) {
		state = angerVictim(state, id);
		state = dealDamage(state, caster, findCharacter(state, id), damage);
		state = checkVictimDead(state, id);
	}
	return state;
}
