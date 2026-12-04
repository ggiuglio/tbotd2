import { tradeStore } from './trade.svelte';

// Which panels are open around the map. The character sheet, an open container and a trade share the
// left side: opening one closes the others. Opening a container or a trade also opens the inventory
// on the right, to move or sell items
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
		if (open) {
			this.containerId = null;
			tradeStore.close();
		}
	}

	openContainer(id: string) {
		tradeStore.close();
		this.containerId = id;
		this.#sheetOpen = false;
		this.inventoryOpen = true;
	}

	closeContainer() {
		this.containerId = null;
	}

	openTrade(npcId: string) {
		this.containerId = null;
		this.#sheetOpen = false;
		this.inventoryOpen = true;
		tradeStore.open(npcId);
	}

	closeTrade() {
		tradeStore.close();
	}
}

export const panelsStore = new PanelsStore();
