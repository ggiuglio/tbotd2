<script lang="ts">
	import { isSquare } from '$lib/engine/geometry';
	import type { ElementEffect } from '$lib/state/effects.svelte';

	// A spell's element played over its area, whatever the spell: a cone or a square from the caster, or a circle
	// around where it lands or its target. Everything is drawn along the x axis from the apex of the area, then turned to face its way,
	// so the same drawing fills a narrow cone, a wide one or a full circle. Things are scattered over the area,
	// each flying out from the apex to its own spot, and clipped to the area so nothing spills past its range:
	//   fire      tongues of flame and embers rushing out, flickering, then dying down
	//   lightning jagged bolts forking out to the edge, flashing on and off
	//   ice       shards shooting out and stopping, frost crystals forming where they land
	//   wind      curling gusts and dust swirling outwards
	//   acid      globs spraying out and splashing, bubbles swelling and popping where they land
	//   sleep     a violet haze settling over the area, Zs drifting out and swaying, motes of dust twinkling

	let {
		effect,
		zoom
	}: {
		effect: ElementEffect;
		// How large the map is shown, 1 is full size
		zoom: number;
	} = $props();

	// An effect never changes once started (it is keyed by its id), so it is read once
	// svelte-ignore state_referenced_locally
	const { id, element, area, duration } = effect;
	// A square reaches its side away from the apex, and spreads half of it to each side
	const square = isSquare(area);
	const length = isSquare(area) ? area.side : area.length;
	const full = !isSquare(area) && area.angle >= 360;
	// Half the opening in radians: a little short of it for what is scattered, so it sits inside the edges.
	// For a square, the way to its far corners
	const half = isSquare(area) ? Math.atan2(0.5, 1) : full ? Math.PI : (area.angle * Math.PI) / 360;
	const spread = full ? Math.PI : half * 0.85;

	// The same scattering every time an effect is drawn, different from one effect to the next
	function random(seed: number): () => number {
		let a = seed * 2654435761;
		return () => {
			a = (a + 0x6d2b79f5) | 0;
			let t = Math.imul(a ^ (a >>> 15), 1 | a);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}
	const rand = random(id + 1);
	// The way the whole drawing is turned, in degrees: to set upright what must not turn with it
	const turned = (area.direction * 180) / Math.PI;

	function polar(radius: number, angle: number): string {
		return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
	}

	// The area itself, and a slightly larger one to clip to, so what reaches the edge is not cut too sharp
	function outline(reach: number): string {
		if (square) return `M0 ${-reach / 2} L${reach} ${-reach / 2} L${reach} ${reach / 2} L0 ${reach / 2} Z`;
		if (full) return `M${-reach} 0 A${reach} ${reach} 0 1 0 ${reach} 0 A${reach} ${reach} 0 1 0 ${-reach} 0 Z`;
		return `M0 0 L${polar(reach, -half)} A${reach} ${reach} 0 0 1 ${polar(reach, half)} Z`;
	}

	// How many things are scattered and how big each is, in map pixels, from the size of the area
	const surface = (square ? 1 : full ? Math.PI : half) * length * length;
	const count = Math.round(Math.min(40, Math.max(10, surface / 900)));
	const GROWTH: Record<typeof element, number> = { fire: 1.9, lightning: 1, ice: 1.1, wind: 1.3, acid: 1.3, sleep: 1.3 };
	const size = Math.min(28, Math.max(9, length * (full ? 0.3 : 0.14))) * GROWTH[element];

	// Something scattered over the area: the way it flies, how far from the apex it starts and ends up,
	// how big it is, how long it waits (ms) and lives (ms) of the effect, and a turn for those that spin
	type Mote = { angle: number; from: number; to: number; scale: number; delay: number; life: number; turn: number };

	function scatter(n: number, lateness: number, lifetime: number, reach = 1): Mote[] {
		return Array.from({ length: n }, (_, i) => {
			// Spread evenly by angle, jittered, and evenly over the surface by distance. Over a square,
			// evenly across it and anywhere along it
			let angle = -spread + ((i + rand()) / n) * spread * 2;
			let to = length * reach * (0.22 + 0.78 * Math.sqrt(rand()));
			if (square) {
				const along = length * reach * (0.1 + 0.9 * rand());
				const across = length * (-0.45 + (0.9 * (i + rand())) / n);
				angle = Math.atan2(across, along);
				to = Math.hypot(along, across);
			}
			return {
				angle: (angle * 180) / Math.PI,
				from: full ? to * 0.1 : Math.min(to * 0.12, 6),
				to,
				scale: (0.65 + rand() * 0.55) * (full ? 1 : 0.6 + (0.6 * to) / length),
				delay: rand() * lateness * duration,
				life: (lifetime * (0.8 + rand() * 0.4)) * duration,
				turn: (rand() * 2 - 1) * (full ? 40 : 10)
			};
		});
	}

	// A jagged bolt from the apex to near the edge, with a fork off its middle
	function bolt(angle: number): string {
		const steps = 6;
		const reach = length * (0.8 + rand() * 0.2);
		let path = 'M0 0';
		let fork = '';
		for (let i = 1; i <= steps; i++) {
			const r = (reach * i) / steps;
			// Sideways by up to so many map pixels, as an angle
			const off = i === steps ? 0 : ((rand() * 2 - 1) * 9) / r;
			path += ` L${polar(r, angle + off)}`;
			if (i === 3) {
				const side = rand() < 0.5 ? -1 : 1;
				fork = ` M${polar(r, angle + off)} L${polar(r + reach * 0.18, angle + off + side * 0.18)} L${polar(r + reach * 0.3, angle + off + side * 0.12)}`;
			}
		}
		return path + fork;
	}

	const motes =
		element === 'fire'
			? scatter(Math.round(count * 1.3), 0.4, 0.55)
			: element === 'ice'
				? scatter(Math.round(count * 0.8), 0.3, 0.7)
				: element === 'wind'
					? scatter(Math.round(count * 0.7), 0.45, 0.5)
					: element === 'acid'
						? scatter(count, 0.35, 0.6)
						: element === 'sleep'
							? scatter(Math.round(count * 0.6), 0.45, 0.55)
							: [];
	const specks =
		element === 'fire'
			? scatter(Math.round(count * 0.4), 0.5, 0.45, 1.05)
			: element === 'ice'
				? scatter(Math.round(count * 0.5), 0.35, 0.55)
				: element === 'wind'
					? scatter(Math.round(count * 0.6), 0.4, 0.5, 1.05)
					: element === 'acid'
						? scatter(Math.round(count * 0.7), 0.5, 0.4)
						: element === 'sleep'
							? scatter(count, 0.6, 0.4)
							: [];
	const boltCount = Math.max(3, Math.min(7, Math.round(count / 5)));
	const bolts =
		element === 'lightning'
			? Array.from({ length: boltCount }, (_, i) => ({
					d: bolt(-spread + ((i + 0.2 + rand() * 0.6) / boltCount) * spread * 2),
					delay: rand() * 0.35 * duration,
					life: 0.5 * duration
				}))
			: [];
</script>

<svg class="element {element}" width="1" height="1" aria-hidden="true">
	<defs>
		<clipPath id="spell-area-{id}">
			<path d={outline(length * 1.08)} />
		</clipPath>
	</defs>
	<g
		transform="translate({area.apex.x * zoom} {area.apex.y * zoom}) scale({zoom}) rotate({(area.direction * 180) /
			Math.PI})"
		style:--duration="{duration}ms"
	>
		<g clip-path="url(#spell-area-{id})">
			<!-- The area takes the colour of the element for a moment -->
			<path class="wash" d={outline(length)} />

			{#each bolts as { d, delay, life }}
				<g class="bolt" style:--delay="{delay}ms" style:--life="{life}ms">
					<path class="glow" {d} />
					<path class="core" {d} />
				</g>
			{/each}

			{#each motes as m}
				<g transform="rotate({m.angle})">
					<g
						class="mote"
						style:--from="{m.from}px"
						style:--to="{m.to}px"
						style:--scale={(m.scale * size) / 14}
						style:--turn="{m.turn}deg"
						style:--delay="{m.delay}ms"
						style:--life="{m.life}ms"
					>
						{#if element === 'fire'}
							<g class="flicker">
								<path
									class="outer"
									d="M-5 0 C-5 -4.5 -1 -6 2 -4 C4 -2.8 6 -2 10 -3 C7 0 6 3 2 4.5 C-1 6 -5 4.5 -5 0 Z"
								/>
								<path
									class="inner"
									d="M-2.5 0.5 C-2.5 -2 0 -2.8 2 -1.6 C3.5 -0.8 4.5 -0.5 6 -1 C4.5 1 3.5 2.4 1.5 2.8 C-0.5 3.2 -2.5 2.5 -2.5 0.5 Z"
								/>
							</g>
						{:else if element === 'ice'}
							<path class="shard" d="M-7 0 L0 -2.2 L9 0 L0 2.2 Z" />
							<path class="facet" d="M-4 0 L6 0" />
						{:else if element === 'wind'}
							<path class="gust under" d="M-12 1 C-5 0 1 -4 7 -2.5 C11 -1 10.5 3.5 7 3.8 C4.5 4 4 1.5 6 0.6" />
							<path class="gust" d="M-12 1 C-5 0 1 -4 7 -2.5 C11 -1 10.5 3.5 7 3.8 C4.5 4 4 1.5 6 0.6" />
						{:else if element === 'acid'}
							<!-- A glob with its drips trailing behind it -->
							<path class="glob" d="M-3 0 C-3 -4 2 -5.5 5.5 -3.5 C8.5 -1.8 8.5 1.8 5.5 3.5 C2 5.5 -3 4 -3 0 Z" />
							<circle class="glob" cx="-6.5" cy="1.2" r="1.6" />
							<circle class="glob" cx="-10" cy="-0.6" r="1" />
							<circle class="shine" cx="4" cy="-1.6" r="1.1" />
						{:else if element === 'sleep'}
							<!-- A Z, kept upright whichever way it drifts, swaying as it goes -->
							<g transform="rotate({-(m.angle + m.turn + turned)})">
								<g class="sway">
									<path class="zed under" d="M-4.5 -4.5 L4.5 -4.5 L-4.5 4.5 L4.5 4.5" />
									<path class="zed" d="M-4.5 -4.5 L4.5 -4.5 L-4.5 4.5 L4.5 4.5" />
								</g>
							</g>
						{/if}
					</g>
				</g>
			{/each}

			{#each specks as s}
				<g transform="rotate({s.angle})">
					{#if element === 'ice'}
						<!-- Frost forms where it is, and stays until the end -->
						<g transform="translate({s.to} 0) rotate({s.turn * 3})">
							<g class="frost" style:--scale={(s.scale * size) / 14} style:--delay="{s.delay}ms">
								<path d="M0 -5 L0 5 M-4.3 -2.5 L4.3 2.5 M-4.3 2.5 L4.3 -2.5 M-1.2 -3.8 L0 -2.6 L1.2 -3.8 M-1.2 3.8 L0 2.6 L1.2 3.8" />
							</g>
						</g>
					{:else if element === 'acid'}
						<!-- A bubble swells where the acid lies, and pops -->
						<g transform="translate({s.to} 0)">
							<g class="bubble" style:--scale={(s.scale * size) / 14} style:--delay="{s.delay}ms" style:--life="{s.life}ms">
								<circle r="4.2" />
								<circle class="shine" cx="-1.4" cy="-1.5" r="1" />
							</g>
						</g>
					{:else}
						<g
							class="speck"
							style:--from="{s.from}px"
							style:--to="{s.to}px"
							style:--scale={1}
							style:--turn="{s.turn}deg"
							style:--delay="{s.delay}ms"
							style:--life="{s.life}ms"
						>
							<circle r={element === 'fire' ? 1.6 : element === 'sleep' ? 1.8 : 1.2} />
						</g>
					{/if}
				</g>
			{/each}
		</g>
	</g>
</svg>

<style>
	.element {
		position: absolute;
		left: 0;
		top: 0;
		overflow: visible;
	}
	.element path,
	.element circle {
		vector-effect: non-scaling-stroke;
		stroke-linejoin: round;
		stroke-linecap: round;
	}

	/* The colour over the whole area: it comes up, holds, and goes */
	.wash {
		stroke: none;
		opacity: 0;
		animation: wash var(--duration) ease-out both;
	}
	@keyframes wash {
		0% {
			opacity: 0;
		}
		20% {
			opacity: var(--wash, 0.3);
		}
		65% {
			opacity: var(--wash, 0.3);
		}
		100% {
			opacity: 0;
		}
	}

	/* Each thing flies out from near the apex to its spot, turning a little, grows, holds and fades */
	.mote,
	.speck {
		opacity: 0;
		animation: fly var(--life) var(--ease, ease-out) var(--delay) both;
	}
	@keyframes fly {
		0% {
			opacity: 0;
			transform: rotate(0) translateX(var(--from)) scale(calc(var(--scale) * 0.3));
		}
		15% {
			opacity: 1;
		}
		60% {
			opacity: 1;
			transform: rotate(var(--turn)) translateX(var(--to)) scale(var(--scale));
		}
		100% {
			opacity: 0;
			transform: rotate(var(--turn)) translateX(var(--to)) scale(calc(var(--scale) * 0.7));
		}
	}

	/* Fire */
	.fire {
		--wash: 0.28;
	}
	.fire .wash {
		fill: #ff8a3d;
	}
	.fire .outer {
		fill: #ff6b2c;
		stroke: #2b2b3a;
		stroke-width: 1.2;
	}
	.fire .inner {
		fill: #ffe066;
	}
	.fire .speck circle {
		fill: #ffd43b;
		stroke: #2b2b3a;
		stroke-width: 0.8;
	}
	.flicker {
		animation: flicker 140ms ease-in-out infinite alternate;
	}
	@keyframes flicker {
		from {
			transform: scale(1, 1);
		}
		to {
			transform: scale(1.15, 0.8);
		}
	}

	/* Lightning: each bolt flashes, goes dark, flashes again and fades */
	.lightning {
		--wash: 0.35;
	}
	.lightning .wash {
		fill: #d0ebff;
		animation-name: flash-wash;
		animation-timing-function: linear;
	}
	@keyframes flash-wash {
		0%,
		100% {
			opacity: 0;
		}
		5% {
			opacity: 0.5;
		}
		15% {
			opacity: 0.1;
		}
		25% {
			opacity: 0.4;
		}
		60% {
			opacity: 0.15;
		}
	}
	.bolt {
		opacity: 0;
		animation: flash var(--life) steps(1) var(--delay) both;
	}
	.bolt path {
		fill: none;
	}
	.bolt .glow {
		stroke: #4dabf7;
		stroke-width: 6;
		stroke-opacity: 0.55;
	}
	.bolt .core {
		stroke: #ffffff;
		stroke-width: 2;
		filter: drop-shadow(0 0 1px #1c3d7a);
	}
	@keyframes flash {
		0% {
			opacity: 1;
		}
		15% {
			opacity: 0;
		}
		28% {
			opacity: 1;
		}
		55% {
			opacity: 0.6;
		}
		75% {
			opacity: 0.25;
		}
		100% {
			opacity: 0;
		}
	}

	/* Ice: shards shoot out and stop hard, frost creeps over the area */
	.ice {
		--wash: 0.35;
		--ease: cubic-bezier(0.1, 0.8, 0.2, 1);
	}
	.ice .wash {
		fill: #a5d8ff;
	}
	.ice .shard {
		fill: #f1f8ff;
		stroke: #1c7ed6;
		stroke-width: 1.2;
	}
	.ice .facet {
		fill: none;
		stroke: #1c7ed6;
		stroke-width: 0.6;
		stroke-opacity: 0.6;
	}
	.frost {
		opacity: 0;
		transform: scale(0);
		animation: frost var(--duration) ease-out var(--delay) both;
	}
	.frost path {
		fill: none;
		stroke: #1971c2;
		stroke-width: 1;
	}
	@keyframes frost {
		0% {
			opacity: 0;
			transform: scale(0);
		}
		25% {
			opacity: 0.9;
			transform: scale(var(--scale));
		}
		70% {
			opacity: 0.9;
		}
		100% {
			opacity: 0;
			transform: scale(var(--scale));
		}
	}

	/* Wind: gusts curl outwards, turning, and dust is blown along */
	.wind {
		--wash: 0.15;
		--ease: cubic-bezier(0.3, 0, 0.6, 1);
	}
	.wind .wash {
		fill: #e9ecef;
	}
	.wind .gust {
		fill: none;
		stroke: #ffffff;
		stroke-width: 2;
	}
	.wind .gust.under {
		stroke: #495057;
		stroke-width: 4;
		stroke-opacity: 0.55;
	}
	.wind .speck circle {
		fill: #868e96;
	}

	/* Acid: globs splash out, the area stains and bubbles, then it soaks away */
	.acid {
		--wash: 0.32;
		--ease: cubic-bezier(0.2, 0.7, 0.4, 1);
	}
	.acid .wash {
		fill: #94d82d;
	}
	.acid .glob {
		fill: #a9e34b;
		stroke: #2b4a12;
		stroke-width: 1.1;
	}
	.acid .shine {
		fill: #f4fce3;
		stroke: none;
	}
	.bubble {
		opacity: 0;
		transform: scale(0);
		animation: bubble var(--life) ease-in var(--delay) both;
	}
	.bubble circle:not(.shine) {
		fill: rgba(192, 235, 117, 0.7);
		stroke: #2b4a12;
		stroke-width: 1;
	}
	@keyframes bubble {
		0% {
			opacity: 0;
			transform: scale(0);
		}
		20% {
			opacity: 1;
			transform: scale(calc(var(--scale) * 0.5));
		}
		85% {
			opacity: 1;
			transform: scale(var(--scale));
		}
		100% {
			opacity: 0;
			transform: scale(calc(var(--scale) * 1.5));
		}
	}

	/* Sleep: a haze comes down slowly, Zs drift out and sway, dust twinkles */
	.sleep {
		--wash: 0.34;
		--ease: cubic-bezier(0.25, 0.1, 0.4, 1);
	}
	.sleep .wash {
		fill: #9775fa;
	}
	.sleep .zed {
		fill: none;
		stroke: #f3f0ff;
		stroke-width: 2;
	}
	.sleep .zed.under {
		stroke: #3b2a8c;
		stroke-width: 4.5;
	}
	.sway {
		animation: sway 520ms ease-in-out infinite alternate;
	}
	@keyframes sway {
		from {
			transform: rotate(-14deg);
		}
		to {
			transform: rotate(14deg);
		}
	}
	.sleep .speck circle {
		fill: #e5dbff;
		stroke: #5f3dc4;
		stroke-width: 0.7;
		animation: twinkle 300ms ease-in-out infinite alternate;
	}
	@keyframes twinkle {
		from {
			fill-opacity: 1;
		}
		to {
			fill-opacity: 0.25;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.flicker,
		.sway,
		.sleep .speck circle {
			animation: none;
		}
		.flicker {
			animation: none;
		}
		.mote,
		.speck {
			animation-name: fade;
			transform: rotate(var(--turn)) translateX(var(--to)) scale(var(--scale));
		}
		@keyframes fade {
			0%,
			100% {
				opacity: 0;
			}
			30%,
			70% {
				opacity: 1;
			}
		}
	}
</style>
