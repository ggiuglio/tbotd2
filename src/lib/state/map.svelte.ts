import type { GameMap } from '$lib/engine/types';
import { area, startArea } from '$lib/level/levels';

// The map being played: containers change as they are opened and emptied. See loadMap()
class MapStore {
	current = $state.raw<GameMap>(area(startArea()).map);
}

export const mapStore = new MapStore();
