<script module lang="ts">
	// What a click on the map does
	export type ActionMode = 'look' | 'talk' | 'move' | 'attack';
</script>

<script lang="ts">
	import { ACTION_ICONS } from './actionIcons';

	let { mode = $bindable() }: { mode: ActionMode } = $props();

	const ACTIONS: { key: ActionMode; label: string }[] = [
		{ key: 'look', label: 'Look' },
		{ key: 'talk', label: 'Talk' },
		{ key: 'move', label: 'Move' },
		{ key: 'attack', label: 'Attack' }
	];
</script>

<nav class="paper grid w-28 grid-cols-2 place-content-center place-items-center gap-1 py-2" aria-label="Actions">
	{#each ACTIONS as { key, label }}
		<button
			class="icon-button"
			class:selected={mode === key}
			title={label}
			aria-label={label}
			aria-pressed={mode === key}
			onclick={() => (mode = key)}
		>
			<svg viewBox="0 0 24 24">{@html ACTION_ICONS[key]}</svg>
		</button>
	{/each}
</nav>
