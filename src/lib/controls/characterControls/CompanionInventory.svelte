<script lang="ts">
	import type { Character } from '$lib/engine/types';
	import { handOver, handOverGold } from '$lib/rules/exchange';
	import { bodyItems } from '$lib/rules/loot';
	import { dragStore } from '$lib/state/drag.svelte';
	import { apply, game } from '$lib/state/game';
	import ItemPicture from './ItemPicture.svelte';

	// What another party member has, next to the inventory of the character being played, to exchange things:
	// items are taken with the buttons or dragged out to the inventory, and given by dragging them in from it
	// (or with the inventory's own Give buttons). Gold goes either way, as many coins as asked for
	let { companion, owner }: { companion: Character; owner: Character } = $props();

	let items = $derived(bodyItems(companion));
	let dragged = $derived(dragStore.current);
	let over = $state(false);
	let amount = $state(1);

	function dragOver(event: DragEvent) {
		if (dragged?.from !== 'inventory') return;
		event.preventDefault();
		over = true;
	}

	function drop(event: DragEvent) {
		event.preventDefault();
		over = false;
		if (dragged?.from === 'inventory') apply(handOver(game(), owner, companion.id, dragged.item.id, dragged.slot));
		dragStore.end();
	}
</script>

<section
	class="list min-h-48"
	class:over
	aria-label="Belongings of {companion.name}"
	ondragover={dragOver}
	ondragleave={() => (over = false)}
	ondrop={drop}
>
	<p class="mb-3 opacity-70">{companion.name}, {companion.description}</p>
	<p class="mb-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
		<span>Gold <strong>{companion.gold}</strong></span>
		<span class="flex items-baseline gap-3">
			<input class="amount" type="number" min="1" bind:value={amount} aria-label="Gold coins to move" />
			<button class="action" disabled={companion.gold <= 0} onclick={() => apply(handOverGold(game(), companion, owner.id, amount))}>
				Take
			</button>
			<button class="action" disabled={owner.gold <= 0} onclick={() => apply(handOverGold(game(), owner, companion.id, amount))}>
				Give
			</button>
		</span>
	</p>
	<ul class="space-y-1">
		{#each items as { item, slot } (item.id)}
			<li
				class="flex cursor-grab items-center justify-between gap-4"
				class:opacity-40={dragged?.item === item}
				draggable="true"
				ondragstart={(e) => {
					dragStore.start({ item, from: 'container' });
					// Firefox needs some data to start a drag
					e.dataTransfer?.setData('text/plain', item.id);
				}}
				ondragend={() => dragStore.end()}
			>
				<span>
					<ItemPicture {item} />
					{item.name}
					{#if item.quantity > 1}<span class="opacity-70">×{item.quantity}</span>{/if}
					{#if slot}<span class="text-sm opacity-60">equipped</span>{/if}
				</span>
				<span class="flex items-baseline gap-3">
					<button class="action" onclick={() => apply(handOver(game(), companion, owner.id, item.id, slot))}>Take</button>
					<span class="opacity-70">{Math.round(item.weight * item.quantity * 100) / 100} lb</span>
				</span>
			</li>
		{:else}
			<li class="opacity-40">Nothing</li>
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
	.amount {
		width: 4.5rem;
		border: 1px solid rgba(43, 43, 58, 0.3);
		border-radius: 6px;
		background: transparent;
		padding: 0 6px;
	}
	.list {
		border: 2px dashed transparent;
		border-radius: 12px;
		padding: 8px;
	}
	.over {
		border-color: rgba(31, 42, 92, 0.5);
		background: rgba(31, 42, 92, 0.05);
	}
</style>
