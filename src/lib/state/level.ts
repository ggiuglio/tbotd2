import { logStore } from '$lib/log/store.svelte';
import { level } from '$lib/mocks/levels';
import { revealedCharacters } from '$lib/rules/sections';
import { startTurns } from '$lib/rules/turns';
import { charactersStore } from './characters.svelte';
import { mapStore } from './map.svelte';
import { panelsStore } from './panels.svelte';
import { turnsStore } from './turns.svelte';

// Starts the level with this number from scratch (the default one when there is none):
// its map and characters, initiative rolled by those in the revealed sections, an empty log
// and no panel showing what was left behind
export function loadLevel(number: number) {
	const { map, characters } = level(number);
	mapStore.current = map;
	charactersStore.current = characters;
	turnsStore.current = startTurns(revealedCharacters(map, characters));
	logStore.entries = [];
	logStore.clearFocus();
	panelsStore.closeContainer();
	panelsStore.closeBody();
	panelsStore.closeTrade();
}
