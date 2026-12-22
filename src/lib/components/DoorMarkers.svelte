<script lang="ts">
	import { SCENE_END } from '$lib/campaigns/types';
	import type { Door, GameMap, Point } from '$lib/engine/types';
	import { isRevealedAt } from '$lib/engine/sections';
	import { level } from '$lib/mocks/levels';
	import { PLACES } from '$lib/mocks/levels/waterdeep/places/place';

	// A button over every door that leads to another level, so they can be found and gone through at a click:
	// a door for going into a place, an arrow pointing off the edge for a way on into the next part of the map.
	// They keep their size whatever the zoom; laid over the canvas, the space between them lets the clicks through

	let {
		map,
		zoom,
		disabled,
		onenter
	}: {
		map: GameMap;
		// How large the map is shown, 1 is full size
		zoom: number;
		// When the party cannot act, e.g. on an NPC's turn or during a walk
		disabled: boolean;
		onenter: (door: Door) => void;
	} = $props();

	// The side of a button, in pixels on the screen
	const SIZE = 34;
	// How far on each side of a door to look for a revealed section, in map pixels: a door is on the edge of one
	const SIDE = 12;

	type Marker = { door: Door; x: number; y: number; angle: number; label: string };

	let markers = $derived(
		map.doors.filter((d) => d.leadsTo && d.state !== 'locked' && revealed(d)).map((door): Marker => {
			const mid = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 };
			const name = destination(door);
			// Kept whole inside the map: a way on lies on its very edge
			const half = SIZE / 2 + 2;
			return {
				door,
				x: clamp(mid.x * zoom, half, map.width * zoom - half),
				y: clamp(mid.y * zoom, half, map.height * zoom - half),
				angle: door.passage ? edgeAngle(mid) : 0,
				label: door.leadsTo === SCENE_END ? 'Leave' : door.passage ? `Go on to ${name}` : `Enter ${name}`
			};
		})
	);

	// The place the door is of, by its own name, e.g. the Drunken Calf rather than its level, which has the crypt too;
	// else the level it leads to
	function destination(door: Door): string {
		if (door.leadsTo === SCENE_END) return '';
		return PLACES.find((p) => p.door.id === door.id)?.name ?? level(door.leadsTo!).name;
	}

	function clamp(value: number, min: number, max: number): number {
		return Math.max(min, Math.min(max, value));
	}

	// Shown when the section on either side of it is
	function revealed(door: Door): boolean {
		const dx = door.to.x - door.from.x;
		const dy = door.to.y - door.from.y;
		const length = Math.hypot(dx, dy) || 1;
		const normal = { x: (-dy / length) * SIDE, y: (dx / length) * SIDE };
		const mid = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 };
		return (
			isRevealedAt(map, { x: mid.x + normal.x, y: mid.y + normal.y }) ||
			isRevealedAt(map, { x: mid.x - normal.x, y: mid.y - normal.y })
		);
	}

	// The way a way on goes, in degrees clockwise from east: towards the edge of the map nearest to it
	function edgeAngle({ x, y }: Point): number {
		const distances = [
			{ angle: 0, d: map.width - x },
			{ angle: 90, d: map.height - y },
			{ angle: 180, d: x },
			{ angle: 270, d: y }
		];
		return distances.reduce((a, b) => (b.d < a.d ? b : a)).angle;
	}
</script>

{#each markers as { door, x, y, angle, label } (door.id)}
	<button
		class="marker pointer-events-auto absolute z-[5] flex items-center justify-center"
		class:passage={door.passage}
		style:left="{x}px"
		style:top="{y}px"
		style:width="{SIZE}px"
		style:height="{SIZE}px"
		data-tooltip={label}
		aria-label={label}
		{disabled}
		onclick={(event) => {
			event.stopPropagation();
			onenter(door);
		}}
	>
		<svg viewBox="0 0 24 24" width="22" height="22" style:transform="rotate({angle}deg)">
			{#if door.passage}
				<!-- A double chevron, pointing east before it is turned -->
				<path d="M6 6l6 6-6 6M13 6l6 6-6 6" />
			{:else}
				<!-- A door ajar in its frame, with its handle -->
				<path d="M4 21h16" />
				<path d="M6 21V3h12v18" />
				<path d="M6 3l7 2v16" />
				<circle cx="11" cy="13" r="0.8" fill="currentColor" />
			{/if}
		</svg>
	</button>
{/each}

<style>
	.marker {
		transform: translate(-50%, -50%);
		color: #fdf8e8;
		background: #8a3b12;
		border: 2px solid #fdf8e8;
		border-radius: 50%;
		box-shadow: 0 2px 4px rgba(43, 43, 58, 0.35);
		cursor: pointer;
		transition: transform 0.1s;
	}
	.marker.passage {
		background: #1f2a5c;
	}
	.marker:hover:not(:disabled) {
		transform: translate(-50%, -50%) scale(1.15);
	}
	.marker:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}
	.marker svg {
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* The name of where it leads, above it on hover */
	.marker[data-tooltip]:hover::after,
	.marker[data-tooltip]:focus-visible::after {
		content: attr(data-tooltip);
		position: absolute;
		bottom: calc(100% + 6px);
		left: 50%;
		transform: translateX(-50%);
		white-space: nowrap;
		padding: 2px 8px;
		font-size: 13px;
		color: #2b2b3a;
		background: #fdf8e8;
		border: 1.5px solid #2b2b3a;
		border-radius: 6px;
		pointer-events: none;
	}
</style>
