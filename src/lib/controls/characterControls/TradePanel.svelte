<script lang="ts">
	import type { Character } from '$lib/engine/types';
	import { buy, declineOffer, goldToSpend, itemsForSale, sell } from '$lib/rules/trade';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { tradeStore } from '$lib/state/trade.svelte';
	import ItemPicture from './ItemPicture.svelte';

	// What an NPC has for sale, each with a Buy button, and its offer for an item the trader
	// put up for sale from the inventory. Buttons work only when the trader can act
	let { npc, trader, canAct }: { npc: Character; trader: Character; canAct: boolean } = $props();

	let items = $derived(itemsForSale(npc));
	let offer = $derived(tradeStore.offer);
	// The party pays together: the trader's own gold and the others'. Read off the store, to follow it as it changes
	let purse = $derived(charactersStore.current && goldToSpend(game(), trader));

	function accept() {
		if (!offer || !canAct) return;
		apply(sell(game(), trader, offer));
		tradeStore.offer = null;
	}

	function decline() {
		if (!offer) return;
		apply(declineOffer(game(), trader, offer));
		tradeStore.offer = null;
	}
</script>

<section aria-label="For sale">
	<p class="mb-1 opacity-70">{npc.name}, {npc.description}</p>
	<p class="mb-3 text-sm">
		<span class="opacity-60">Your gold</span>
		<strong>{trader.gold}</strong>
		{#if purse !== trader.gold}
			<span class="ml-3 opacity-60">The party's gold</span>
			<strong>{purse}</strong>
		{/if}
		<span class="ml-3 opacity-60">{npc.name}'s gold</span>
		<strong>{npc.gold}</strong>
	</p>

	{#if offer}
		<div class="offer mb-4">
			<p>
				{npc.name} offers <strong>{offer.gold}</strong> gold for {offer.item.name}
			</p>
			<div class="mt-1 flex gap-4">
				<button class="action" disabled={!canAct} onclick={accept}>Accept</button>
				<button class="action" onclick={decline}>Decline</button>
			</div>
		</div>
	{/if}

	<ul class="space-y-1">
		{#each items as item (item.id)}
			<li class="flex items-center justify-between gap-4">
				<span>
					<ItemPicture {item} />
					{item.name}
					{#if item.quantity > 1}<span class="opacity-70">×{item.quantity}</span>{/if}
				</span>
				<span class="flex items-baseline gap-3">
					<button
						class="action"
						disabled={!canAct || purse < item.price}
						onclick={() => apply(buy(game(), trader, npc, item.id))}
					>
						Buy
					</button>
					<span class="opacity-70">{item.price} gold</span>
				</span>
			</li>
		{:else}
			<li class="opacity-40">Nothing for sale</li>
		{/each}
	</ul>
</section>

<style>
	.action {
		font-size: 0.85rem;
		color: #8a3b12;
	}
	.action:hover:not(:disabled) {
		text-decoration: underline;
	}
	.action:disabled {
		opacity: 0.4;
	}

	.offer {
		border: 2px solid rgba(138, 59, 18, 0.5);
		border-radius: 12px 4px 10px 5px / 5px 10px 4px 12px;
		padding: 8px;
		background: #fdf8e8;
	}
</style>
