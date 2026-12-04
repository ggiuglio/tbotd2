import { characterRadius } from '$lib/engine/characters';
import {
	band,
	distance,
	pathLength,
	PIXELS_PER_METER,
	pointSegmentDistance,
	truncatePath
} from '$lib/engine/geometry';
import { wallBetween } from '$lib/engine/sight';
import type { Character, Cover, GameMap, Item, Point, Reach } from '$lib/engine/types';
import { abilityModifier, attacks, armorClass, type Attack } from './characters';
import { check, type CheckResult } from './checks';
import { roll } from './dice';

// Meters from the attacker's edge to the target's edge
const REACH_METERS: Record<Reach, number> = {
	medium: 1.5,
	long: 3
};

// Rounding slack in pixels, so a target right on the edge of the reach still counts
const REACH_EPSILON = 0.5;

// Bare hands reach as far as a medium weapon
export function weaponReach(weapon?: Item): number {
	return REACH_METERS[weapon?.reach ?? 'medium'];
}

// Pixels between the edges of two characters
function edgeGap(a: Character, b: Character): number {
	return distance(a.position, b.position) - characterRadius(a) - characterRadius(b);
}

// Meters between the edges of two characters, the distance reach and range are measured on
export function edgeDistance(a: Character, b: Character): number {
	return edgeGap(a, b) / PIXELS_PER_METER;
}

export function inMeleeReach(attacker: Character, target: Character, weapon: Item): boolean {
	return edgeGap(attacker, target) <= weaponReach(weapon) * PIXELS_PER_METER + REACH_EPSILON;
}

// Attack penalty for each multiple of a ranged weapon's range: none within it, -2 up to twice it,
// -3 up to three times it. A bow with a 9 m range: 0 up to 9 m, -2 up to 18 m, -3 up to 27 m
const RANGE_PENALTIES = [0, -2, -3];

// Rounding slack in meters, so a target right on the edge of a range band still counts in it
const RANGE_EPSILON = 0.02;

// The attack penalty of a ranged weapon at the given meters (edge to edge, see edgeDistance()),
// or null when the target is beyond three times the range and cannot be hit
export function rangePenalty(weapon: Item, meters: number): number | null {
	const range = weapon.range ?? 0;
	const band = RANGE_PENALTIES.findIndex((_, i) => meters <= range * (i + 1) + RANGE_EPSILON);
	return band === -1 ? null : RANGE_PENALTIES[band];
}

// Cover is counted in quarters: full cover (4) stops the attack, otherwise the quarters add up to 3 at most
const FULL_COVER = 4;
const MAX_PARTIAL_COVER = 3;

// Attack penalty for each quarter of cover
const COVER_PENALTY_PER_QUARTER = -2;

// Each character between the attacker and the target gives this much cover
const CHARACTER_COVER = 1;

// Walls and full-cover objects block the line of sight; partial cover only makes the target harder to hit
function sightBlocked(map: GameMap, from: Point, to: Point): boolean {
	return (
		wallBetween(map, from, to) ||
		map.objects.some(
			(obj) => obj.cover === FULL_COVER && pointSegmentDistance(obj.center, from, to) < obj.radius
		)
	);
}

// Quarters of cover the target has against a ranged attacker.
// Three lines are checked for walls and full-cover objects: the two edges of the line of sight stripe
// (see band()) and the line between the centers. Each blocked line is a quarter of cover: one edge is 1/4,
// one edge and the center 2/4, and all three full cover (4).
// Then every partial-cover object and every character on the center line adds its cover, up to 3
export function coverBetween(
	map: GameMap,
	characters: Character[],
	attacker: Character,
	target: Character
): Cover {
	const from = attacker.position;
	const to = target.position;
	const [a1, b1, b2, a2] = band(from, characterRadius(attacker), to, characterRadius(target));
	const blocked = [
		sightBlocked(map, a1, b1),
		sightBlocked(map, from, to),
		sightBlocked(map, a2, b2)
	].filter(Boolean).length;
	if (blocked === 3) return FULL_COVER;

	const crosses = (center: Point, radius: number) => pointSegmentDistance(center, from, to) < radius;
	let quarters = blocked;
	for (const obj of map.objects) {
		if (obj.cover < FULL_COVER && crosses(obj.center, obj.radius)) quarters += obj.cover;
	}
	// A body on the floor gives no cover
	for (const other of characters) {
		if (other.id === attacker.id || other.id === target.id || other.dead) continue;
		if (crosses(other.position, characterRadius(other))) quarters += CHARACTER_COVER;
	}
	return Math.min(quarters, MAX_PARTIAL_COVER) as Cover;
}

// An attack aimed at one target: the range and cover penalties are already in its bonus
export type AimedAttack = Attack & { rangePenalty: number; cover: Cover; coverPenalty: number };

// Melee hits within the weapon's reach with no wall between the centers, and ignores cover.
// Ranged hits within three times its range, with the range penalty and -2 per quarter of cover.
// Null when the weapon cannot hit the target from where the attacker stands, a ranged attack meets full cover,
// or either is dead
export function aimAttack(
	map: GameMap,
	characters: Character[],
	attacker: Character,
	target: Character,
	attack: Attack
): AimedAttack | null {
	if (attacker.dead || target.dead) return null;
	if (!attack.weapon.ranged) {
		if (!inMeleeReach(attacker, target, attack.weapon)) return null;
		if (wallBetween(map, attacker.position, target.position)) return null;
		return { ...attack, rangePenalty: 0, cover: 0, coverPenalty: 0 };
	}
	const range = rangePenalty(attack.weapon, edgeDistance(attacker, target));
	if (range === null) return null;
	const cover = coverBetween(map, characters, attacker, target);
	if (cover === FULL_COVER) return null;
	const coverPenalty = cover * COVER_PENALTY_PER_QUARTER;
	return {
		...attack,
		bonus: attack.bonus + range + coverPenalty,
		rangePenalty: range,
		cover,
		coverPenalty
	};
}

// Every weapon held attacks: one per hand, or one for a two-handed weapon
export function heldAttacks(character: Character): Attack[] {
	const { leftHand, rightHand, twoHands } = attacks(character);
	return [rightHand, leftHand, twoHands].filter((a) => a !== null);
}

export type AttackResult = { check: CheckResult; damage: number };

// d20 + attack bonus against the target's AC; a hit deals the weapon dice + the damage bonus, never below 0
export function rollAttack(attack: Attack, target: Character): AttackResult {
	const result = check(attack.bonus, armorClass(target));
	if (!result.success) return { check: result, damage: 0 };
	const dice = attack.weapon.damage;
	const rolled = dice ? roll(dice.count, dice.sides) : 0;
	return { check: result, damage: Math.max(0, rolled + attack.damageBonus) };
}

// An attacked NPC turns hostile, hit or miss; at 0 HP the target is dead
export function takeAttack(target: Character, damage: number): Character {
	const current = Math.max(0, target.hp.current - damage);
	return {
		...target,
		hp: { ...target.hp, current },
		mood: target.mood ? 'hostile' : undefined,
		dead: current <= 0
	};
}

// Time is limited only while at least one living NPC is hostile
export function inCombat(characters: Character[]): boolean {
	return characters.some((c) => c.type === 'PNG' && c.mood === 'hostile' && !c.dead);
}

export function isDead(character: Character): boolean {
	return character.dead === true;
}

// How far (meters, from the edge) the character threatens: the longest reach of its melee weapons,
// bare hands when it holds none; only ranged weapons in hand menace nothing (null)
export function menaceReach(character: Character): number | null {
	const held = heldAttacks(character);
	if (held.length === 0) return weaponReach();
	const melee = held.filter((a) => !a.weapon.ranged);
	if (melee.length === 0) return null;
	return Math.max(...melee.map((a) => weaponReach(a.weapon)));
}

// A band around a character, in meters from its edge, and the attack penalty inside it
export type AttackBand = { meters: number; penalty: number };

// How far the character's held weapons hit: its melee reach (bare hands when it holds nothing),
// and for each ranged weapon one band per range multiple. Farthest first, so nearer bands draw on top
export function attackBands(character: Character): AttackBand[] {
	const bands: AttackBand[] = [];
	const reach = menaceReach(character);
	if (reach !== null) bands.push({ meters: reach, penalty: 0 });
	for (const { weapon } of heldAttacks(character)) {
		if (!weapon.ranged) continue;
		RANGE_PENALTIES.forEach((penalty, i) =>
			bands.push({ meters: (weapon.range ?? 0) * (i + 1), penalty })
		);
	}
	return bands.sort((a, b) => b.meters - a.meters);
}

// PGs and friendly NPCs are on one side; neutral and hostile NPCs each on their own
type Side = 'party' | 'neutral' | 'hostile';

function side(character: Character): Side {
	if (character.type === 'PG' || character.mood === 'friendly') return 'party';
	return character.mood ?? 'neutral';
}

export function areFriends(a: Character, b: Character): boolean {
	return side(a) === side(b);
}

// Hostile NPCs against the party: neutral NPCs are no one's enemy
export function areEnemies(a: Character, b: Character): boolean {
	const sides = [side(a), side(b)];
	return sides.includes('party') && sides.includes('hostile');
}

// How many opportunity attacks a character can make each round: its Dexterity modifier, at least 1
export function opportunityAttacksPerRound(character: Character): number {
	return Math.max(1, abilityModifier(character.abilities.dex));
}

// Opportunity attacks made this round, by character id
export type OpportunityAttacksMade = Record<string, number>;

// An enemy's attacks on a character that gives it the opportunity
export type OpportunityAttack = {
	attacker: Character;
	attacks: AimedAttack[];
	// Where the target is hit, and how far along its path it has walked to get there (0 when not moving)
	at: Point;
	travelled: number;
};

// Living enemies of the target that hold a melee weapon and have opportunity attacks left this round,
// each with its melee attacks
function opportunists(
	characters: Character[],
	target: Character,
	made: OpportunityAttacksMade
): { enemy: Character; melee: Attack[] }[] {
	return characters.flatMap((enemy) => {
		if (enemy.id === target.id || enemy.dead || !areEnemies(enemy, target)) return [];
		if ((made[enemy.id] ?? 0) >= opportunityAttacksPerRound(enemy)) return [];
		const melee = heldAttacks(enemy).filter((a) => !a.weapon.ranged);
		return melee.length > 0 ? [{ enemy, melee }] : [];
	});
}

// The enemy's melee attacks that reach the target standing at the point
function meleeAt(
	map: GameMap,
	characters: Character[],
	enemy: Character,
	melee: Attack[],
	target: Character,
	at: Point
): AimedAttack[] {
	return melee.flatMap((a) => aimAttack(map, characters, enemy, { ...target, position: at }, a) ?? []);
}

// Shooting a ranged weapon or equipping an item within an enemy's melee reach gives it an opportunity attack,
// with each melee weapon that reaches
export function opportunityAttacksInPlace(
	map: GameMap,
	characters: Character[],
	target: Character,
	made: OpportunityAttacksMade
): OpportunityAttack[] {
	return opportunists(characters, target, made).flatMap(({ enemy, melee }) => {
		const attacks = meleeAt(map, characters, enemy, melee, target, target.position);
		return attacks.length > 0 ? [{ attacker: enemy, attacks, at: target.position, travelled: 0 }] : [];
	});
}

// Pixels between the points checked along a path when looking for where the mover leaves a reach
const OPPORTUNITY_STEP = 2;

// Walking out of an enemy's melee reach gives it an opportunity attack, made from the last point of the path
// still in reach with each melee weapon that reached. At most one per enemy for the whole move,
// in the order they happen along the path
export function opportunityAttacks(
	map: GameMap,
	characters: Character[],
	mover: Character,
	path: Point[],
	made: OpportunityAttacksMade
): OpportunityAttack[] {
	const total = pathLength(mover.position, path);
	const pointAt = (travelled: number) =>
		travelled === 0 ? mover.position : truncatePath(mover.position, path, travelled).at(-1)!;
	const result: OpportunityAttack[] = [];

	for (const { enemy, melee } of opportunists(characters, mover, made)) {
		const aimAt = (at: Point) => meleeAt(map, characters, enemy, melee, mover, at);
		let last = { at: mover.position, travelled: 0, attacks: aimAt(mover.position) };
		for (let travelled = OPPORTUNITY_STEP; ; travelled += OPPORTUNITY_STEP) {
			const step = Math.min(travelled, total);
			const at = pointAt(step);
			const attacks = aimAt(at);
			if (last.attacks.length > 0 && attacks.length === 0) {
				result.push({ attacker: enemy, ...last });
				break;
			}
			last = { at, travelled: step, attacks };
			if (step === total) break;
		}
	}

	return result.sort((a, b) => a.travelled - b.travelled);
}
