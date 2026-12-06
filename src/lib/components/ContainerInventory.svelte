<script lang="ts">
	import type { Character, MapObject } from '$lib/engine/types';
	import { putItem, takeItem } from '$lib/rules/objects';
	import { dragStore } from '$lib/state/drag.svelte';
	import ItemPicture from './ItemPicture.svelte';
	import { apply, game } from '$lib/state/game';

	// An open container's contents: items drag out to the character's inventory (which takes them),
	// and in from it
	let { container, owner }: { container: MapObject; owner: Character } = $props();

	let over = $state(false);
	let dragged = $derived(dragStore.current);

	function dragOver(event: DragEvent) {
		if (dragged?.from !== 'inventory') return;
		event.preventDefault();
		over = true;
	}

	function drop(event: DragEvent) {
		event.preventDefault();
		over = false;
		if (dragged?.from === 'inventory') {
			apply(putItem(game(), owner, container.id, dragged.item, dragged.slot));
		}
		dragStore.end();
	}
</script>

<section
	class="list min-h-48"
	class:over
	aria-label="Contents"
	ondragover={dragOver}
	ondragleave={() => (over = false)}
	ondrop={drop}
>
	<p class="mb-3 opacity-70">{container.description}</p>
	<ul class="space-y-1">
		{#each container.contents ?? [] as item (item.id)}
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
				</span>
				<span class="flex items-baseline gap-3">
					<button class="action" onclick={() => apply(takeItem(game(), owner, container.id, item.id))}>
						Take
					</button>
					<span class="opacity-70">{Math.round(item.weight * item.quantity * 100) / 100} lb</span>
				</span>
			</li>
		{:else}
			<li class="opacity-40">Empty</li>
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
