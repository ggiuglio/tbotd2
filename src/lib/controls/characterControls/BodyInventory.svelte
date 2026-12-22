<script lang="ts">
	import type { Character } from '$lib/engine/types';
	import { bodyItems, takeFromBody, takeGold } from '$lib/rules/loot';
	import { dragStore } from '$lib/state/drag.svelte';
	import ItemPicture from './ItemPicture.svelte';
	import { apply, game } from '$lib/state/game';

	// What a searched body has on it: items drag out to the looter's inventory (which takes them),
	// or are taken with the buttons. Nothing goes back onto the body
	let { body, looter }: { body: Character; looter: Character } = $props();

	let items = $derived(bodyItems(body));
	let dragged = $derived(dragStore.current);
</script>

<section aria-label="Belongings">
	<p class="mb-3 opacity-70">{body.name}, {body.description}, dead</p>
	{#if body.gold > 0}
		<p class="mb-3 flex justify-between gap-4">
			<span>Gold <strong>{body.gold}</strong></span>
			<button class="action" onclick={() => apply(takeGold(game(), looter, body.id))}>Take</button>
		</p>
	{/if}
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
					{#if slot}<span class="text-sm opacity-60">worn</span>{/if}
				</span>
				<span class="flex items-baseline gap-3">
					<button class="action" onclick={() => apply(takeFromBody(game(), looter, body.id, item.id))}>
						Take
					</button>
					<span class="opacity-70">{Math.round(item.weight * item.quantity * 100) / 100} lb</span>
				</span>
			</li>
		{:else}
			{#if body.gold <= 0}<li class="opacity-40">Nothing</li>{/if}
		{/each}
	</ul>
</section>

<style>
	.action {
		font-size: 0.85rem;
		color: #8a3b12;
	}
	.action:hover {
		text-decoration: underline;
	}
</style>
