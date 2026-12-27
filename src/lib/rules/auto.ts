import { isNextTo } from '$lib/engine/pathfinding';
import { canSee, canSeeCharacter, type Sighting } from '$lib/engine/sight';
import type { Character, Door, Item, MapObject, ObjectAction } from '$lib/engine/types';
import { usableAttacks } from './combat';
import { fits, inReachOfDoor, keys } from './doors';
import type { GameState } from './game';
import { inReachOfBody } from './loot';
import { movementAvailable, thingAt } from './move';
import { inReach } from './objects';
import { canCastAt, preparedSpells, SPELLS, type Spell } from './spells';

// What can be done with what is under the mouse: picked by the auto action, or offered over the thing
// by the action overlays
export type AutoAction =
	| { kind: 'move' }
	| { kind: 'look' }
	| { kind: 'talk' }
	| { kind: 'attack' }
	| { kind: 'cast'; spell: Spell }
	| { kind: 'openDoor' | 'closeDoor' | 'enterDoor'; door: Door }
	| { kind: 'unlockDoor'; door: Door; key: Item }
	| { kind: 'openObject'; object: MapObject }
	| { kind: 'objectAction'; object: MapObject; action: ObjectAction }
	| { kind: 'searchBody'; body: Character };

const LOOK: AutoAction = { kind: 'look' };

// Picks the action from what is under the mouse:
// - nothing: move there
// - a door to another level out of reach: walk up to it, when there is movement left; entered once within reach
// - another door, an object or a body out of reach: look at it
// - one within reach: what is done with it, when that is plain, see doorAction() and objectAction();
//   a look otherwise, which offers everything that can be done with it
// - a friendly or neutral NPC: talk to it
// - a hostile NPC: attack it when a held weapon can hit it, look at it otherwise
// - anything else (a wall, another party member): look at it
export function autoAction(state: GameState, actor: Character, sighting: Sighting | undefined): AutoAction {
	if (!sighting) return { kind: 'move' };
	const target = sighting.character;
	const door = sighting.door;
	if (door?.leadsTo && !inReachOfDoor(actor, door) && movementAvailable(state, actor) > 0) return { kind: 'move' };
	if (!target || target.dead) return useAction(actor, sighting) ?? LOOK;
	if (!canTalkTo(target)) return LOOK;
	// Asleep it answers nobody: looking at it offers to wake it
	if (target.asleep && target.mood !== 'hostile') return LOOK;
	if (target.mood !== 'hostile') return { kind: 'talk' };
	return canAttack(state, actor, target) ? { kind: 'attack' } : LOOK;
}

// Everything the actor can do right now with the thing under the mouse, for the action overlays:
// look at it when in sight, talk to a living NPC in sight, use it when within reach (see useAction()),
// attack an NPC a held weapon can hit, cast each known spell that can be cast at it (a cone, aimed
// straight at it), and walk next to it when not there already
export function availableActions(state: GameState, actor: Character, sighting: Sighting): AutoAction[] {
	const target = sighting.character;
	const living = target && !target.dead ? target : undefined;
	const thing = thingAt(sighting);
	const use = useAction(actor, sighting);
	const actions: (AutoAction | false | null | undefined)[] = [
		canSee(state.map, actor, sighting) && LOOK,
		living && canTalkTo(living) && canSeeCharacter(state.map, actor, living) && { kind: 'talk' },
		use,
		living?.type === 'PNG' && canAttack(state, actor, living) && { kind: 'attack' },
		...preparedSpells(actor).map(
			(spell): AutoAction | false | undefined =>
				living && canCastAt(state, actor, spell, living) && { kind: 'cast', spell }
		),
		thing && !isNextTo(actor, thing.shape) && movementAvailable(state, actor) > 0 && { kind: 'move' }
	];
	return actions.filter((action) => !!action);
}

// What is plainly done with a door, an object or a body within reach, undefined when there is no such thing:
// see doorAction() and objectAction(); a body is searched
export function useAction(actor: Character, sighting: Sighting): AutoAction | undefined {
	const { character, door, object } = sighting;
	if (character) {
		return character.dead && inReachOfBody(actor, character)
			? { kind: 'searchBody', body: character }
			: undefined;
	}
	if (door) return inReachOfDoor(actor, door) ? doorAction(actor, door) : undefined;
	if (object) return inReach(actor, object) ? objectAction(object) : undefined;
	return undefined;
}

// What the action is called, e.g. under its icon
export function actionLabel(auto: AutoAction): string {
	switch (auto.kind) {
		case 'move':
			return 'Move';
		case 'look':
			return 'Look';
		case 'talk':
			return 'Talk';
		case 'attack':
			return 'Attack';
		case 'cast':
			return `Cast ${SPELLS[auto.spell].name}`;
		case 'openDoor':
		case 'openObject':
			return 'Open';
		case 'closeDoor':
			return 'Close';
		case 'enterDoor':
			return 'Enter';
		case 'unlockDoor':
			return `Unlock with ${auto.key.name}`;
		case 'objectAction':
			return auto.action.label;
		case 'searchBody':
			return 'Search the body';
	}
}

// Only NPCs with a mood can be talked to
function canTalkTo(target: Character): boolean {
	return target.type === 'PNG' && target.mood !== undefined;
}

function canAttack(state: GameState, actor: Character, target: Character): boolean {
	return usableAttacks(state.map, state.characters, actor, target).length > 0;
}

// A door to another level is entered, an open one closed, a closed one opened, a locked one unlocked
// with a key that fits. Locked without the key, or broken, there is nothing plain to do
function doorAction(actor: Character, door: Door): AutoAction | undefined {
	if (door.leadsTo && door.state !== 'locked') return { kind: 'enterDoor', door };
	if (door.state === 'open') return { kind: 'closeDoor', door };
	if (door.state === 'closed') return { kind: 'openDoor', door };
	if (door.state === 'locked' && !door.noLock) {
		const key = keys(actor).find((k) => fits(k, door));
		if (key) return { kind: 'unlockDoor', door, key };
	}
	return undefined;
}

// A container is opened; an object with a single action of its own does it
function objectAction(object: MapObject): AutoAction | undefined {
	if (object.openable) return { kind: 'openObject', object };
	const [action, ...others] = object.actions ?? [];
	if (action && others.length === 0) return { kind: 'objectAction', object, action };
	return undefined;
}
