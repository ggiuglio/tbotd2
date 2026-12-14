<script lang="ts">
	import { distance } from '$lib/engine/geometry';
	import { effectsStore, MISSILE_BURST, type MapEffect } from '$lib/state/effects.svelte';

	// The animations played over the map, see effectsStore: laid over the canvas, they follow its zoom
	// and let the clicks through. A sword slashes down across its target, a spear pokes it from the attacker's
	// side, a hammer smashes down on it, an arrow flies to it from the attacker. A miss is fainter, and leaves no mark

	let {
		zoom
	}: {
		// How large the map is shown, 1 is full size
		zoom: number;
	} = $props();

	// The picture of a blow is a square this many times as wide as the target, so the weapon comes in from outside it
	const SPREAD = 2.6;

	// The slash sits this many of the target's radiuses lower than its middle, so the blade ends its fall on the target
	const SLASH_DROP = 0.6;

	// An arrow, in map pixels
	const ARROW_LENGTH = 34;
	const ARROW_WIDTH = 9;
	// A miss flies wide by these degrees, and on past the target by this many of its radiuses
	const MISS_ANGLE = 7;
	const MISS_PAST = 2.5;

	// A spell's dart and the burst where it lands, in map pixels
	const MISSILE_LENGTH = 40;
	const MISSILE_WIDTH = 16;
	const MISSILE_BURST_SIZE = 44;

	// A point of a drawing made around its origin: so far from it, at the angle in radians
	function polar(radius: number, angle: number): string {
		return `${(radius * Math.cos(angle)).toFixed(1)} ${(radius * Math.sin(angle)).toFixed(1)}`;
	}

	// The outline of a fan of flames, as an SVG path: it leaves the origin along the x axis and opens by the angle
	// in degrees. Each reach is a tongue of flame and how far it gets, as a part of the length: the tongues bulge
	// on one side and curl over at the tip, leaning one way then the other
	function flames(length: number, angle: number, reaches: number[]): string {
		const half = (angle * Math.PI) / 360;
		const count = reaches.length;
		const step = (2 * half) / count;
		// The dip before the tongue: shallow next to a short one
		const foot = (i: number) =>
			length * Math.min(reaches[Math.max(0, i - 1)], reaches[Math.min(count - 1, i)]) * 0.58;
		let path = `M0 0 Q${polar(foot(0) * 0.55, -half - 0.07)} ${polar(foot(0), -half)}`;
		for (let i = 0; i < count; i++) {
			const from = -half + i * step;
			const lean = i % 2 === 0 ? 1 : -1;
			const tip = length * reaches[i];
			const middle = from + step * (0.5 + lean * 0.12);
			const before = foot(i);
			const after = foot(i + 1);
			path +=
				` C${polar(before + (tip - before) * 0.5, from - step * 0.12)}` +
				` ${polar(tip * 0.9, middle - lean * step * 0.38)} ${polar(tip, middle + lean * step * 0.2)}`;
			path +=
				` C${polar(tip * 0.8, middle + lean * step * 0.02)}` +
				` ${polar(after + (tip - after) * 0.35, from + step * 1.12)} ${polar(after, from + step)}`;
		}
		return `${path} Q${polar(foot(count) * 0.55, half + 0.07)} 0 0 Z`;
	}

	// Wavy pencil strokes near the hand, along the fan
	function streaks(length: number, angle: number): string {
		const half = (angle * Math.PI) / 360;
		return [-0.62, -0.2, 0.18, 0.6]
			.map((turn, i) => {
				const at = half * turn;
				const from = length * (0.16 + 0.05 * (i % 2));
				return (
					`M${polar(from, at)} Q${polar(from + length * 0.14, at + 0.07)} ` +
					`${polar(from + length * 0.3, at - 0.03)}`
				);
			})
			.join(' ');
	}

	// The flames waver between two drawings: how far the tongues of each get, outside and inside
	const FLICKER = [
		{ outer: [0.8, 0.98, 0.86, 1, 0.9, 0.78], inner: [0.5, 0.64, 0.56, 0.48] },
		{ outer: [0.9, 0.82, 1, 0.84, 0.98, 0.86], inner: [0.58, 0.5, 0.62, 0.54] }
	];

	// Sparks thrown past the flames: where each is, as a part of half the angle and of the length
	const SPARKS = [
		[-0.7, 1.02],
		[-0.1, 1.1],
		[0.45, 1.06],
		[0.85, 0.95]
	];

	function sparkAt(length: number, angle: number, [turn, reach]: number[]): { x: number; y: number } {
		const at = ((angle * Math.PI) / 360) * turn;
		return { x: length * reach * Math.cos(at), y: length * reach * Math.sin(at) };
	}

	// The square over the target, on the page
	function box(effect: MapEffect): { left: number; top: number; size: number } {
		const size = effect.radius * 2 * SPREAD * zoom;
		return { left: effect.center.x * zoom - size / 2, top: effect.center.y * zoom - size / 2, size };
	}

	// How far the tip of an arrow travels from the attacker's center, on the page: from its edge
	// to the middle of the target, or past it on a miss
	function flight(effect: MapEffect): { start: number; end: number } {
		const far = distance(effect.from, effect.center);
		return {
			start: Math.min(far, effect.fromRadius + ARROW_LENGTH) * zoom,
			end: (effect.hit ? far : far + effect.radius * MISS_PAST) * zoom
		};
	}
</script>

<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
	<!-- A spell's flames, drawn in ink like the weapons: tongues of fire fanning out of the caster's hand
	     to the end of the cone, curling at the tip, with smaller ones inside them and sparks beyond.
	     They burst out, waver between two drawings, and die down -->
	{#each effectsStore.fires as fire (fire.id)}
		{@const length = fire.cone.length * zoom}
		<svg class="flames" width="1" height="1">
			<g
				transform="translate({fire.cone.apex.x * zoom} {fire.cone.apex.y * zoom}) rotate({(fire.cone.direction * 180) /
					Math.PI})"
			>
				<g class="burn" style:--duration="{fire.duration}ms">
					{#each FLICKER as { outer, inner }, frame}
						<g class="flicker" class:other={frame === 1}>
							<path class="steel" d={flames(length, fire.cone.angle, outer)} />
							<path class="steel" d={flames(length, fire.cone.angle * 0.66, inner)} />
						</g>
					{/each}
					<path class="line" d={streaks(length, fire.cone.angle * 0.66)} />
					{#each SPARKS as spark}
						{@const { x, y } = sparkAt(length, fire.cone.angle, spark)}
						<circle class="steel spark" cx={x} cy={y} r={2.2 * zoom} />
					{/each}
				</g>
			</g>
		</svg>
	{/each}
	<!-- A spell's dart: a glowing bolt slides along the line from the caster to the target, its tail trailing,
	     then bursts there -->
	{#each effectsStore.missiles as missile (missile.id)}
		<div
			class="path"
			style:left="{missile.from.x * zoom}px"
			style:top="{missile.from.y * zoom}px"
			style:transform="rotate({missile.angle}deg)"
		>
			<svg
				class="dart"
				viewBox="0 0 40 16"
				style:left="{-MISSILE_LENGTH * zoom}px"
				style:top="{(-MISSILE_WIDTH * zoom) / 2}px"
				style:width="{MISSILE_LENGTH * zoom}px"
				style:height="{MISSILE_WIDTH * zoom}px"
				style:--start="{missile.start * zoom}px"
				style:--end="{missile.end * zoom}px"
				style:--duration="{missile.duration - MISSILE_BURST}ms"
			>
				<path class="tail" d="M2 8 L30 4.5 L30 11.5 Z" />
				<circle class="glow" cx="32" cy="8" r="7" />
				<circle class="core" cx="32" cy="8" r="3.2" />
			</svg>
			<svg
				class="pop"
				viewBox="-20 -20 40 40"
				style:left="{(missile.end - MISSILE_BURST_SIZE / 2) * zoom}px"
				style:top="{(-MISSILE_BURST_SIZE / 2) * zoom}px"
				style:width="{MISSILE_BURST_SIZE * zoom}px"
				style:height="{MISSILE_BURST_SIZE * zoom}px"
				style:--delay="{missile.duration - MISSILE_BURST}ms"
				style:--duration="{MISSILE_BURST}ms"
			>
				<circle class="ring" r="12" />
				<path class="rays" d="M0 -18 L0 -13 M0 18 L0 13 M-18 0 L-13 0 M18 0 L13 0 M-12 -12 L-9 -9 M12 12 L9 9 M-12 12 L-9 9 M12 -12 L9 -9" />
			</svg>
		</div>
	{/each}
	{#each effectsStore.current as effect (effect.id)}
		{#if effect.kind === 'slash'}
			{@const { left, top, size } = box(effect)}
			<!-- Drawn for an attacker on the right: the hilt up on that side, the blade coming down across the target.
			     Mirrored for one on the left, so the blow always falls from above -->
			<svg
				class="blow"
				class:miss={!effect.hit}
				viewBox="0 0 100 100"
				style:left="{left}px"
				style:top="{top + effect.radius * SLASH_DROP * zoom}px"
				style:width="{size}px"
				style:height="{size}px"
				style:transform={effect.from.x < effect.center.x ? 'scaleX(-1)' : undefined}
				style:--delay="{effect.delay}ms"
				style:--duration="{effect.duration}ms"
			>
				<!-- The cut left across the target, drawn as the blade passes -->
				<path class="mark cut" d="M36 20 A52 52 0 0 0 84 68" pathLength="100" />
				<path class="mark cut thin" d="M26 21 A62 62 0 0 0 83 78" pathLength="100" />
				<!-- The sword swings a quarter turn around its hilt, from across the top to down the side -->
				<g class="sword">
					<path class="steel" d="M84 12 L20 10.5 L7 16 L20 21.5 L84 20 Z" />
					<path class="line" d="M80 16 L22 16" />
					<path class="wood guard" d="M84 4 L84 28" />
					<path class="wood grip" d="M84 16 L95 16" />
					<circle class="ink" cx="97" cy="16" r="3.2" />
				</g>
			</svg>
		{:else if effect.kind === 'poke'}
			{@const { left, top, size } = box(effect)}
			<!-- Drawn for an attacker on the right, the point towards the target: turned to face the real one -->
			<svg
				class="blow"
				class:miss={!effect.hit}
				viewBox="0 0 100 100"
				style:left="{left}px"
				style:top="{top}px"
				style:width="{size}px"
				style:height="{size}px"
				style:transform="rotate({effect.angle}deg)"
				style:--delay="{effect.delay}ms"
				style:--duration="{effect.duration}ms"
			>
				<!-- The wound: a few short lines bursting from where the point lands -->
				<path class="mark burst" d="M44 50 L34 50 M46 45 L39 38 M46 55 L39 62 M51 43 L50 34 M51 57 L50 66" />
				<!-- The spear thrusts in to the middle of the target and is pulled back -->
				<g class="spear">
					<path class="wood shaft" d="M64 50 L150 50" />
					<path class="steel" d="M48 50 L62 44.5 L67 50 L62 55.5 Z" />
					<path class="line" d="M52 50 L64 50" />
				</g>
			</svg>
		{:else if effect.kind === 'smash'}
			{@const { left, top, size } = box(effect)}
			<!-- Drawn for an attacker on the right, as the hammer lands: mirrored for one on the left,
			     so the blow always falls from above -->
			<svg
				class="blow"
				class:miss={!effect.hit}
				viewBox="0 0 100 100"
				style:left="{left}px"
				style:top="{top}px"
				style:width="{size}px"
				style:height="{size}px"
				style:transform={effect.from.x < effect.center.x ? 'scaleX(-1)' : undefined}
				style:--delay="{effect.delay}ms"
				style:--duration="{effect.duration}ms"
			>
				<!-- The blow: a ring and short lines bursting from under the head as it lands -->
				<g class="mark impact">
					<circle cx="48" cy="52" r="15" />
					<path d="M27 52 L17 52 M33 37 L26 30 M33 67 L26 74 M48 31 L48 21 M48 73 L48 83 M63 37 L69 31 M63 67 L69 73" />
				</g>
				<!-- The hammer swings a quarter turn around the end of its handle, from straight up to flat on the target -->
				<g class="hammer">
					<path class="wood handle" d="M90 52 L54 52" />
					<path class="steel" d="M41 38 L55 38 L55 66 L41 66 Z" />
					<path class="line" d="M45 38 L45 66 M51 38 L51 66" />
					<circle class="ink" cx="91" cy="52" r="2.6" />
				</g>
			</svg>
		{:else}
			{@const { start, end } = flight(effect)}
			{@const wide = effect.hit ? 0 : effect.id % 2 === 0 ? MISS_ANGLE : -MISS_ANGLE}
			<!-- A line from the attacker's center towards the target: the arrow slides along it, its tip leading -->
			<div
				class="path"
				style:left="{effect.from.x * zoom}px"
				style:top="{effect.from.y * zoom}px"
				style:transform="rotate({effect.angle + 180 + wide}deg)"
			>
				<svg
					class="arrow"
					class:miss={!effect.hit}
					viewBox="0 0 34 9"
					style:left="{-ARROW_LENGTH * zoom}px"
					style:top="{(-ARROW_WIDTH * zoom) / 2}px"
					style:width="{ARROW_LENGTH * zoom}px"
					style:height="{ARROW_WIDTH * zoom}px"
					style:--start="{start}px"
					style:--end="{end}px"
					style:--delay="{effect.delay}ms"
					style:--duration="{effect.duration}ms"
				>
					<path class="wood shaft" d="M3 4.5 L29 4.5" />
					<path class="steel" d="M34 4.5 L27 1.8 L28.5 4.5 L27 7.2 Z" />
					<path class="line feather" d="M1 1.2 L6 4.5 L1 7.8 M4 1.2 L9 4.5 L4 7.8" />
				</svg>
			</div>
		{/if}
	{/each}
</div>

<style>
	/* What the weapons are drawn with: ink lines, paper for the steel, like the map */
	.steel {
		fill: #fdf8e8;
		stroke: #2b2b3a;
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.line {
		fill: none;
		stroke: #2b2b3a;
		stroke-width: 0.7;
		stroke-opacity: 0.5;
	}
	.wood {
		fill: none;
		stroke: #2b2b3a;
		stroke-linecap: round;
	}
	.ink {
		fill: #2b2b3a;
	}
	.guard {
		stroke-width: 4;
	}
	.grip {
		stroke-width: 5;
	}
	/* Heavier lines than the other weapons, bright steel, and a light edge all around to stand out on any floor */
	.sword .steel {
		fill: #ffffff;
		stroke-width: 2.4;
	}
	.sword .line {
		stroke-width: 1;
		stroke-opacity: 0.7;
	}
	.shaft {
		stroke-width: 2.6;
	}
	.handle {
		stroke-width: 4.5;
	}
	/* Like the sword: heavy lines, and a light edge all around to stand out on any floor */
	.hammer .steel {
		fill: #e9e6dc;
		stroke-width: 2.4;
	}
	.hammer .line {
		stroke-width: 1;
		stroke-opacity: 0.6;
	}
	.arrow .shaft {
		stroke-width: 1.4;
	}
	.arrow .steel {
		stroke-width: 0.9;
	}
	.feather {
		stroke-width: 1;
		stroke-opacity: 0.8;
		stroke-linejoin: round;
	}
	/* What a hit leaves on the target */
	.mark {
		fill: none;
		stroke: #b3261e;
		stroke-linecap: round;
	}

	/* A blow over the target. A miss is only a faint swing, without the mark */
	.blow {
		position: absolute;
		overflow: visible;
		opacity: 0;
		animation: show var(--duration) linear var(--delay) both;
	}
	.miss {
		filter: grayscale(1);
	}
	.blow.miss {
		animation-name: show-miss;
	}
	.miss .mark {
		display: none;
	}
	@keyframes show {
		0% {
			opacity: 0;
		}
		12%,
		70% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}
	@keyframes show-miss {
		0%,
		100% {
			opacity: 0;
		}
		12%,
		60% {
			opacity: 0.45;
		}
	}

	/* The sword: the blade starts pointing away across the top and ends pointing down, crossing the target on the way */
	.sword {
		filter: drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(1px 2px 1px rgba(43, 43, 58, 0.45));
		transform-origin: 88px 16px;
		animation: swing var(--duration) cubic-bezier(0.5, 0, 0.2, 1) var(--delay) both;
	}
	.cut {
		stroke-width: 5;
		stroke-dasharray: 100;
		stroke-dashoffset: 100;
		animation: cut var(--duration) cubic-bezier(0.5, 0, 0.2, 1) var(--delay) both;
	}
	.cut.thin {
		stroke-width: 2;
		stroke-opacity: 0.6;
	}
	@keyframes swing {
		0% {
			transform: rotate(15deg);
		}
		65%,
		100% {
			transform: rotate(-105deg);
		}
	}
	@keyframes cut {
		0%,
		10% {
			stroke-dashoffset: 100;
		}
		65%,
		100% {
			stroke-dashoffset: 0;
		}
	}

	/* The hammer: raised straight up, it falls faster and faster, and stays where it landed */
	.hammer {
		filter: drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(1px 2px 1px rgba(43, 43, 58, 0.45));
		transform-origin: 90px 52px;
		animation: smash var(--duration) linear var(--delay) both;
	}
	.impact {
		stroke-width: 3;
		opacity: 0;
		transform-origin: 48px 52px;
		animation: impact var(--duration) ease-out var(--delay) both;
	}
	@keyframes smash {
		0% {
			transform: rotate(100deg);
			animation-timing-function: cubic-bezier(0.7, 0, 1, 0.5);
		}
		42%,
		100% {
			transform: rotate(0deg);
		}
	}
	@keyframes impact {
		0%,
		40% {
			opacity: 0;
			transform: scale(0.4);
		}
		46% {
			opacity: 1;
			transform: scale(0.7);
		}
		100% {
			opacity: 1;
			transform: scale(1.15);
		}
	}

	/* The spear: held back, thrust in, held a moment, pulled back */
	.spear {
		animation: thrust var(--duration) linear var(--delay) both;
	}
	.burst {
		stroke-width: 3;
		opacity: 0;
		animation: burst var(--duration) linear var(--delay) both;
	}
	@keyframes thrust {
		0% {
			transform: translateX(34px);
			animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4);
		}
		35%,
		50% {
			transform: translateX(0);
			animation-timing-function: ease-out;
		}
		100% {
			transform: translateX(30px);
		}
	}
	@keyframes burst {
		0%,
		30% {
			opacity: 0;
		}
		38%,
		100% {
			opacity: 1;
		}
	}

	/* The flames grow out of the caster's hand, at the origin of their drawing, waver and fade */
	.flames {
		position: absolute;
		left: 0;
		top: 0;
		overflow: visible;
	}
	.burn {
		transform-origin: 0 0;
		animation: burn var(--duration) ease-out both;
	}
	.burn .line {
		stroke-width: 1;
		stroke-opacity: 0.6;
		stroke-linecap: round;
	}
	.spark {
		stroke-width: 1.2;
	}
	/* One drawing shows, then the other, a few times over */
	.flicker {
		animation: flicker 260ms steps(1) infinite;
	}
	.flicker.other {
		animation-delay: -130ms;
	}
	@keyframes flicker {
		0% {
			opacity: 1;
		}
		50%,
		100% {
			opacity: 0;
		}
	}
	@keyframes burn {
		0% {
			opacity: 1;
			transform: scale(0.1);
		}
		30% {
			opacity: 1;
			transform: scale(1);
		}
		45% {
			transform: scale(0.94, 1.04);
		}
		60% {
			opacity: 1;
			transform: scale(1.03, 0.97);
		}
		100% {
			opacity: 0;
			transform: scale(1);
		}
	}

	/* The dart flies to the end of its line for its own time, its tip leading, and gives way to the burst */
	.dart {
		position: absolute;
		overflow: visible;
		opacity: 0;
		animation: dart var(--duration) linear both;
	}
	.dart .tail {
		fill: rgba(116, 143, 252, 0.55);
	}
	.dart .glow {
		fill: rgba(116, 143, 252, 0.45);
	}
	.dart .core {
		fill: #f1f3ff;
		stroke: #4263eb;
		stroke-width: 1.4;
	}
	@keyframes dart {
		0% {
			opacity: 1;
			transform: translateX(var(--start));
		}
		99% {
			opacity: 1;
			transform: translateX(var(--end));
		}
		100% {
			opacity: 0;
			transform: translateX(var(--end));
		}
	}
	.pop {
		position: absolute;
		overflow: visible;
		opacity: 0;
		animation: pop var(--duration) ease-out var(--delay) both;
	}
	.pop .ring {
		fill: rgba(116, 143, 252, 0.3);
		stroke: #4263eb;
		stroke-width: 2;
	}
	.pop .rays {
		fill: none;
		stroke: #4263eb;
		stroke-width: 2;
		stroke-linecap: round;
	}
	@keyframes pop {
		0% {
			opacity: 1;
			transform: scale(0.3);
		}
		100% {
			opacity: 0;
			transform: scale(1.2);
		}
	}

	/* The arrow: it flies for all but the end of its time, then stays where it stuck and fades */
	.path {
		position: absolute;
		width: 0;
		height: 0;
	}
	.arrow {
		position: absolute;
		overflow: visible;
		opacity: 0;
		animation: fly var(--duration) linear var(--delay) both;
	}
	.arrow.miss {
		animation-name: fly-miss;
	}
	@keyframes fly {
		0% {
			opacity: 1;
			transform: translateX(var(--start));
		}
		60% {
			opacity: 1;
			transform: translateX(var(--end));
		}
		85% {
			opacity: 1;
			transform: translateX(var(--end));
		}
		100% {
			opacity: 0;
			transform: translateX(var(--end));
		}
	}
	@keyframes fly-miss {
		0% {
			opacity: 0.6;
			transform: translateX(var(--start));
		}
		60% {
			opacity: 0.6;
		}
		80%,
		100% {
			opacity: 0;
			transform: translateX(var(--end));
		}
	}

	/* No swinging for those who asked for less motion: only the mark of a hit, fading */
	@media (prefers-reduced-motion: reduce) {
		.flicker {
			animation: none;
		}
		.flicker.other {
			display: none;
		}
		.sword,
		.spear,
		.hammer,
		.arrow {
			display: none;
		}
		.impact {
			animation: none;
			opacity: 1;
		}
		.cut {
			animation: none;
			stroke-dashoffset: 0;
		}
	}
</style>
