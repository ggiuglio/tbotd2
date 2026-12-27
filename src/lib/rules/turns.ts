import type { Character } from '$lib/engine/types';
import { abilityModifier } from './characters';
import { d20 } from './dice';
import { hasEnemies } from './teams';

// The time of a turn is split in three blocks: the standard block allows a standard action, a move
// or a quick action, the move block a move or a quick action, the quick block only a quick action
export type ActionBlock = 'standard' | 'move' | 'quick';

// Whether each block is still available
export type Actions = Record<ActionBlock, boolean>;

export const FULL_ACTIONS: Actions = { standard: true, move: true, quick: true };

export type TurnState = {
	// Character ids, highest initiative first
	order: string[];
	// Each character's initiative roll, by id
	initiative: Record<string, number>;
	current: number;
	round: number;
	// Time left to the active character
	actions: Actions;
	// Meters left in the move action under way, 0 when none is
	movement: number;
	// The active character's stealth roll (the die alone) for the action under way: one roll for the whole action,
	// however many walks it is made in, see sneak(). None when it has not needed one yet
	stealthRoll?: number;
	// Opportunity attacks each character has made this round, by id; cleared when a new round starts
	opportunityAttacks: Record<string, number>;
};

// Rounding slack, so a click right on the edge of the range still counts
const MOVEMENT_EPSILON = 0.01;
// A leftover shorter than this ends the move action: it is too short to be of use, and its range
// would be hidden under the character, so the next move action is shown instead
const MIN_MOVEMENT = 1;

// Only the party and the NPCs with someone to fight take turns: those hostile to the party that have noticed it,
// and those with a living enemy of another team in play (see hasEnemies()). The others keep their place in the order,
// as they may turn hostile or notice the party, but their turn is passed over
export function takesTurns(character: Character, inPlay: Character[]): boolean {
	// Asleep, nobody acts: the turn is passed over until it wakes
	if (character.asleep) return false;
	if (character.type === 'PG') return true;
	return !character.unaware && hasEnemies(character, inPlay);
}

// The place in the order of the first character who takes turns, from the given place on and round the order:
// the place itself when there is none. Wrapped tells whether the end of the order was passed to get there
function nextTaking(order: string[], from: number, characters: Character[]): { index: number; wrapped: boolean } {
	const inPlay = characters.filter((c) => order.includes(c.id));
	for (let i = 0; i < order.length; i++) {
		const index = (from + i) % order.length;
		const character = inPlay.find((c) => c.id === order[index]);
		if (character && takesTurns(character, inPlay)) return { index, wrapped: from + i >= order.length };
	}
	return { index: from < order.length ? from : 0, wrapped: from >= order.length };
}

// Everyone rolls initiative, and acts from the highest roll down
export function startTurns(characters: Character[]): TurnState {
	const initiative = Object.fromEntries(characters.map((c) => [c.id, rollInitiative(c)]));
	const order = byInitiative(characters.map((c) => c.id), initiative);
	return {
		order,
		initiative,
		current: nextTaking(order, 0, characters).index,
		round: 1,
		actions: FULL_ACTIONS,
		movement: 0,
		opportunityAttacks: {}
	};
}

// The turn passes to the next character who takes turns, see takesTurns()
export function endTurn(state: TurnState, characters: Character[]): TurnState {
	const { index, wrapped } = nextTaking(state.order, state.current + 1, characters);
	const fresh = { actions: FULL_ACTIONS, movement: 0, stealthRoll: undefined };
	if (!wrapped) return { ...state, current: index, ...fresh };
	return { ...state, current: index, ...fresh, ...newRound(state) };
}

function newRound(state: TurnState): Pick<TurnState, 'round' | 'opportunityAttacks'> {
	return { round: state.round + 1, opportunityAttacks: {} };
}

export function recordOpportunityAttack(state: TurnState, id: string): TurnState {
	const made = state.opportunityAttacks;
	return { ...state, opportunityAttacks: { ...made, [id]: (made[id] ?? 0) + 1 } };
}

// The block a move uses: the move block first, so the standard one stays free for an action
export function moveBlock(actions: Actions): ActionBlock | undefined {
	if (actions.move) return 'move';
	if (actions.standard) return 'standard';
	return undefined;
}

// The block a quick action uses: the quick block first, then the move one, keeping the standard one for last
export function quickBlock(actions: Actions): ActionBlock | undefined {
	if (actions.quick) return 'quick';
	if (actions.move) return 'move';
	if (actions.standard) return 'standard';
	return undefined;
}

// How far the character can move now: what is left of the move action under way,
// or a whole move action (the speed) when none is under way and one can still start
export function movementLeft(state: TurnState, speed: number): number {
	if (state.movement > 0) return state.movement;
	return moveBlock(state.actions) ? speed : 0;
}

// Takes a move of the given meters out of the turn: from the move action under way when enough is left,
// otherwise a new move action starts (the leftover is lost). Undefined when the move cannot be made
export function spendMovement(
	state: TurnState,
	speed: number,
	meters: number
): TurnState | undefined {
	if (meters <= state.movement + MOVEMENT_EPSILON) {
		return { ...state, movement: leftover(state.movement, meters) };
	}
	const block = moveBlock(state.actions);
	if (!block || meters > speed + MOVEMENT_EPSILON) return undefined;
	return { ...spendAction(state, block), movement: leftover(speed, meters) };
}

function leftover(movement: number, meters: number): number {
	const left = movement - meters;
	return left < MIN_MOVEMENT ? 0 : left;
}

export function spendAction(state: TurnState, block: ActionBlock): TurnState {
	return { ...state, actions: { ...state.actions, [block]: false } };
}

// Takes a character out of the order, e.g. when it dies. Another active character stays active;
// when it is the active one, the next in the order who takes turns starts its turn
export function removeFromTurns(state: TurnState, id: string, characters: Character[]): TurnState {
	const index = state.order.indexOf(id);
	if (index === -1) return state;
	const order = state.order.filter((o) => o !== id);
	if (index < state.current) return { ...state, order, current: state.current - 1 };
	if (index > state.current) return { ...state, order };
	const fresh = { actions: FULL_ACTIONS, movement: 0, stealthRoll: undefined };
	const next = nextTaking(order, state.current, characters);
	if (!next.wrapped) return { ...state, order, current: next.index, ...fresh };
	return { ...state, order, current: next.index, ...fresh, ...newRound(state) };
}

// Outside combat the player picks who acts: the character with this id becomes the active one, with its time whole.
// Nothing changes for an id not in the order
export function makeActive(state: TurnState, id: string): TurnState {
	const index = state.order.indexOf(id);
	if (index === -1 || index === state.current) return state;
	return { ...state, current: index, actions: FULL_ACTIONS, movement: 0, stealthRoll: undefined };
}

export function activeId(state: TurnState): string | undefined {
	return state.order[state.current];
}

// d20 + Dexterity modifier
export function rollInitiative(character: Character): number {
	return d20() + abilityModifier(character.abilities.dex);
}

// Characters joining a round under way, with their initiative rolls: each takes its place in the order.
// The one acting keeps acting; whoever lands before it waits for the next round
export function addToTurns(state: TurnState, rolls: Record<string, number>): TurnState {
	const initiative = { ...state.initiative, ...rolls };
	const acting = activeId(state);
	const order = byInitiative([...state.order, ...Object.keys(rolls)], initiative);
	return { ...state, order, initiative, current: acting ? order.indexOf(acting) : 0 };
}

// Highest first; ties keep their order
function byInitiative(ids: string[], initiative: Record<string, number>): string[] {
	return [...ids].sort((a, b) => (initiative[b] ?? 0) - (initiative[a] ?? 0));
}
