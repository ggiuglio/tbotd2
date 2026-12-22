<script lang="ts">
	import type { ActionMode } from '$lib/engine/types';
	import { SPELLS, spellAreaLabel, spellDamageLabel, type Spell } from '$lib/rules/spells';
	import { ACTION_ICONS } from '$lib/graphicEffects/actionIcons';

	let {
		mode = $bindable(),
		auto,
		spells,
		unused,
		spell,
		onspell
	}: {
		mode: ActionMode;
		// Whether the auto action is offered among the others, see the settings
		auto: boolean;
		// The spells the character on turn can cast: the cast action is only offered when there are some
		spells: Spell[];
		// Those not cast yet: a spell is cast only once
		unused: Spell[];
		// The one a click on the map casts
		spell: Spell | undefined;
		onspell: (spell: Spell) => void;
	} = $props();

	type Action = { key: ActionMode; label: string };

	const AUTO: Action = { key: 'auto', label: 'Auto' };
	const CAST: Action = { key: 'cast', label: 'Cast a spell' };

	const ACTIONS: Action[] = [
		{ key: 'look', label: 'Look' },
		{ key: 'talk', label: 'Talk' },
		{ key: 'move', label: 'Move' },
		{ key: 'attack', label: 'Attack' }
	];

	let actions = $derived([...(auto ? [AUTO] : []), ...ACTIONS, ...(spells.length > 0 ? [CAST] : [])]);
</script>

<div class="relative flex">
	<!-- With the cast action selected: the spells to choose from, above the panel -->
	{#if mode === 'cast' && spells.length > 0}
		<div class="paper ink absolute bottom-[calc(100%+8px)] right-0 flex w-max flex-col px-2 py-1" aria-label="Spells">
			{#each spells as known (known)}
				{@const spent = !unused.includes(known)}
				<button
					class="spell"
					class:selected={known === spell}
					aria-pressed={known === spell}
					disabled={spent}
					onclick={() => onspell(known)}
				>
					<span class="font-bold">{SPELLS[known].name}</span>
					<span class="text-xs opacity-70">
						{spent ? 'already cast' : `${spellAreaLabel(known)} · ${spellDamageLabel(known)}`}
					</span>
				</button>
			{/each}
		</div>
	{/if}

	<!-- A third column makes room for more than four actions -->
	<nav
		class="paper grid overflow-visible place-content-center place-items-center gap-1 py-2 {actions.length > 4
			? 'w-40 grid-cols-3'
			: 'w-28 grid-cols-2'}"
		aria-label="Actions"
	>
		{#each actions as { key, label } (key)}
			<button
				class="icon-button"
				class:selected={mode === key}
				data-tooltip={label}
				aria-label={label}
				aria-pressed={mode === key}
				onclick={() => (mode = key)}
			>
				<svg viewBox="0 0 24 24">{@html ACTION_ICONS[key]}</svg>
			</button>
		{/each}
	</nav>
</div>

<style>
	.spell {
		padding: 2px 8px;
		text-align: left;
		white-space: nowrap;
		border-radius: 8px 4px 9px 5px / 5px 9px 4px 8px;
	}
	.spell:disabled {
		opacity: 0.4;
		cursor: not-allowed;
		text-decoration: line-through;
	}
	.spell:hover:not(:disabled) {
		background: rgba(31, 42, 92, 0.08);
	}
	.spell.selected {
		background: rgba(31, 42, 92, 0.15);
	}
</style>
