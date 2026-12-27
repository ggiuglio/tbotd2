import { canSeeCharacter } from '$lib/engine/sight';
import { isAsleep, relinked } from '$lib/engine/characters';
import type { Character, Mood, Topic } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { turnHostile } from './band';
import type { CheckResult } from './checks';
import { skillCheck } from './skills';
import { findCharacter, spendQuickActionTime, updateCharacter, type GameState } from './game';

// From best to worst: taunting moves one step right, diplomacy one step left
const MOODS: Mood[] = ['friendly', 'neutral', 'hostile'];

const DIPLOMACY_BASE_DC = 15;
// Out of anybody's reach: the DC of an NPC nothing moves, see Character.unmoved
const UNMOVED_DC = 100;

// An NPC that can be talked to: it has a mood
type Listener = Character & { mood: Mood };

// What an action in a conversation did: the new state, and whether it was carried out
export type TalkResult = { state: GameState; done: boolean };

// Starting to talk takes no time and changes nothing: the log opens the conversation with the NPC
export function talk(state: GameState, speaker: Character, npc: Character | undefined): GameState {
	if (checkCanTalkTo(state, speaker, npc)) log({ type: 'talkedTo', actor: speaker, npc });
	return state;
}

// Saying one of the NPC's topics takes no time: the NPC answers, unless it is hostile, or the topic
// is a secret it only tells when friendly. A refused topic stays on offer, e.g. for after diplomacy
export function askAbout(
	state: GameState,
	speaker: Character,
	npc: Character,
	topic: Topic
): TalkResult {
	if (!checkCanTalkTo(state, speaker, npc)) return { state, done: false };
	if (topic.by !== undefined && topic.by !== speaker.id) return { state, done: false };
	log({ type: 'said', actor: speaker, text: topic.question });
	if (npc.mood === 'hostile') {
		log({ type: 'refusedToAnswer', actor: npc });
		return { state, done: false };
	}
	if (topic.friendlyOnly && npc.mood !== 'friendly') {
		log({ type: 'keptSecret', actor: npc });
		return { state, done: false };
	}
	log({ type: 'said', actor: npc, text: topic.answer });
	return { state: topic.joins ? joinParty(state, npc) : state, done: true };
}

// The NPC goes over to the party, and with it the living of its team, when it names one: from now on they are
// party members like the others, played by the player, with what they carry and their gold. They keep their
// places in the turn order
export function joinParty(state: GameState, npc: Character): GameState {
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

// A quick action: the NPC's mood worsens one step
export function taunt(state: GameState, speaker: Character, npc: Character): TalkResult {
	if (npc.steadfast || !checkCanTalkTo(state, speaker, npc)) return { state, done: false };
	const spent = spendQuickActionTime(state, speaker, 'talk');
	if (!spent) return { state, done: false };
	// Nothing moves some: the taunt is made, and wasted
	const mood = npc.unmoved ? npc.mood : tauntedMood(npc.mood);
	log({ type: 'taunted', actor: speaker, npc, before: npc.mood, after: mood });
	// Taunted into hostility, its band turns with it
	return { state: mood === 'hostile' ? turnHostile(spent, npc.id) : setMood(spent, npc.id, mood), done: true };
}

// A quick action: a Diplomacy check against the NPC's diplomacy DC, on a success its mood improves one step.
// An NPC already friendly needs no convincing, and it takes no time
export function diplomacy(state: GameState, speaker: Character, npc: Character): TalkResult {
	if (npc.steadfast || !checkCanTalkTo(state, speaker, npc)) return { state, done: false };
	if (npc.mood === 'friendly') {
		log({ type: 'alreadyFriendly', actor: speaker, npc });
		return { state, done: true };
	}
	const spent = spendQuickActionTime(state, speaker, 'talk');
	if (!spent) return { state, done: false };
	const { mood, check } = diplomacyCheck(speaker, npc);
	log({ type: 'diplomacy', actor: speaker, npc, check, before: npc.mood, after: mood });
	return { state: setMood(spent, npc.id, mood), done: true };
}

// Only living NPCs in sight can be talked to; logged when the speaker cannot
export function checkCanTalkTo(
	state: GameState,
	speaker: Character,
	npc: Character | undefined
): npc is Listener {
	if (npc?.type !== 'PNG' || !npc.mood) {
		log({ type: 'noOneToTalkTo', actor: speaker });
		return false;
	}
	if (npc.dead) {
		log({ type: 'targetDead', actor: speaker, target: npc, action: 'talk' });
		return false;
	}
	if (!canSeeCharacter(state.map, speaker, npc)) {
		log({ type: 'cannotSee', actor: speaker, target: npc });
		return false;
	}
	// Neither talks in their sleep
	if (isAsleep(speaker) || isAsleep(npc)) {
		log({ type: 'asleep', actor: isAsleep(speaker) ? speaker : npc });
		return false;
	}
	return true;
}

function setMood(state: GameState, id: string, mood: Mood): GameState {
	return updateCharacter(state, { ...findCharacter(state, id), mood });
}

export function tauntedMood(mood: Mood): Mood {
	return shift(mood, 1);
}

// Harder the more HP the NPC has lost; hopeless with one nothing moves
export function diplomacyDC(npc: Character): number {
	if (npc.unmoved) return UNMOVED_DC;
	return DIPLOMACY_BASE_DC + npc.hp.max - npc.hp.current;
}

// Diplomacy check against the NPC's diplomacy DC: on a success the mood improves one step
export function diplomacyCheck(speaker: Character, npc: Character): { mood: Mood; check: CheckResult } {
	const mood = npc.mood ?? 'neutral';
	const check = skillCheck(speaker, 'diplomacy', diplomacyDC(npc));
	return { mood: check.success ? shift(mood, -1) : mood, check };
}

function shift(mood: Mood, steps: number): Mood {
	const index = Math.max(0, Math.min(MOODS.length - 1, MOODS.indexOf(mood) + steps));
	return MOODS[index];
}
