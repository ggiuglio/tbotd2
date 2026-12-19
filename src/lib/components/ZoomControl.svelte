<script lang="ts">
	// The zoom of the map: out, back to full size, in. The page does the zooming
	let {
		zoom,
		min,
		max,
		onzoom,
		onreset
	}: {
		// 1 is full size
		zoom: number;
		min: number;
		max: number;
		// One step in (1) or out (-1)
		onzoom: (direction: 1 | -1) => void;
		onreset: () => void;
	} = $props();
</script>

<!-- Placed by the page, in the bottom left corner of the window -->
<nav class="paper flex shrink-0 items-center overflow-visible px-1" aria-label="Map zoom">
	<button
		class="icon-button"
		data-tooltip="Zoom out"
		aria-label="Zoom out"
		disabled={zoom <= min}
		onclick={() => onzoom(-1)}
	>
		<!-- Magnifying glass with a minus -->
		<svg viewBox="0 0 24 24">
			<circle cx="10.5" cy="10.5" r="6.5" />
			<path d="M15.5 15.5L21 21" />
			<path d="M7.5 10.5h6" />
		</svg>
	</button>
	<button class="level" title="Back to full size" aria-label="Zoom {Math.round(zoom * 100)}%, back to full size" onclick={onreset}>
		{Math.round(zoom * 100)}%
	</button>
	<button
		class="icon-button"
		data-tooltip="Zoom in"
		aria-label="Zoom in"
		disabled={zoom >= max}
		onclick={() => onzoom(1)}
	>
		<!-- Magnifying glass with a plus -->
		<svg viewBox="0 0 24 24">
			<circle cx="10.5" cy="10.5" r="6.5" />
			<path d="M15.5 15.5L21 21" />
			<path d="M7.5 10.5h6M10.5 7.5v6" />
		</svg>
	</button>
</nav>

<style>
	.level {
		width: 3.2rem;
		padding: 4px 0;
		font-size: 0.9rem;
		text-align: center;
		color: #1f2a5c;
		border-radius: 8px;
	}
	.level:hover {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
