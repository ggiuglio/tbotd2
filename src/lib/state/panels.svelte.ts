import { tradeStore } from './trade.svelte';

// Which panels are open around the map. The character sheet, the spellbook, an open container, a searched body,
// a trade and what another party member has share the left side: opening one closes the others. Opening a container, a body,
// a trade or a companion's things also opens the inventory on the right, to move, take, sell or give items
class PanelsStore {
	#sheetOpen = $state(false);
	#spellbookOpen = $state(false);
	inventoryOpen = $state(false);
	// The object whose contents are shown, null when none is
	containerId = $state<string | null>(null);
	// The dead character whose belongings are shown, null when none is
	bodyId = $state<string | null>(null);
	// The other party member whose things are shown, to exchange with, null when none is
	companionId = $state<string | null>(null);

	get sheetOpen() {
		return this.#sheetOpen;
	}

	set sheetOpen(open: boolean) {
		this.#sheetOpen = open;
		if (open) {
			this.#spellbookOpen = false;
			this.containerId = null;
			this.bodyId = null;
			this.companionId = null;
			tradeStore.close();
		}
	}

	get spellbookOpen() {
		return this.#spellbookOpen;
	}

	set spellbookOpen(open: boolean) {
		this.#spellbookOpen = open;
		if (open) {
			this.#sheetOpen = false;
			this.containerId = null;
			this.bodyId = null;
			this.companionId = null;
			tradeStore.close();
		}
	}

	openContainer(id: string) {
		tradeStore.close();
		this.bodyId = null;
		this.companionId = null;
		this.containerId = id;
		this.#sheetOpen = false;
		this.#spellbookOpen = false;
		this.inventoryOpen = true;
	}

	closeContainer() {
		this.containerId = null;
	}

	openTrade(npcId: string) {
		this.containerId = null;
		this.bodyId = null;
		this.companionId = null;
		this.#sheetOpen = false;
		this.#spellbookOpen = false;
		this.inventoryOpen = true;
		tradeStore.open(npcId);
	}

	openBody(id: string) {
		tradeStore.close();
		this.containerId = null;
		this.companionId = null;
		this.bodyId = id;
		this.#sheetOpen = false;
		this.#spellbookOpen = false;
		this.inventoryOpen = true;
	}

	closeBody() {
		this.bodyId = null;
	}

	openCompanion(id: string) {
		tradeStore.close();
		this.containerId = null;
		this.bodyId = null;
		this.companionId = id;
		this.#sheetOpen = false;
		this.#spellbookOpen = false;
		this.inventoryOpen = true;
	}

	closeCompanion() {
		this.companionId = null;
	}

	closeTrade() {
		tradeStore.close();
	}
}

export const panelsStore = new PanelsStore();
