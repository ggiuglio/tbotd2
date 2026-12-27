<script lang="ts">
	import type { Character, Topic } from '$lib/engine/types';
	import { logStore } from './store.svelte';
	import { askAbout, diplomacy, taunt, type TalkResult } from '$lib/rules/talk';
	import { canTrade, startTrade } from '$lib/rules/trade';
	import { animationStore } from '$lib/state/animation.svelte';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { panelsStore } from '$lib/state/panels.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';

	// The conversation under way, at the bottom of the log: what the speaker can say next.
	// Each option runs its rule; taunting or diplomacy ends the conversation, a topic is asked only once.
	// Friendly NPCs also offer commerce. A steadfast NPC is neither taunted nor won over: it only has its topics.
	// The conversation is over when the NPC joins the party

	let conversation = $derived(logStore.conversation);
	let speaker = $derived(charactersStore.find(conversation?.speakerId));
	let npc = $derived(charactersStore.find(conversation?.npcId));
	// Not those already asked, nor those only another party member can bring up
	let topics = $derived(
		npc?.topics?.filter(
			(t) => !conversation?.asked.includes(t.id) && (t.by === undefined || t.by === conversation?.speakerId)
		) ?? []
	);

	// Only on the speaker's own turn, and not while someone is walking
	let canSpeak = $derived(
		speaker !== undefined && turnsStore.activeId === speaker.id && !animationStore.current
	);

	// Runs the rule and keeps its result; returns whether it was carried out
	function run(action: (speaker: Character, npc: Character) => TalkResult): boolean {
		if (!speaker || !npc || !canSpeak) return false;
		const { state, done } = action(speaker, npc);
		apply(state);
		return done;
	}

	function ask(topic: Topic) {
		if (run((s, n) => askAbout(game(), s, n, topic))) logStore.markAsked(topic.id);
	}

	function taunting() {
		if (run((s, n) => taunt(game(), s, n))) logStore.endConversation();
	}

	// Opens the trade panel next to the inventory; the conversation stays open
	function commerce() {
		if (run((s, n) => startTrade(game(), s, n)) && npc) panelsStore.openTrade(npc.id);
	}

	function diplomatic() {
		if (run((s, n) => diplomacy(game(), s, n))) logStore.endConversation();
	}
</script>

{#if conversation && speaker && npc && npc.type === 'PNG'}
	<div class="flex flex-col pl-4" class:muted={!canSpeak}>
		{#each topics as topic (topic.id)}
			<button class="option" disabled={!canSpeak} onclick={() => ask(topic)}>› {topic.question}</button>
		{/each}
		<div class="flex gap-x-4">
			{#if !npc.steadfast}
				<button class="option" disabled={!canSpeak} onclick={taunting}>› Taunt</button>
				<button class="option" disabled={!canSpeak} onclick={diplomatic}>› Diplomacy</button>
			{/if}
			{#if canTrade(npc)}
				<button class="option" disabled={!canSpeak} onclick={commerce}>› Commerce</button>
			{/if}
		</div>
	</div>
{/if}

<style>
	.option {
		color: #8a3b12;
		text-align: left;
	}
	.option:hover:not(:disabled) {
		text-decoration: underline;
	}
	.muted {
		opacity: 0.4;
	}
</style>
