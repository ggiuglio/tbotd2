import { area } from '$lib/level/levels';
import { restore, snapshot, type GameSnapshot } from './level';

// A game saved by the player, with what the list of saves shows about it
export type SavedGame = {
	id: string;
	name: string;
	// Milliseconds since the epoch
	savedAt: number;
	// Of the level being played when it was saved
	mapName: string;
	round: number;
	game: GameSnapshot;
};

// For now the saves live in the browser, all under one key. The version changes when a game is no longer
// written the same way: saves of another version cannot be read back, and are left out
const STORAGE_KEY = 'tbotd2:saves';
const VERSION = 1;

type Stored = { version: number; saves: SavedGame[] };

// A game saved when a map was still called a level has its id and its name under the old names: under the new ones
function renamed(saved: SavedGame): SavedGame {
	const old = saved as SavedGame & { levelName?: string; game: { levelId?: string } };
	return {
		...saved,
		mapName: saved.mapName ?? old.levelName ?? '',
		game: { ...saved.game, mapId: saved.game.mapId ?? old.game.levelId ?? '' }
	};
}

function read(): SavedGame[] {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Stored | null;
		return stored?.version === VERSION && Array.isArray(stored.saves) ? stored.saves.map(renamed) : [];
	} catch {
		// No storage, e.g. in a private window, or something else under the key
		return [];
	}
}

// The saved games, newest first
class SavesStore {
	list = $state.raw<SavedGame[]>(read());

	// Saves the game being played under the name: over the save with the id when given, as a new one otherwise.
	// False when the browser refuses, e.g. because its storage is full or switched off: nothing is saved then
	save(name: string, overwriteId?: string): boolean {
		const game = snapshot();
		const saved: SavedGame = {
			id: overwriteId ?? crypto.randomUUID(),
			name,
			savedAt: Date.now(),
			mapName: area(game.mapId).name,
			round: game.turns.round,
			game
		};
		return this.#write([saved, ...this.list.filter((s) => s.id !== saved.id)]);
	}

	// Puts the saved game in place of the one being played. Returns the id of its level, for the page to show
	// in its URL, or undefined when there is no such save
	load(id: string): string | undefined {
		const saved = this.list.find((s) => s.id === id);
		// A copy, so that playing on never changes what was saved
		return saved ? restore(structuredClone(saved.game)) : undefined;
	}

	remove(id: string): boolean {
		return this.#write(this.list.filter((s) => s.id !== id));
	}

	#write(saves: SavedGame[]): boolean {
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, saves } satisfies Stored));
		} catch {
			return false;
		}
		// Read back, so the list holds what is really in the storage and shares nothing with the game being played
		this.list = read();
		return true;
	}
}

export const savesStore = new SavesStore();
