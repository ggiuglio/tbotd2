<script lang="ts">
	import { level } from '$lib/mocks/levels';
	import { WATERDEEP, placeLevels, waterdeepTile } from '$lib/mocks/levels/waterdeep';
	import { PLACES, levelOf } from '$lib/mocks/levels/waterdeep/places/place';
	import names from '$lib/mocks/levels/waterdeep/names.json';
	import { charactersStore } from '$lib/state/characters.svelte';

	// Where the party is in Waterdeep: the city, the tile being played marked on it, and a dot for each member of
	// the party where they stand. Zoomed in, it follows the party and writes the names of the streets, and marks the
	// places the party can go into. Only on the levels of Waterdeep: the tiles of the city and the places in it, where
	// the party is shown at the place's door
	let { levelId }: { levelId: string } = $props();

	const WIDTH = WATERDEEP.cols * WATERDEEP.tileWidth;
	const HEIGHT = WATERDEEP.rows * WATERDEEP.tileHeight;
	const PANEL_WIDTH = 170;
	// As tall as the window leaves room for above the console, between 120 and 260
	let windowHeight = $state(800);
	let PANEL_HEIGHT = $derived(Math.max(120, Math.min(260, windowHeight - 340)));
	// From the whole city to a few streets around the party
	const ZOOMS = [1, 2, 4, 8, 16];
	// From this zoom the names of the streets are written; the places are marked from the one before
	const NAMES_FROM = 4;
	const PLACES_FROM = 2;

	// The places with a level, that is with a door in the city
	const places = PLACES.filter((p) => p.level || Object.hasOwn(placeLevels, p.id));
	// The place the party is in, if it is in one
	let inside = $derived(places.find((p) => levelOf(p) === levelId));
	let tile = $derived(waterdeepTile(inside ? inside.tile : levelId));
	let name = $derived(level(levelId).name);
	let zoomIndex = $state(0);
	let zoom = $derived(ZOOMS[zoomIndex]);

	// The party, alive or dead, in the coordinates of the whole city
	let members = $derived(
		tile
			? charactersStore.party.map((member) => ({
					id: member.id,
					dead: member.dead,
					x: inside ? inside.city.x : tile.col * WATERDEEP.tileWidth + member.position.x,
					y: inside ? inside.city.y : tile.row * WATERDEEP.tileHeight + member.position.y
				}))
			: []
	);

	// What is in view: the whole city at first, then a part of it the shape of the panel, around the party,
	// kept inside the city
	let view = $derived.by(() => {
		if (zoom === 1) {
			// The whole city, fitted in the panel
			const scale = Math.max(WIDTH / PANEL_WIDTH, HEIGHT / PANEL_HEIGHT);
			const w = PANEL_WIDTH * scale;
			const h = PANEL_HEIGHT * scale;
			return { x: (WIDTH - w) / 2, y: (HEIGHT - h) / 2, w, h };
		}
		const h = HEIGHT / zoom;
		const w = (h * PANEL_WIDTH) / PANEL_HEIGHT;
		const alive = members.filter((m) => !m.dead);
		const around = alive.length ? alive : members;
		const cx = around.length ? around.reduce((sum, m) => sum + m.x, 0) / around.length : WIDTH / 2;
		const cy = around.length ? around.reduce((sum, m) => sum + m.y, 0) / around.length : HEIGHT / 2;
		const clamp = (v: number, size: number, max: number) => Math.min(Math.max(v - size / 2, 0), Math.max(0, max - size));
		return { x: clamp(cx, w, WIDTH), y: clamp(cy, h, HEIGHT), w, h };
	});
	// Map pixels per pixel of the panel, to keep lines, dots and letters the same size on screen at any zoom
	let unit = $derived(view.h / PANEL_HEIGHT);
	let shownNames = $derived(
		zoom >= NAMES_FROM
			? names.filter(
					(n) => n.x > view.x - 2000 && n.x < view.x + view.w + 2000 && n.y > view.y - 2000 && n.y < view.y + view.h + 2000
				)
			: []
	);

	let shownPlaces = $derived(
		zoom >= PLACES_FROM
			? places.filter(
					(p) => p.city.x > view.x - 500 && p.city.x < view.x + view.w + 500 && p.city.y > view.y - 500 && p.city.y < view.y + view.h + 500
				)
			: []
	);

	function zoomBy(step: 1 | -1) {
		zoomIndex = Math.min(ZOOMS.length - 1, Math.max(0, zoomIndex + step));
	}

	// The wheel over the minimap zooms it, and does not scroll the page. Listened to by hand: only a listener
	// that is not passive can stop the scrolling
	let picture = $state<SVGSVGElement>();
	$effect(() => {
		if (!picture) return;
		const onwheel = (event: WheelEvent) => {
			event.preventDefault();
			zoomBy(event.deltaY < 0 ? 1 : -1);
		};
		picture.addEventListener('wheel', onwheel, { passive: false });
		return () => picture?.removeEventListener('wheel', onwheel);
	});
</script>

<svelte:window bind:innerHeight={windowHeight} />

{#if tile}
	<!-- Placed by the page, in the top right corner -->
	<section class="paper ink pointer-events-auto flex shrink-0 flex-col gap-1 p-2" aria-label="Map of the city">
		<div class="flex items-center justify-between gap-2" style:width="{PANEL_WIDTH}px">
			<span class="text-xs leading-tight">{name}</span>
			<span class="flex shrink-0 gap-1">
				<button
					type="button"
					class="zoom"
					aria-label="Zoom the map of the city out"
					disabled={zoomIndex === 0}
					onclick={() => zoomBy(-1)}>−</button
				>
				<button
					type="button"
					class="zoom"
					aria-label="Zoom the map of the city in"
					disabled={zoomIndex === ZOOMS.length - 1}
					onclick={() => zoomBy(1)}>+</button
				>
			</span>
		</div>
		<svg
			viewBox="{view.x} {view.y} {view.w} {view.h}"
			width={PANEL_WIDTH}
			height={PANEL_HEIGHT}
			role="img"
			aria-label="The city, with the party on it"
			bind:this={picture}
		>
			<rect x="0" y="0" width={WIDTH} height={HEIGHT} fill="#f6f3ec" />
			<image href={WATERDEEP.overview} x="0" y="0" width={WIDTH} height={HEIGHT} />
			<!-- The tile being played, the rest of the city a little faded -->
			<path
				fill="#2b2b3a"
				fill-opacity="0.15"
				fill-rule="evenodd"
				d="M0 0H{WIDTH}V{HEIGHT}H0Z M{tile.col * WATERDEEP.tileWidth} {tile.row * WATERDEEP.tileHeight}h{WATERDEEP.tileWidth}v{WATERDEEP.tileHeight}h{-WATERDEEP.tileWidth}Z"
			/>
			<rect
				x={tile.col * WATERDEEP.tileWidth}
				y={tile.row * WATERDEEP.tileHeight}
				width={WATERDEEP.tileWidth}
				height={WATERDEEP.tileHeight}
				fill="none"
				stroke="#c0392b"
				stroke-width={2 * unit}
			/>
			{#each shownNames as n, i (i)}
				<text
					x={n.x}
					y={n.y}
					transform="rotate({n.angle} {n.x} {n.y})"
					font-size={8 * unit}
					text-anchor="middle"
					dominant-baseline="central"
					fill="#2b2b3a"
					stroke="#fdf8e8"
					stroke-width={2 * unit}
					paint-order="stroke">{n.text}</text
				>
			{/each}
			<!-- The places, a square at the door, named when zoomed in further -->
			{#each shownPlaces as p (p.id)}
				<rect
					x={p.city.x - 3 * unit}
					y={p.city.y - 3 * unit}
					width={6 * unit}
					height={6 * unit}
					fill="#8b1e1e"
					stroke="#fdf8e8"
					stroke-width={unit}
				/>
				{#if zoom >= NAMES_FROM}
					<text
						x={p.city.x}
						y={p.city.y + 8 * unit}
						font-size={8 * unit}
						font-weight="700"
						text-anchor="middle"
						dominant-baseline="hanging"
						fill="#8b1e1e"
						stroke="#fdf8e8"
						stroke-width={2 * unit}
						paint-order="stroke">{p.name}</text
					>
				{/if}
			{/each}
			{#each members as member (member.id)}
				<circle
					cx={member.x}
					cy={member.y}
					r={3.5 * unit}
					fill={member.dead ? '#7f7f7f' : '#1e88e5'}
					stroke="#fdf8e8"
					stroke-width={unit}
				/>
			{/each}
		</svg>
	</section>
{/if}

<style>
	.zoom {
		width: 1.5rem;
		height: 1.5rem;
		line-height: 1;
		border: 1.5px solid #2b2b3a;
		border-radius: 0.4rem;
		background: #fdf8e8;
	}
	.zoom:disabled {
		opacity: 0.35;
	}
</style>
