<script lang="ts">
	import type { Character } from '$lib/engine/types';
	import {
		PREPARED_SPELLS,
		SPELLS,
		knownSpells,
		spellAreaLabel,
		spellEffectLabel,
		spellSaveLabel,
		type Spell
	} from '$lib/rules/spells';

	// Shown over the game when a level starts with a party member who knows more spells than can be prepared:
	// the player picks which to take along, and nothing else can be done until then. The others stay in the
	// spellbook, unprepared
	let { character, onchoose }: { character: Character; onchoose: (prepared: Spell[]) => void } = $props();

	let known = $derived(knownSpells(character));
	let picked = $state<Spell[]>([]);

	function toggle(spell: Spell) {
		picked = picked.includes(spell) ? picked.filter((s) => s !== spell) : [...picked, spell];
	}
</script>

<div class="pointer-events-auto fixed inset-0 z-40 flex items-center justify-center bg-[#2b2b3a]/60 p-4">
	<div
		class="paper ink flex max-h-full w-full max-w-lg flex-col gap-4 overflow-y-auto px-8 py-6"
		role="dialog"
		aria-modal="true"
		aria-labelledby="spell-choice-title"
	>
		<h2 id="spell-choice-title" class="text-2xl font-bold">{character.name} prepares spells</h2>
		<p>
			Choose {PREPARED_SPELLS} of the {known.length} spells in the spellbook. Only those can be cast in this level, once each.
		</p>
		<ul class="flex flex-col gap-2">
			{#each known as spell (spell)}
				{@const info = SPELLS[spell]}
				{@const chosen = picked.includes(spell)}
				<li>
					<label class="spell" class:chosen class:full={!chosen && picked.length >= PREPARED_SPELLS}>
						<input
							type="checkbox"
							checked={chosen}
							disabled={!chosen && picked.length >= PREPARED_SPELLS}
							onchange={() => toggle(spell)}
						/>
						<span>
							<span class="font-bold">{info.name}</span>
							<span class="block text-sm">{info.description}</span>
							<span class="block text-xs opacity-70">
								{spellAreaLabel(spell)} · {spellSaveLabel(spell)} · {spellEffectLabel(spell)}
							</span>
						</span>
					</label>
				</li>
			{/each}
		</ul>
		<button class="confirm self-center" disabled={picked.length !== PREPARED_SPELLS} onclick={() => onchoose(picked)}>
			Prepare {picked.length} of {PREPARED_SPELLS}
		</button>
	</div>
</div>

<style>
	.spell {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		padding: 8px 12px;
		border: 2px solid rgba(43, 43, 58, 0.25);
		border-radius: 10px;
		cursor: pointer;
	}
	.spell.chosen {
		border-color: #2b2b3a;
		background: rgba(31, 42, 92, 0.06);
	}
	.spell.full {
		opacity: 0.5;
		cursor: default;
	}
	.spell input {
		margin-top: 6px;
	}
	.confirm {
		padding: 6px 24px;
		font-size: 1.2rem;
		font-weight: 700;
		border: 2px solid #2b2b3a;
		border-radius: 12px 6px 14px 5px / 6px 14px 5px 12px;
	}
	.confirm:hover:not(:disabled) {
		background: rgba(31, 42, 92, 0.08);
	}
	.confirm:disabled {
		opacity: 0.4;
	}
</style>
