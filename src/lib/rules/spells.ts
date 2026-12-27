import { characterRadius, isAsleep } from '$lib/engine/characters';
import {
	coneTowards,
	distance,
	inCone,
	inSquare,
	PIXELS_PER_METER,
	squareTowards,
	type AreaShape,
	type Cone,
	type Square
} from '$lib/engine/geometry';
import { fits, isPathClear, moveCharacter } from '$lib/engine/movement';
import { canSeeCharacter, wallBetween } from '$lib/engine/sight';
import type { Ability, Character, Dice, Point } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { angerVictim, checkVictimDead, dealDamage } from './attack';
import { abilityModifier } from './characters';
import { abilityCheck } from './checks';
import { edgeDistance } from './combat';
import { roll } from './dice';
import { findCharacter, spendActionTime, updateCharacter, type GameState } from './game';

// What a spell is cast at: one character up to the range in meters, edge to edge like a weapon's range,
// everyone in a cone that starts at the caster and is as many meters long, aimed at a point,
// everyone in a circle of the radius in meters around a point up to the range from the caster's edge,
// or everyone in a cube as many meters on a side, starting at the caster's edge and aimed at a point
// (a square on the map, the caster at the middle of its near side)
export type SpellArea =
	| { shape: 'target'; range: number }
	| { shape: 'cone'; length: number }
	| { shape: 'cube'; side: number }
	| { shape: 'burst'; range: number; radius: number };

// A saving throw against the spell: whoever is hit rolls d20 + the ability's modifier against the caster's
// spell DC (see spellDC()), and on a success takes half the damage (rounded down) or none
export type SpellSave = { ability: Ability; onSuccess: 'half' | 'none' };

// What a spell's power looks like: played over all of the spell's area, the cone or around the target
export type SpellElement = 'fire' | 'lightning' | 'ice' | 'wind' | 'acid' | 'sleep';

// How a spell is shown over the map when cast: a dart flying to its target, or an element filling its area
export type SpellAnimation = 'missile' | SpellElement;

export type SpellInfo = {
	name: string;
	description: string;
	// For now only a label, and part of the spell DC
	level?: number;
	area: SpellArea;
	// Rolled once on everyone the spell hits: all the dice plus the bonus, e.g. 1d10 + 2d6. No dice and no bonus
	// for a spell that does not hurt
	damage: { dice: Dice[]; bonus: number };
	// Everyone hit falls asleep (see rules/sleep.ts), unless they pass the saving throw
	sleep?: boolean;
	// None: everyone hit takes the full damage
	save?: SpellSave;
	// Meters everyone hit is pushed straight away from the caster, unless they pass the saving throw.
	// They stop early against a wall, an object or another character
	push?: number;
	animation?: SpellAnimation;
};

export type Spell = 'magicMissile' | 'burningHands' | 'acidSplash' | 'iceKnife' | 'thunderwave' | 'sleep';

// The spells a character can know. Each is cast as a standard action, the same as an attack, and only once:
// a spell cast is used up. It always hits: there is no attack roll, only a saving throw for spells that allow one.
// Whoever is hit must be in sight of the caster, or for a burst of where it lands
export const SPELLS: Record<Spell, SpellInfo> = {
	magicMissile: {
		name: 'Magic Missile',
		description: 'A dart of force strikes one target unerringly.',
		level: 1,
		area: { shape: 'target', range: 40 },
		damage: { dice: [{ count: 1, sides: 4 }], bonus: 1 },
		animation: 'missile'
	},
	burningHands: {
		name: 'Burning Hands',
		description: 'A cone of flames shoots from the fingertips, burning everyone in it.',
		level: 1,
		area: { shape: 'cone', length: 6 },
		damage: { dice: [{ count: 3, sides: 6 }], bonus: 0 },
		save: { ability: 'dex', onSuccess: 'half' },
		animation: 'fire'
	},
	acidSplash: {
		name: 'Acid Splash',
		description: 'A globe of acid bursts where it lands, splashing everyone around.',
		level: 1,
		area: { shape: 'burst', range: 20, radius: 2 },
		damage: { dice: [{ count: 2, sides: 6 }], bonus: 0 },
		save: { ability: 'dex', onSuccess: 'half' },
		animation: 'acid'
	},
	iceKnife: {
		name: 'Ice Knife',
		description: 'A shard of ice flies at one target and shatters on it.',
		level: 1,
		area: { shape: 'target', range: 20 },
		damage: {
			dice: [
				{ count: 1, sides: 10 },
				{ count: 2, sides: 6 }
			],
			bonus: 0
		},
		save: { ability: 'dex', onSuccess: 'half' },
		animation: 'ice'
	},
	thunderwave: {
		name: 'Thunderwave',
		description: 'A wave of thunderous force sweeps out from the caster, throwing back everyone in it.',
		level: 1,
		area: { shape: 'cube', side: 5 },
		damage: { dice: [{ count: 2, sides: 8 }], bonus: 0 },
		save: { ability: 'con', onSuccess: 'half' },
		push: 4,
		animation: 'wind'
	},
	sleep: {
		name: 'Sleep',
		description: 'Everyone around where it lands falls into a deep sleep, until hurt or shaken awake.',
		level: 1,
		area: { shape: 'burst', range: 40, radius: 4 },
		damage: { dice: [], bonus: 0 },
		save: { ability: 'wis', onSuccess: 'none' },
		sleep: true,
		animation: 'sleep'
	}
};

const ABILITY_NAMES: Record<Ability, string> = {
	str: 'Strength',
	dex: 'Dexterity',
	con: 'Constitution',
	int: 'Intelligence',
	wis: 'Wisdom',
	cha: 'Charisma'
};

// What a saving throw against the caster's spells must reach: 10 + the spell's level + the caster's Int modifier
export function spellDC(caster: Character, spell: Spell): number {
	return 10 + (SPELLS[spell].level ?? 0) + abilityModifier(caster.abilities.int);
}

// How wide a cone opens, in degrees: a quarter of a circle
export const CONE_ANGLE = 90;

// Rounding slack in meters, so a target right on the edge of the range still counts
const RANGE_EPSILON = 0.02;

export function knownSpells(character: Character | undefined): Spell[] {
	return character?.spells ?? [];
}

// How many spells a party member takes along in a level, out of those in its spellbook
export const PREPARED_SPELLS = 2;

// A party member who knows more spells than can be prepared and has not chosen yet: it must, before the level is
// played. NPCs have all their spells
export function mustPrepare(character: Character): boolean {
	return (
		character.type === 'PG' && !character.dead && !character.prepared && knownSpells(character).length > PREPARED_SPELLS
	);
}

// The spells the character can cast in this level: those it prepared, or all it knows when there was no choosing
export function preparedSpells(character: Character | undefined): Spell[] {
	return knownSpells(character).filter((spell) => !character?.prepared || character.prepared.includes(spell));
}

// The party member takes these spells along, of those it knows: no more than can be prepared
export function prepare(character: Character, spells: Spell[]): Character {
	const prepared = knownSpells(character).filter((spell) => spells.includes(spell)).slice(0, PREPARED_SPELLS);
	return { ...character, prepared };
}

// Whether the character has already cast the spell, which cannot be cast again
export function spellUsed(character: Character | undefined, spell: Spell): boolean {
	return character?.spellsUsed?.includes(spell) ?? false;
}

// The spells the character has prepared and has not cast yet
export function unusedSpells(character: Character | undefined): Spell[] {
	return preparedSpells(character).filter((spell) => !spellUsed(character, spell));
}

// What the spell does to those it hits, e.g. "1d4+1 damage", "sleep"
export function spellEffectLabel(spell: Spell): string {
	const { damage, sleep } = SPELLS[spell];
	const hurts = damage.dice.length > 0 || damage.bonus !== 0;
	return [hurts ? `${spellDamageLabel(spell)} damage` : '', sleep ? 'sleep' : ''].filter(Boolean).join(', ');
}

// e.g. 1d4+1 or 1d10+2d6
export function spellDamageLabel(spell: Spell): string {
	const { dice, bonus } = SPELLS[spell].damage;
	const sign = bonus > 0 ? `+${bonus}` : bonus < 0 ? `${bonus}` : '';
	return dice.map((d) => `${d.count}d${d.sides}`).join('+') + sign;
}

// e.g. "1 target, range 40 m", "cone 6 m" or "2 m radius, range 20 m"
export function spellAreaLabel(spell: Spell): string {
	const { area } = SPELLS[spell];
	if (area.shape === 'cone') return `cone ${area.length} m`;
	if (area.shape === 'cube') return `cube ${area.side} m`;
	if (area.shape === 'burst') return `${area.radius} m radius, range ${area.range} m`;
	return `1 target, range ${area.range} m`;
}

// e.g. "Dexterity save for half" or "no saving throw"
export function spellSaveLabel(spell: Spell): string {
	const { save } = SPELLS[spell];
	if (!save) return 'no saving throw';
	return `${ABILITY_NAMES[save.ability]} save ${save.onSuccess === 'half' ? 'for half' : 'negates'}`;
}

// e.g. "level 1", empty for a spell without a level
export function spellLevelLabel(spell: Spell): string {
	const { level } = SPELLS[spell];
	return level === undefined ? '' : `level ${level}`;
}

// The cone of a cone spell aimed at the point, on the map: it starts at the caster's center and reaches
// its length beyond the caster's edge. Undefined for other spells, or when aimed at the caster's own center
export function spellCone(caster: Character, spell: Spell, towards: Point): Cone | undefined {
	const { area } = SPELLS[spell];
	if (area.shape !== 'cone') return undefined;
	const length = characterRadius(caster) + area.length * PIXELS_PER_METER;
	return coneTowards(caster.position, towards, length, CONE_ANGLE);
}

// The circle of a burst spell landing at the point, on the map, as a cone opening all the way round (360 degrees).
// Undefined for other spells
export function spellBurst(spell: Spell, at: Point): Cone | undefined {
	const { area } = SPELLS[spell];
	if (area.shape !== 'burst') return undefined;
	return { apex: at, direction: -Math.PI / 2, length: area.radius * PIXELS_PER_METER, angle: 360 };
}

// The cube of a cube spell aimed at the point, as a square on the map: from the caster's edge towards the point.
// Undefined for other spells, or when aimed at the caster's own center
export function spellCube(caster: Character, spell: Spell, towards: Point): Square | undefined {
	const { area } = SPELLS[spell];
	if (area.shape !== 'cube') return undefined;
	const { x, y } = caster.position;
	if (towards.x === x && towards.y === y) return undefined;
	const way = Math.atan2(towards.y - y, towards.x - x);
	const r = characterRadius(caster);
	const apex = { x: x + Math.cos(way) * r, y: y + Math.sin(way) * r };
	return squareTowards(apex, { x: apex.x + Math.cos(way), y: apex.y + Math.sin(way) }, area.side * PIXELS_PER_METER);
}

// What a spell aimed at the point would fill, to show it: the cone of a cone spell, the square of a cube,
// the circle of a burst
export function spellArea(caster: Character, spell: Spell, towards: Point): AreaShape | undefined {
	return spellCone(caster, spell, towards) ?? spellCube(caster, spell, towards) ?? spellBurst(spell, towards);
}

// The living characters a cube catches, apart from the caster: friends too. Walls between the caster and them stop it
export function cubeTargets(state: GameState, caster: Character, square: Square): Character[] {
	return state.characters.filter(
		(c) =>
			c.id !== caster.id &&
			!c.dead &&
			inSquare(square, c.position, characterRadius(c)) &&
			canSeeCharacter(state.map, caster, c)
	);
}

// Whether a burst can land at the point: up to its range from the caster's edge, and in sight of the caster
export function canBurstAt(state: GameState, caster: Character, spell: Spell, at: Point): boolean {
	const { area } = SPELLS[spell];
	if (area.shape !== 'burst') return false;
	const far = (distance(caster.position, at) - characterRadius(caster)) / PIXELS_PER_METER;
	return far <= area.range + RANGE_EPSILON && !wallBetween(state.map, caster.position, at);
}

// The living characters a burst catches: everyone the circle touches, the caster and friends too.
// Walls between where it lands and them stop it
export function burstTargets(state: GameState, burst: Cone): Character[] {
	return state.characters.filter(
		(c) =>
			!c.dead &&
			distance(burst.apex, c.position) <= burst.length + characterRadius(c) &&
			!wallBetween(state.map, burst.apex, c.position)
	);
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
	// A burst may land right on the target, see canBurstAt()
	if (area.shape === 'burst') return true;
	const reach = area.shape === 'cone' ? area.length : area.shape === 'cube' ? area.side : area.range;
	return edgeDistance(caster, target) <= reach + RANGE_EPSILON;
}

// Everyone an area spell aimed at the point would catch, apart from the caster; none for a spell cast at one target
export function spellVictims(state: GameState, caster: Character, spell: Spell, towards: Point): Character[] {
	const cone = spellCone(caster, spell, towards);
	if (cone) return coneTargets(state, caster, cone);
	const cube = spellCube(caster, spell, towards);
	if (cube) return cubeTargets(state, caster, cube);
	const burst = spellBurst(spell, towards);
	return burst ? burstTargets(state, burst) : [];
}

// Whether the caster still has the spell to cast and the target is one it can be cast at now: alive, in range (for a cone,
// when aimed straight at it, for a burst when landing on it) and in sight. Nothing is logged
export function canCastAt(state: GameState, caster: Character, spell: Spell, target: Character): boolean {
	if (SPELLS[spell].area.shape === 'burst') {
		return (
			unusedSpells(caster).includes(spell) &&
			!target.dead &&
			canBurstAt(state, caster, spell, target.position)
		);
	}
	return (
		unusedSpells(caster).includes(spell) &&
		target.id !== caster.id &&
		!target.dead &&
		inSpellRange(caster, spell, target) &&
		canSeeCharacter(state.map, caster, target)
	);
}

// A standard action. The spell is cast at the character found at the point, for a cone towards the point,
// for a burst at the point, and deals its damage to everyone it hits: an NPC hit turns hostile, like one attacked
export function cast(
	state: GameState,
	caster: Character,
	spell: Spell,
	point: Point,
	target: Character | undefined
): GameState {
	if (!preparedSpells(caster).includes(spell)) return state;
	if (spellUsed(caster, spell)) {
		log({ type: 'spellUsedUp', actor: caster, spell: SPELLS[spell].name });
		return state;
	}
	const { shape } = SPELLS[spell].area;
	if (shape === 'burst') return castBurst(state, caster, spell, point);
	if (shape === 'cube') {
		const cube = spellCube(caster, spell, point);
		return cube ? castCube(state, caster, spell, cube) : state;
	}
	const cone = spellCone(caster, spell, point);
	if (shape === 'cone') return cone ? castCone(state, caster, spell, cone) : state;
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
	return harm(useUp(spent, caster, spell), caster, spell, [target.id], rollDamage(spell));
}

function castBurst(state: GameState, caster: Character, spell: Spell, at: Point): GameState {
	const { name, animation } = SPELLS[spell];
	const burst = spellBurst(spell, at);
	if (!burst) return state;
	if (!canBurstAt(state, caster, spell, at)) {
		log({ type: 'cannotBurstThere', actor: caster, spell: name });
		return state;
	}
	const spent = spendActionTime(state, caster, 'standard', 'cast a spell');
	if (!spent) return state;
	const victims = burstTargets(spent, burst);
	log({ type: 'spellCast', actor: caster, spell: name, area: burst, animation, caught: victims.length });
	return harm(useUp(spent, caster, spell), caster, spell, victims.map((v) => v.id), rollDamage(spell));
}

function castCone(state: GameState, caster: Character, spell: Spell, cone: Cone): GameState {
	const { name, animation } = SPELLS[spell];
	const spent = spendActionTime(state, caster, 'standard', 'cast a spell');
	if (!spent) return state;
	const victims = coneTargets(spent, caster, cone);
	log({ type: 'spellCast', actor: caster, spell: name, area: cone, animation, caught: victims.length });
	return harm(useUp(spent, caster, spell), caster, spell, victims.map((v) => v.id), rollDamage(spell));
}

function castCube(state: GameState, caster: Character, spell: Spell, cube: Square): GameState {
	const { name, animation } = SPELLS[spell];
	const spent = spendActionTime(state, caster, 'standard', 'cast a spell');
	if (!spent) return state;
	const victims = cubeTargets(spent, caster, cube);
	log({ type: 'spellCast', actor: caster, spell: name, area: cube, animation, caught: victims.length });
	return harm(useUp(spent, caster, spell), caster, spell, victims.map((v) => v.id), rollDamage(spell));
}

// The spell is gone once cast, whoever it hit
function useUp(state: GameState, caster: Character, spell: Spell): GameState {
	const current = findCharacter(state, caster.id);
	return updateCharacter(state, { ...current, spellsUsed: [...(current.spellsUsed ?? []), spell] });
}

function rollDamage(spell: Spell): number {
	const { dice, bonus } = SPELLS[spell].damage;
	return Math.max(0, dice.reduce((total, d) => total + roll(d.count, d.sides), 0) + bonus);
}

// The same damage to each victim in turn, less for those who pass the spell's saving throw, if it has one.
// Those who fail it, or all when there is none, are pushed away if the spell pushes, and fall asleep if it puts to
// sleep, unless it killed them
function harm(
	state: GameState,
	caster: Character,
	spell: Spell,
	victimIds: string[],
	damage: number
): GameState {
	const { name, save, push, sleep } = SPELLS[spell];
	const dc = spellDC(caster, spell);
	for (const id of victimIds) {
		const victim = findCharacter(state, id);
		let taken = damage;
		let saved = false;
		if (save) {
			const check = abilityCheck(victim, save.ability, dc);
			log({ type: 'spellSave', actor: victim, spell: name, ability: ABILITY_NAMES[save.ability], check });
			saved = check.success;
			if (saved) taken = save.onSuccess === 'half' ? Math.floor(damage / 2) : 0;
		}
		state = angerVictim(state, caster, id);
		if (taken > 0) state = dealDamage(state, caster, findCharacter(state, id), taken);
		state = checkVictimDead(state, id);
		if (push && !saved && !findCharacter(state, id).dead) state = pushAway(state, caster, id, push);
		if (sleep && !saved) state = putToSleep(state, id);
	}
	return state;
}

// The victim falls asleep, unless it is dead or asleep already: it wakes when hurt or shaken, see rules/sleep.ts
function putToSleep(state: GameState, victimId: string): GameState {
	const victim = findCharacter(state, victimId);
	if (victim.dead || isAsleep(victim)) return state;
	log({ type: 'fellAsleep', actor: victim });
	return updateCharacter(state, { ...victim, asleep: true });
}

// How finely a push is tried along its way, in map pixels
const PUSH_STEP = 2;

// The victim slides straight away from the caster's center by up to the meters, as far as it fits
function pushAway(state: GameState, caster: Character, victimId: string, meters: number): GameState {
	const victim = findCharacter(state, victimId);
	const from = victim.position;
	const far = distance(caster.position, from);
	// Right on top of the caster there is no way away: pushed the way the caster faces nothing, so not at all
	if (far === 0) return state;
	const dx = (from.x - caster.position.x) / far;
	const dy = (from.y - caster.position.y) / far;
	const length = meters * PIXELS_PER_METER;
	let reached = from;
	for (let d = PUSH_STEP; d <= length + 0.001; d += PUSH_STEP) {
		const next = { x: from.x + dx * Math.min(d, length), y: from.y + dy * Math.min(d, length) };
		// Pushed, nobody makes room: it stops against the first in its way, friend or not
		if (!fits(state.map, state.characters, victim, next)) break;
		if (!isPathClear(state.map, state.characters, victim, reached, next)) break;
		reached = next;
	}
	const moved = distance(from, reached) / PIXELS_PER_METER;
	if (moved < 0.05) {
		log({ type: 'pushed', actor: victim, meters: 0 });
		return state;
	}
	log({ type: 'pushed', actor: victim, meters: Math.round(moved * 10) / 10 });
	return { ...state, characters: moveCharacter(state.characters, victimId, reached) };
}
