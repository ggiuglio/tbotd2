<script lang="ts">
	import { INTERACTIONS, settingsStore } from '$lib/state/settings.svelte';

	// The settings, each kept as soon as it is changed: shown in the game menu and on the home page
</script>

<fieldset class="flex flex-col gap-2">
	<legend class="mb-2 font-bold">Acting on the map</legend>
	{#each INTERACTIONS as { key, label, hint } (key)}
		<label class="flex cursor-pointer items-baseline gap-3">
			<input
				type="radio"
				name="interaction"
				value={key}
				checked={settingsStore.interaction === key}
				onchange={() => (settingsStore.interaction = key)}
			/>
			<span>
				{label}
				<span class="block text-sm opacity-60">{hint}</span>
			</span>
		</label>
	{/each}
</fieldset>
<fieldset class="flex flex-col gap-2">
	<legend class="mb-2 font-bold">Testing</legend>
	<label class="flex cursor-pointer items-baseline gap-3">
		<input
			type="checkbox"
			checked={settingsStore.testMode}
			onchange={(event) => (settingsStore.testMode = event.currentTarget.checked)}
		/>
		<span>
			Test mode
			<span class="block text-sm opacity-60">A campaign lists all its scenes, each to be played straight away.</span>
		</span>
	</label>
</fieldset>
