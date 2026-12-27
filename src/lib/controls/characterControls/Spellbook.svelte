<script lang="ts">
	import type { Character } from '$lib/engine/types';
	import {
		SPELLS,
		knownSpells,
		preparedSpells,
		spellAreaLabel,
		spellDC,
		spellEffectLabel,
		spellLevelLabel,
		spellSaveLabel,
		spellUsed
	} from '$lib/rules/spells';

	// The spells the character knows, each with what it is and what it does: its description, where it reaches,
	// the saving throw against it and what it does to those it hits. A spell already cast is marked: each is cast once.
	// So is one left behind when the spells for the level were chosen: it cannot be cast here
	let { character }: { character: Character } = $props();

	let spells = $derived(knownSpells(character));
	let prepared = $derived(preparedSpells(character));
</script>

{#if spells.length === 0}
	<p class="opacity-60">{character.name} knows no spells.</p>
{:else}
	<ul class="space-y-5">
		{#each spells as spell (spell)}
			{@const info = SPELLS[spell]}
			{@const used = spellUsed(character, spell)}
			{@const left = !prepared.includes(spell)}
			<li class:used={used || left}>
				<h3 class="flex flex-wrap items-baseline gap-x-3 text-lg font-bold">
					{info.name}
					{#if spellLevelLabel(spell)}<span class="text-xs font-normal opacity-60">{spellLevelLabel(spell)}</span>{/if}
					{#if left}
						<span class="text-xs font-normal">not prepared</span>
					{:else if used}
						<span class="text-xs font-normal">already cast</span>
					{/if}
				</h3>
				<p class="mb-1">{info.description}</p>
				<dl class="grid grid-cols-[auto_1fr] gap-x-4 text-sm">
					<dt>Reach</dt>
					<dd>{spellAreaLabel(spell)}</dd>
					<dt>Saving throw</dt>
					<dd>{spellSaveLabel(spell)}{info.save ? ` (DC ${spellDC(character, spell)})` : ''}</dd>
					<dt>Effect</dt>
					<dd>{spellEffectLabel(spell)}{info.push ? `, thrown back ${info.push} m` : ''}</dd>
				</dl>
			</li>
		{/each}
	</ul>
	<p class="mt-5 text-xs opacity-60">Casting a spell is a standard action. Each spell can be cast only once.</p>
{/if}

<style>
	dt {
		opacity: 0.6;
	}
	.used {
		opacity: 0.5;
	}
</style>
