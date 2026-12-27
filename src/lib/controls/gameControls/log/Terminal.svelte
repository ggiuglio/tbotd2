<script lang="ts">
	import { logStore } from './store.svelte';
	import BodyActions from './BodyActions.svelte';
	import Conversation from './Conversation.svelte';
	import DoorActions from './DoorActions.svelte';
	import ObjectActions from './ObjectActions.svelte';
	import SleeperActions from './SleeperActions.svelte';

	// The entries come from the log store; under them, what can be said or done next
	let entries = $derived(logStore.entries);

	let output: HTMLDivElement;

	// Keep the latest entry, and the options under it, in view
	$effect(() => {
		entries.length;
		logStore.conversation;
		logStore.examination;
		output.scrollTop = output.scrollHeight;
	});
</script>

<!-- Takes the room the controls around it leave, up to 640px, and shrinks as the window does -->
<div class="paper pointer-events-auto min-w-0 max-w-[640px] flex-1">
	<div bind:this={output} class="ruled h-48 overflow-y-auto px-5">
		{#each entries as entry}
			<div>{entry.character} - {entry.action}</div>
		{:else}
			<div class="opacity-50">No actions yet</div>
		{/each}
		<Conversation />
		<ObjectActions />
		<DoorActions />
		<BodyActions />
		<SleeperActions />
	</div>
</div>

<style>
	/* Notebook lines, one per text line */
	.ruled {
		font-family: 'Kalam', cursive;
		font-size: 1rem;
		line-height: 28px;
		color: #1f2a5c;
		padding-top: 6px;
		padding-bottom: 6px;
		background-image: repeating-linear-gradient(
			to bottom,
			transparent 0,
			transparent 27px,
			rgba(31, 42, 92, 0.15) 27px,
			rgba(31, 42, 92, 0.15) 28px
		);
		background-position: 0 6px;
		background-attachment: local;
	}
</style>
