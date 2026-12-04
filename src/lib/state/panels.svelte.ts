// Which panels are open around the map. The character sheet and an open container share the left side:
// opening one closes the other. Opening a container also opens the inventory on the right, to move items
class PanelsStore {
	#sheetOpen = $state(false);
	inventoryOpen = $state(false);
	// The object whose contents are shown, null when none is
	containerId = $state<string | null>(null);

	get sheetOpen() {
		return this.#sheetOpen;
	}

	set sheetOpen(open: boolean) {
		this.#sheetOpen = open;
		if (open) this.containerId = null;
	}

	openContainer(id: string) {
		this.containerId = id;
		this.#sheetOpen = false;
		this.inventoryOpen = true;
	}

	closeContainer() {
		this.containerId = null;
	}
}

export const panelsStore = new PanelsStore();
