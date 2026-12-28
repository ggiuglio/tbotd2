import { isRevealedAt } from '$lib/engine/sections';
import type { Character, Door, GameMap } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import type { GameState } from './game';
import { addToTurns, rollInitiative } from './turns';

// The characters in play: those in revealed sections. The others wait out of the turn order
export function revealedCharacters(map: GameMap, characters: Character[]): Character[] {
	return characters.filter((c) => isRevealedAt(map, c.position));
}

// A door just opened, by any means, displays the hidden sections that name it as their door (see Section.door):
// they show on the map, and the living characters in them roll initiative and join the turn order
export function revealBehind(state: GameState, actor: Character, door: Door): GameState {
	const sections = (state.map.sections ?? []).filter((s) => s.view === 'hide' && s.door === door.id);
	if (sections.length === 0) return state;

	const hiddenBefore = state.characters.filter((c) => !isRevealedAt(state.map, c.position));
	const ids = sections.map((s) => s.id);
	state = {
		...state,
		map: {
			...state.map,
			sections: state.map.sections?.map((s) => (ids.includes(s.id) ? { ...s, view: 'display' as const } : s))
		}
	};
	for (const section of sections) log({ type: 'sectionRevealed', actor, section });

	const joining = hiddenBefore.filter((c) => !c.dead && isRevealedAt(state.map, c.position));
	if (joining.length === 0) return state;
	const rolls = Object.fromEntries(joining.map((c) => [c.id, rollInitiative(c)]));
	for (const character of joining) {
		log({ type: 'rolledInitiative', actor: character, roll: rolls[character.id] });
	}
	return { ...state, turns: addToTurns(state.turns, rolls) };
}
