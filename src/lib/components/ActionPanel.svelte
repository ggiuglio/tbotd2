<script lang="ts">
	import type { ActionMode } from '$lib/engine/types';
	import { ACTION_ICONS } from './actionIcons';

	let {
		mode = $bindable(),
		auto
	}: {
		mode: ActionMode;
		// Whether the auto action is offered among the others, see the settings
		auto: boolean;
	} = $props();

	const AUTO: { key: ActionMode; label: string } = { key: 'auto', label: 'Auto' };

	const ACTIONS: { key: ActionMode; label: string }[] = [
		{ key: 'look', label: 'Look' },
		{ key: 'talk', label: 'Talk' },
		{ key: 'move', label: 'Move' },
		{ key: 'attack', label: 'Attack' }
	];
</script>

<!-- A third column makes room for the auto action -->
<nav
	class="paper grid overflow-visible place-content-center place-items-center gap-1 py-2 {auto
		? 'w-40 grid-cols-3'
		: 'w-28 grid-cols-2'}"
	aria-label="Actions"
>
	{#each auto ? [AUTO, ...ACTIONS] : ACTIONS as { key, label } (key)}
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
