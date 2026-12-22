<script lang="ts">
	import type { Item } from '$lib/engine/types';

	// The pencil sketch of an item, by its id: static/items/<id>.svg, drawn by scripts/draw-items.mjs.
	// An item with no picture shows nothing
	let { item, size = 30 }: { item: Item; size?: number } = $props();

	// The id of the item whose picture failed to load
	let missing = $state<string | null>(null);
</script>

{#if missing !== item.id}
	<img
		class="inline-block shrink-0 align-middle"
		src="/items/{item.id}.svg"
		alt=""
		width={size}
		height={size}
		draggable="false"
		onerror={() => (missing = item.id)}
	/>
{/if}
