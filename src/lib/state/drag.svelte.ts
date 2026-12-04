import type { EquipmentSlot, Item } from '$lib/engine/types';

// An item being dragged between panels: from the character's inventory (with its slot when equipped)
// or from an open container
export type DraggedItem = { item: Item; from: 'inventory' | 'container'; slot?: EquipmentSlot };

class DragStore {
	current = $state.raw<DraggedItem | null>(null);

	start(dragged: DraggedItem) {
		this.current = dragged;
	}

	end() {
		this.current = null;
	}
}

export const dragStore = new DragStore();
