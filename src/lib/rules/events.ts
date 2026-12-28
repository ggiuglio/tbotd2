import { isAsleep, relinked } from '$lib/engine/characters';
import { isRevealedAt } from '$lib/engine/sections';
import type {
	Character,
	Door,
	EventCondition,
	EventEffect,
	EventTrigger,
	MapObject,
	ObjectAction,
	Rect,
	Topic
} from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { dialogueStore, type SpokenLine } from '$lib/state/dialogue.svelte';
import { turnHostile } from './band';
import { updateCharacter, type GameState } from './game';
import { addItem, carries } from './inventory';

// The events of a map, see LevelEvent: the rules say what has just happened, or is about to, and the events
// triggered by it are carried out

// What the rules tell the events about. Moved is the party having moved, one or more of it, entered its coming
// onto the map for the first time; the others are something the actor does
export type Happening =
	| { type: 'doorOpened'; actor: Character; door: Door }
	| { type: 'moved' }
	| { type: 'entered' }
	| { type: 'leaving'; actor: Character; door: Door }
	| { type: 'topicAnswered'; actor: Character; npc: Character; topic: Topic }
	| { type: 'objectAction'; actor: Character; object: MapObject; action: ObjectAction };

// The new state, and whether an event refused what was about to happen: the caller then does not do it
export type Fired = { state: GameState; refused: boolean };

// Carries out the events of the map that the happening triggers, in the order they are written, each on the state
// the one before left. Only what the party does counts. An event that happens once is taken off the map; one that
// refuses stops the others
export function fireEvents(state: GameState, happening: Happening): Fired {
	if ('actor' in happening && happening.actor.type !== 'PG') return { state, refused: false };
	for (const { id } of state.map.events ?? []) {
		// As it is now: an earlier one may have changed the map
		const event = state.map.events?.find((e) => e.id === id);
		if (!event) continue;
		const actor = triggeredBy(state, event.trigger, happening);
		if (!actor || !(event.when ?? []).every((condition) => holds(state, condition, actor))) continue;
		if (event.once) {
			state = { ...state, map: { ...state.map, events: state.map.events?.filter((e) => e.id !== id) } };
		}
		let refused = false;
		for (const effect of event.result) {
			state = carryOut(state, effect, actor);
			if (effect.type === 'refuse') refused = true;
		}
		if (refused) return { state, refused };
	}
	return { state, refused: false };
}

function inside(rect: Rect, character: Character): boolean {
	const { x, y } = character.position;
	return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

// The party member the happening makes the trigger come about for, as it is now; undefined when it does not
function triggeredBy(state: GameState, trigger: EventTrigger, happening: Happening): Character | undefined {
	if (trigger.type === 'leftArea') {
		if (happening.type !== 'moved') return undefined;
		return state.characters.find((c) => c.type === 'PG' && !c.dead && !inside(trigger.area, c));
	}
	if (trigger.type === 'entered') {
		// Whoever of the party comes first stands for it
		return happening.type === 'entered' ? state.characters.find((c) => c.type === 'PG' && !c.dead) : undefined;
	}
	if (happening.type !== trigger.type) return undefined;
	const matches =
		(trigger.type === 'doorOpened' && happening.type === 'doorOpened' && trigger.doors.includes(happening.door.id)) ||
		(trigger.type === 'leaving' && happening.type === 'leaving' && trigger.door === happening.door.id) ||
		(trigger.type === 'topicAnswered' &&
			happening.type === 'topicAnswered' &&
			trigger.npc === happening.npc.id &&
			trigger.topic === happening.topic.id) ||
		(trigger.type === 'objectAction' &&
			happening.type === 'objectAction' &&
			trigger.object === happening.object.id &&
			trigger.action === happening.action.id);
	return matches ? state.characters.find((c) => c.id === happening.actor.id) : undefined;
}

function holds(state: GameState, condition: EventCondition, actor: Character): boolean {
	switch (condition.type) {
		case 'carries':
			return carriesAll(state, condition.items, condition.by, actor);
		case 'lacks':
			return !carriesAll(state, condition.items, condition.by, actor);
		case 'watching':
			return state.characters.some(
				(c) =>
					condition.npcs.includes(c.id) &&
					c.type === 'PNG' &&
					!c.dead &&
					!isAsleep(c) &&
					c.mood !== 'hostile' &&
					isRevealedAt(state.map, c.position)
			);
	}
}

function carriesAll(state: GameState, items: string[], by: 'actor' | 'party', actor: Character): boolean {
	const carriers = by === 'actor' ? [actor] : state.characters.filter((c) => c.type === 'PG' && !c.dead);
	return items.every((id) => carriers.some((c) => carries(c, id)));
}

function carryOut(state: GameState, effect: EventEffect, actor: Character): GameState {
	switch (effect.type) {
		case 'turnHostile':
			for (const id of effect.npcs) {
				const npc = state.characters.find((c) => c.id === id);
				if (npc && npc.type === 'PNG' && !npc.dead) state = turnHostile(state, id);
			}
			return state;
		case 'refuse': {
			const by = state.characters.find((c) => c.id === effect.by && c.type === 'PG' && !c.dead) ?? actor;
			log({ type: 'told', actor: by, text: effect.text });
			return state;
		}
		case 'joinParty': {
			const npc = state.characters.find((c) => c.id === effect.npc);
			return npc && npc.type === 'PNG' && !npc.dead ? joinParty(state, npc) : state;
		}
		case 'give': {
			const current = state.characters.find((c) => c.id === actor.id) ?? actor;
			return updateCharacter(state, { ...current, inventory: effect.items.reduce(addItem, current.inventory) });
		}
		case 'tell':
			log({ type: 'told', actor, text: effect.text });
			return state;
		case 'dialogue': {
			const lines = effect.lines.map(({ by, text }) => ({ speaker: state.characters.find((c) => c.id === by && !c.dead), text }));
			// Not with one of them missing or dead: the others would talk to nobody
			if (lines.every((line): line is SpokenLine => line.speaker !== undefined)) dialogueStore.start(lines);
			return state;
		}
	}
}

// The NPC goes over to the party, and with it the living of its team, when it names one: from now on they are
// party members like the others, played by the player, with what they carry and their gold. They keep their
// places in the turn order
function joinParty(state: GameState, npc: Character): GameState {
	const joining = state.characters.filter(
		(c) => c.type === 'PNG' && !c.dead && (c.id === npc.id || (npc.team !== undefined && c.team === npc.team))
	);
	for (const member of joining) {
		const { mood: _mood, team: _team, foes: _foes, band: _band, topics: _topics, steadfast: _steadfast, attitude: _attitude, ...rest } = member;
		state = updateCharacter(state, relinked({ ...rest, type: 'PG' }));
		log({ type: 'joinedParty', actor: member });
	}
	return state;
}
