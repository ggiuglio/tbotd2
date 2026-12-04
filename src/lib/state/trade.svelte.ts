import type { Offer } from '$lib/rules/trade';

// The commerce under way: the NPC traded with, and its offer for an item waiting for an answer
class TradeStore {
	npcId = $state<string | null>(null);
	offer = $state.raw<Offer | null>(null);

	open(npcId: string) {
		this.npcId = npcId;
		this.offer = null;
	}

	close() {
		this.npcId = null;
		this.offer = null;
	}
}

export const tradeStore = new TradeStore();
