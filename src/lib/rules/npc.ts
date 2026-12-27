import { characterRadius } from '$lib/engine/characters';
import { distance, pathLength, PIXELS_PER_METER, segmentDistance, truncatePath } from '$lib/engine/geometry';
import { fits } from '$lib/engine/movement';
import { findPathNextTo } from '$lib/engine/pathfinding';
import { isRevealedAt } from '$lib/engine/sections';
import { canSeeCharacter } from '$lib/engine/sight';
import type { Character, Door, GameMap, Point } from '$lib/engine/types';
import { attack } from './attack';
import { edgeDistance, heldAttacks, isDead, usableAttacks } from './combat';
import { areEnemies, areFriends } from './teams';
import { inReachOfDoor, openDoor } from './doors';
import { availableActions, type GameState } from './game';
import { log } from '$lib/controls/gameControls/log/logger';
import { activeId, endTurn } from './turns';
import { movementAvailable, walk } from './move';
import { canCastAt, cast, SPELLS, spellVictims, unusedSpells, type Spell } from './spells';

// Pixels between the points of the way checked for the first one the target can be attacked from
const REACH_STEP = 2;

// What one step of an NPC's turn did, and the path walked (null when it did not move) for the page to animate
export type NpcStep = { state: GameState; path: Point[] | null };

// One action of the NPC's turn: the page calls it again after each step, until the turn passes.
// An NPC fights its enemies: the party when it is hostile to it and has noticed it, and the NPCs of the teams
// at war with its own (see rules/teams.ts). Only enemies it can see:
// - it casts a spell at the closest enemy it has one left for: the one that hurts most
// - otherwise it attacks the closest enemy it can attack from where it stands
// - otherwise it walks towards the closest enemy it finds a way to, to where it can attack it (its weapon's reach):
//   one it cannot get to, e.g. behind others or a shut door, is passed over for the next closest, and so on.
//   A defensive NPC only walks when one move gets it there with time left to attack, an aggressive one always
// - with no enemy in sight, or no way to any, it stays
// An NPC that hunts (see Character.hunts) also goes for the enemies in play that it cannot see, after those it can.
// When there is no way next to any of them, it opens the closed doors in its way (locked ones stop it), and comes
// as close as those in the way let it: see pursue().
// When there is nothing left to do, the turn ends
export function npcStep(state: GameState, npc: Character): NpcStep {
	// Only when the NPC has nothing to do: ending the turn writes it in the log
	const stay = () => ({ state: finishTurn(state, npc), path: null });
	if (npc.unaware || npc.asleep || isDead(npc)) return stay();

	// Without the standard action left, there is no spell to cast and no attack to walk to
	if (!availableActions(state).standard) return stay();

	const targets = enemiesFor(state, npc);
	if (targets.length === 0) return stay();

	// Whoever can be hurt from here, the closest first
	for (const target of targets) {
		const spell = spellFor(state, npc, target);
		if (spell) return { state: cast(state, npc, spell, target.position, target), path: null };
	}
	if (heldAttacks(npc).length === 0) return stay();
	for (const target of targets) {
		if (usableAttacks(state.map, state.characters, npc, target).length > 0) {
			return { state: attack(state, npc, target), path: null };
		}
	}

	// Nobody: it walks to the closest it finds a way to, passing over those it cannot get to
	const left = movementAvailable(state, npc);
	for (const target of targets) {
		const way = routeToReach(state, npc, target);
		if (!way) continue;
		const { route, short } = way;
		const meters = pathLength(npc.position, route) / PIXELS_PER_METER;
		if (!canMoveAndAttack(state, npc, meters) && npc.attitude !== 'aggressive') continue;
		const result = walk(state, npc, route, left, target.position, target.name, short);
		if (result.path) return result;
	}
	// No way to any of them: one that hunts comes as close as it can to the first it finds a way towards
	if (npc.hunts) {
		for (const target of targets) {
			const step = pursue(state, npc, target);
			if (step) return step;
		}
	}
	return stay();
}

// Ends the NPC's turn, unless it is no longer its turn (e.g. it died to an opportunity attack)
function finishTurn(state: GameState, npc: Character): GameState {
	if (activeId(state.turns) !== npc.id) return state;
	// One that is not after the party and found nobody to fight passes without a word
	const { actions, movement } = state.turns;
	const idle = npc.mood !== 'hostile' && actions.standard && actions.move && actions.quick && movement === 0;
	if (!idle) log({ type: 'turnEnded', actor: npc });
	return { ...state, turns: endTurn(state.turns, state.characters) };
}

// The spell the NPC casts at the target now, if any: of those not yet cast that reach it, the one that hurts most
// on average. Never one that would catch a friend of the NPC in its area
function spellFor(state: GameState, npc: Character, target: Character): Spell | undefined {
	return unusedSpells(npc)
		.filter(
			(spell) =>
				canCastAt(state, npc, spell, target) &&
				!spellVictims(state, npc, spell, target.position).some((c) => areFriends(npc, c))
		)
		.sort((a, b) => averageDamage(b) - averageDamage(a))[0];
}

function averageDamage(spell: Spell): number {
	const { dice, bonus } = SPELLS[spell].damage;
	return dice.reduce((sum, d) => sum + (d.count * (d.sides + 1)) / 2, bonus);
}

// Those the NPC goes for, the first one first: the living enemies it can see, the closest first. One that hunts
// (see Character.hunts) adds those in play that it cannot see, the closest as the crow flies first
function enemiesFor(state: GameState, npc: Character): Character[] {
	const enemies = state.characters.filter((c) => !isDead(c) && areEnemies(npc, c));
	const seen = enemies
		.filter((c) => canSeeCharacter(state.map, npc, c))
		.sort((a, b) => edgeDistance(npc, a) - edgeDistance(npc, b));
	if (!npc.hunts) return seen;
	const unseen = enemies
		.filter((c) => !seen.includes(c) && isRevealedAt(state.map, c.position))
		.sort((a, b) => distance(npc.position, a.position) - distance(npc.position, b.position));
	return [...seen, ...unseen];
}

// The map as it would be with its closed doors open: those that lead to another level, never opened, stay shut
function withDoorsOpen(map: GameMap): GameMap {
	return { ...map, doors: map.doors.map((d) => (d.state === 'closed' && !d.leadsTo ? { ...d, state: 'open' } : d)) };
}

// The first closed door the route goes through
function doorOnTheWay(map: GameMap, start: Point, route: Point[]): Door | undefined {
	const closed = map.doors.filter((d) => d.state === 'closed' && !d.leadsTo);
	let from = start;
	for (const to of route) {
		const leg = from;
		const crossed = closed
			.filter((d) => segmentDistance(leg, to, d.from, d.to) < 1)
			.sort((a, b) => doorDistance(leg, a) - doorDistance(leg, b))[0];
		if (crossed) return crossed;
		from = to;
	}
	return undefined;
}

function doorDistance(point: Point, door: Door): number {
	return distance(point, { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 });
}

// How short a walk towards the target is not worth making, in pixels
const MIN_APPROACH = 10;

// No way leads next to the target as things stand: a hunting NPC takes the way there would be with the closed doors
// open and nobody else standing in it. It opens the first of those doors when it is within reach, and otherwise
// walks that way as far as it is free: up to the door, or up behind whoever is in the way. Null when there is no
// such way either (a locked door stops it), or nothing to gain or no time left for it
function pursue(state: GameState, npc: Character, target: Character): NpcStep | null {
	const route = findPathNextTo(withDoorsOpen(state.map), [npc, target], npc, {
		center: target.position,
		radius: characterRadius(target)
	});
	if (!route) return null;
	const door = doorOnTheWay(state.map, npc.position, route);
	if (door && inReachOfDoor(npc, door)) {
		const { state: opened, done } = openDoor(state, npc, door);
		return done ? { state: opened, path: null } : null;
	}
	const length = pathLength(npc.position, route);
	let free = 0;
	for (let walked = REACH_STEP; walked <= length; walked += REACH_STEP) {
		const at = truncatePath(npc.position, route, walked).at(-1)!;
		if (!fits(state.map, state.characters, npc, at)) break;
		free = walked;
		if (door && inReachOfDoor({ ...npc, position: at }, door)) break;
	}
	if (free < MIN_APPROACH) return null;
	const cut = truncatePath(npc.position, route, free);
	const result = walk(state, npc, cut, movementAvailable(state, npc), target.position, target.name, true);
	return result.path ? result : null;
}

// Whether one move of the given meters leaves the NPC time to attack: a move that needs
// the standard block does not
function canMoveAndAttack(state: GameState, npc: Character, meters: number): boolean {
	if (state.turns.movement <= 0 && !availableActions(state).move) return false;
	return meters <= movementAvailable(state, npc);
}

// The way towards the target, cut where the NPC can first attack it: at its weapon's reach rather than
// next to it (short). Null when there is no way
function routeToReach(
	state: GameState,
	npc: Character,
	target: Character
): { route: Point[]; short: boolean } | null {
	// The same way move() finds next to a character
	const route = findPathNextTo(state.map, state.characters, npc, {
		center: target.position,
		radius: characterRadius(target)
	});
	if (!route) return null;
	const length = pathLength(npc.position, route);
	for (let walked = REACH_STEP; walked < length; walked += REACH_STEP) {
		const cut = truncatePath(npc.position, route, walked);
		const there = { ...npc, position: cut[cut.length - 1] };
		if (usableAttacks(state.map, state.characters, there, target).length > 0) {
			return { route: cut, short: true };
		}
	}
	return { route, short: false };
}
