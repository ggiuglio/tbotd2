import type { GameMap } from '$lib/engine/types';
import { DEFAULT_LEVEL, level } from '$lib/mocks/levels';

// The map being played: containers change as they are opened and emptied. See loadLevel()
class MapStore {
	current = $state.raw<GameMap>(level(DEFAULT_LEVEL).map);
}

export const mapStore = new MapStore();
