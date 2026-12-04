import { tradeStore } from './trade.svelte';

// Which panels are open around the map. The character sheet, an open container, a searched body and
// a trade share the left side: opening one closes the others. Opening a container, a body or a trade
// also opens the inventory on the right, to move, take or sell items
class PanelsStore {
	#sheetOpen = $state(false);
	inventoryOpen = $state(false);
	// The object whose contents are shown, null when none is
	containerId = $state<string | null>(null);
	// The dead character whose belongings are shown, null when none is
	bodyId = $state<string | null>(null);

	get sheetOpen() {
		return this.#sheetOpen;
	}

	set sheetOpen(open: boolean) {
		this.#sheetOpen = open;
		if (open) {
			this.containerId = null;
			this.bodyId = null;
			tradeStore.close();
		}
	}

	openContainer(id: string) {
		tradeStore.close();
		this.bodyId = null;
		this.containerId = id;
		this.#sheetOpen = false;
		this.inventoryOpen = true;
	}

	closeContainer() {
		this.containerId = null;
	}

	openTrade(npcId: string) {
		this.containerId = null;
		this.bodyId = null;
		this.#sheetOpen = false;
		this.inventoryOpen = true;
		tradeStore.open(npcId);
	}

	openBody(id: string) {
		tradeStore.close();
		this.containerId = null;
		this.bodyId = id;
		this.#sheetOpen = false;
		this.inventoryOpen = true;
	}

	closeBody() {
		this.bodyId = null;
	}

	closeTrade() {
		tradeStore.close();
	}
}

export const panelsStore = new PanelsStore();
