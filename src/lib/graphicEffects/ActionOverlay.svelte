<script lang="ts">
	import { ACTION_ICONS, type CursorIcon } from './actionIcons';

	// The actions on offer for the thing under the mouse, as a row of icons just above it on the map

	let {
		actions,
		x,
		y,
		element = $bindable(),
		onleave
	}: {
		actions: { id: string; icon: CursorIcon; label: string; run: () => void }[];
		// Where the middle of the row's bottom edge goes, in pixels from the corner of the map as shown
		x: number;
		y: number;
		// The row itself, for telling whether the mouse is still near it
		element?: HTMLElement;
		onleave: (event: MouseEvent) => void;
	} = $props();
</script>

<div
	bind:this={element}
	class="paper absolute z-10 flex gap-0.5 overflow-visible p-0.5"
	style:left="{x}px"
	style:top="{y}px"
	style:transform="translate(-50%, -100%)"
	role="toolbar"
	aria-label="Actions on this"
	tabindex="-1"
	onmouseleave={onleave}
>
	{#each actions as { id, icon, label, run } (id)}
		<button class="icon-button !h-9 !w-9 !p-1.5" data-tooltip={label} aria-label={label} onclick={run}>
			<svg viewBox="0 0 24 24">{@html ACTION_ICONS[icon]}</svg>
		</button>
	{/each}
</div>
