<script lang="ts">
	import { tick } from 'svelte';
	import { dialogueStore } from '$lib/state/dialogue.svelte';

	// Shown over the game while its characters talk to each other, see dialogueStore: each line is a balloon coming
	// out of the speaker's row in the list of characters (see TurnOrder, which lists everyone who speaks while they
	// do), one at a time. A click anywhere, Enter or the space bar goes on to the next; nothing else can be done
	// until the last. It lies over the controls, and lets them show through

	// How far from the row the balloon starts, the room its tail takes, and how close it gets to the window's edge
	const TAIL = 14;
	const MARGIN = 12;

	let line = $derived(dialogueStore.current);
	let balloon = $state<HTMLElement>();
	// Where the balloon is, and how far down it its tail points at the row; undefined until the row is found
	let place = $state<{ left: number; top: number; tail: number }>();

	// Puts the balloon next to the speaker's row, level with it as far as the window allows
	async function locate() {
		if (!line) return;
		// Once the list shows the speaker and the balloon has its text
		await tick();
		const row = document.querySelector(`[data-speaker="${CSS.escape(line.speaker.id)}"]`);
		if (!row || !balloon) {
			place = undefined;
			return;
		}
		row.scrollIntoView({ block: 'nearest' });
		const at = row.getBoundingClientRect();
		const height = balloon.offsetHeight;
		const middle = at.top + at.height / 2;
		const top = Math.max(MARGIN, Math.min(window.innerHeight - height - MARGIN, middle - height / 2));
		place = { left: at.right + TAIL, top, tail: Math.max(16, Math.min(height - 16, middle - top)) };
	}

	$effect(() => {
		void line;
		locate();
	});
</script>

<svelte:window onresize={locate} />

{#if line}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="pointer-events-auto fixed inset-0 z-30" onclick={() => dialogueStore.next()}>
		<!-- Without the speaker's row to come out of, e.g. before the list is drawn, it waits at the bottom of the window -->
		<div
			bind:this={balloon}
			class="balloon ink"
			class:loose={!place}
			style:left={place && `${place.left}px`}
			style:top={place && `${place.top}px`}
			style:--tail={place && `${place.tail}px`}
			role="dialog"
			aria-modal="true"
			aria-label="{line.speaker.name} says"
		>
			<p class="whitespace-pre-line text-lg leading-snug" aria-live="polite">{line.text}</p>
			{#key line}
				<!-- svelte-ignore a11y_autofocus -->
				<button
					class="continue"
					autofocus
					aria-label={dialogueStore.last ? 'Close' : 'Continue'}
					onclick={(event) => {
						event.stopPropagation();
						dialogueStore.next();
					}}>›</button
				>
			{/key}
		</div>
	</div>
{/if}

<style>
	.balloon {
		position: fixed;
		display: flex;
		align-items: flex-end;
		gap: 10px;
		width: max-content;
		max-width: min(26rem, calc(100vw - 16rem));
		padding: 12px 16px;
		background: #fdf8e8;
		border: 2px solid #2b2b3a;
		border-radius: 26px 22px 28px 20px / 22px 28px 20px 26px;
		box-shadow: 3px 4px 0 rgba(43, 43, 58, 0.15);
	}
	.balloon.loose {
		left: 50%;
		bottom: 40px;
		max-width: min(26rem, calc(100vw - 2rem));
		transform: translateX(-50%);
	}
	/* The tail, pointing at the speaker's row: the border's colour, then the paper's over it */
	.balloon:not(.loose)::before,
	.balloon:not(.loose)::after {
		content: '';
		position: absolute;
		top: var(--tail);
		border: 9px solid transparent;
		border-left-width: 0;
		transform: translateY(-50%);
	}
	.balloon:not(.loose)::before {
		left: -14px;
		border-right: 14px solid #2b2b3a;
	}
	.balloon:not(.loose)::after {
		left: -10px;
		border-right: 14px solid #fdf8e8;
	}
	.continue {
		flex-shrink: 0;
		padding: 0 8px;
		font-size: 1.3rem;
		font-weight: 700;
		line-height: 1.2;
		border-radius: 8px;
	}
	.continue:hover {
		background: rgba(31, 42, 92, 0.08);
	}
</style>
