<script lang="ts">
	import ActionPanel from '$lib/components/ActionPanel.svelte';
	import { mapCursor } from '$lib/graphic-effects/cursor';
	import {
		attackAreas,
		menaceAreas,
		moveRangeArea,
		sightBand
	} from '$lib/graphic-effects/overlays';
	import CharacterSheet from '$lib/components/CharacterSheet.svelte';
	import GameMenu from '$lib/components/GameMenu.svelte';
	import MapEffects from '$lib/components/MapEffects.svelte';
	import LifeGauge from '$lib/components/LifeGauge.svelte';
	import ZoomControl from '$lib/components/ZoomControl.svelte';
	import InventoryPanel from '$lib/components/Inventory.svelte';
	import Panel from '$lib/components/Panel.svelte';
	import Terminal from '$lib/components/Terminal.svelte';
	import TimeGauge from '$lib/components/TimeGauge.svelte';
	import Toolbar from '$lib/components/Toolbar.svelte';
	import TurnOrder from '$lib/components/TurnOrder.svelte';
	import { tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { DEFAULT_LEVEL } from '$lib/mocks/levels';
	import { loadLevel } from '$lib/state/level';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { apply, game } from '$lib/state/game';
	import { mapStore } from '$lib/state/map.svelte';
	import { logStore } from '$lib/log/store.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { loadPictures } from '$lib/engine/pictures';
	import { render } from '$lib/engine/render';
	import { applyMove, isMoveFinished } from '$lib/engine/animation';
	import { animationStore } from '$lib/state/animation.svelte';
	import { log } from '$lib/log/logger';
	import type { ActionMode, Character, Point } from '$lib/engine/types';
	import { pick } from '$lib/engine/sight';
	import { look } from '$lib/rules/look';
	import { npcStep } from '$lib/rules/npc';
	import { putItem, takeItem } from '$lib/rules/objects';
	import { panelsStore } from '$lib/state/panels.svelte';
	import ContainerInventory from '$lib/components/ContainerInventory.svelte';
	import TradePanel from '$lib/components/TradePanel.svelte';
	import BodyInventory from '$lib/components/BodyInventory.svelte';
	import { takeFromBody } from '$lib/rules/loot';
	import { askForOffer } from '$lib/rules/trade';
	import { tradeStore } from '$lib/state/trade.svelte';
	import { inCombat } from '$lib/rules/combat';
	import { attack } from '$lib/rules/attack';
	import { move, movementAvailable } from '$lib/rules/move';
	import { equipItem } from '$lib/rules/equip';
	import { talk } from '$lib/rules/talk';
	import { activeId, endTurn, FULL_ACTIONS } from '$lib/rules/turns';

	// The level played, from ?level= in the URL: the street when missing
	let levelId = $derived(page.url.searchParams.get('level') ?? DEFAULT_LEVEL);

	// Starts the level before anything is drawn, and the next one whenever the parameter changes,
	// e.g. when the party goes through a door that leads to another level
	// (after loading a saved game or restarting, the level is already in place and nothing happens):
	// the party moves on as it is, and the level it leaves is kept as it was, see loadLevel()
	$effect.pre(() => {
		const id = levelId;
		untrack(() => loadLevel(id));
	});

	// Delay before an NPC acts, so its turn is visible
	const NPC_DELAY_MS = 600;

	let canvas: HTMLCanvasElement;
	let mapView: HTMLDivElement;

	// How large the map is shown: 1 is full size. The canvas is always drawn at full size and only shown
	// larger or smaller, so the rules and the drawing never see the zoom
	const MIN_ZOOM = 0.5;
	const MAX_ZOOM = 2.5;
	const ZOOM_STEP = 1.25;
	let zoom = $state(1);

	// The point of the map under the pointer, whatever the zoom
	function mapPoint(event: MouseEvent): Point {
		const shown = canvas.clientWidth / canvas.width;
		return { x: event.offsetX / shown, y: event.offsetY / shown };
	}

	// Zooms to the level, keeping the point of the map under the anchor (in the window) where it is:
	// the map scrolls sideways in its view and up and down with the page
	function zoomTo(level: number, anchor: { x: number; y: number }) {
		const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, level));
		if (next === zoom) return;
		const before = canvas.getBoundingClientRect();
		const at = { x: (anchor.x - before.left) / before.width, y: (anchor.y - before.top) / before.height };
		zoom = next;
		tick().then(() => {
			const after = canvas.getBoundingClientRect();
			mapView.scrollBy({ left: after.left + at.x * after.width - anchor.x });
			window.scrollBy({ top: after.top + at.y * after.height - anchor.y });
		});
	}

	// The buttons zoom around the middle of the window
	function zoomAtCenter(level: number) {
		zoomTo(level, { x: window.innerWidth / 2, y: window.innerHeight / 2 });
	}

	// Pinching on a trackpad, or the wheel with Ctrl or Cmd held, zooms around the pointer; the wheel alone
	// scrolls as ever. Listened to by hand: the browser's own zoom can only be stopped by a listener that is not passive
	$effect(() => {
		const onWheel = (event: WheelEvent) => {
			if (!event.ctrlKey && !event.metaKey) return;
			event.preventDefault();
			// A mouse wheel turns in big notches, a pinch in small steps: neither should jump
			const turn = Math.max(-20, Math.min(20, event.deltaY));
			zoomTo(zoom * Math.exp(-turn * 0.01), { x: event.clientX, y: event.clientY });
		};
		mapView.addEventListener('wheel', onWheel, { passive: false });
		return () => mapView.removeEventListener('wheel', onWheel);
	});

	// Containers change as they are opened and emptied
	// Read-only views of the game state: changes go through the stores, or game() and apply()
	let map = $derived(mapStore.current);
	let characters = $derived(charactersStore.current);
	let turns = $derived(turnsStore.current);
	let active = $derived(charactersStore.find(turnsStore.activeId));
	let animation = $derived(animationStore.current);

	let mode = $state<ActionMode>('move');

	// Where the mouse is on the map, null when it is off the map
	let hovered = $state<Point | null>(null);

	// What is under the mouse, only when the PG on turn can act on it
	let hoveredSighting = $derived(
		hovered && active?.type === 'PG' && !animation
			? pick(map, characters, active, hovered)
			: undefined
	);

	let cursor = $derived(
		hovered && active?.type === 'PG' && !animation
			? mapCursor(game(), active, mode, hoveredSighting)
			: undefined
	);

	// In attack mode, over an enemy: the line of sight to it
	let sight = $derived.by(() => {
		const target = hoveredSighting?.character;
		return mode === 'attack' && active && target ? sightBand(active, target) : undefined;
	});

	let consoleHeight = $state(0);

	// Space between the panels and the edges of the page or the console
	const PANEL_GAP = 16;
	// Room for the menu button above the turn order
	const MENU_HEIGHT = 60;

	// The container whose contents are shown next to the inventory, if any
	let openContainer = $derived(map.objects.find((o) => o.id === panelsStore.containerId));

	// The dead character being searched, if any
	let openBody = $derived(charactersStore.find(panelsStore.bodyId ?? undefined));

	// The NPC being traded with, if any
	let tradeNpc = $derived(charactersStore.find(tradeStore.npcId ?? undefined));

	// The PG shown in the panels, see turnsStore.currentCharacter
	let currentCharacter = $derived(turnsStore.currentCharacter);

	// Outside combat time is unlimited: every block is available and none is spent
	let timed = $derived(inCombat(map, characters));
	let available = $derived(timed ? turns.actions : FULL_ACTIONS);

	// Meters the active character can still move this turn; unlimited outside combat
	let moveLeft = $derived(active ? movementAvailable(game(), active) : Infinity);

	// Shown around the active PG in move mode, only in combat where movement is limited
	let moveRange = $derived(
		mode === 'move' && active?.type === 'PG' && timed ? moveRangeArea(active, moveLeft) : undefined
	);

	// Shown with the move range: the areas threatened by the mover's enemies
	let menace = $derived(moveRange && active ? menaceAreas(characters, active) : []);

	// Shown around the active PG in attack mode, shaded by penalty
	let attackRange = $derived(mode === 'attack' && active?.type === 'PG' ? attackAreas(active) : []);

	// Counts the backgrounds and tokens as they finish loading, so the map is drawn again with them
	let picturesLoaded = $state(0);

	$effect(() => {
		loadPictures(map.backgrounds ?? [], characters, () => picturesLoaded++);
	});

	// Characters hold their final position; while an animation runs, each frame draws the in-between one
	$effect(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		picturesLoaded;
		const currentMap = map;
		const current = animation;
		const chars = characters;
		const id = active?.id;
		const range = moveRange;
		const threats = menace;
		const attack = attackRange;
		const band = sight;
		if (!current) {
			render(ctx, currentMap, chars, id, range, threats, attack, band);
			return;
		}
		let frame = requestAnimationFrame(function tick(now) {
			render(ctx, currentMap, applyMove(chars, current, now), id);
			if (isMoveFinished(current, now)) animationStore.stop();
			else frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// Changes only when a new turn starts, not when the order shrinks around the same character
	let turnKey = $derived(`${turns.round}:${activeId(turns)}`);

	// The options under the log, and a trade, belong to the turn they were offered in
	$effect(() => {
		void turnKey;
		logStore.clearFocus();
		panelsStore.closeTrade();
	});

	// Trading is free, but only on the trader's own turn and not while someone is walking
	let canTrade = $derived(
		currentCharacter !== undefined && currentCharacter.id === active?.id && !animation
	);

	// At the start of each turn, scroll the map so the acting character sits in the middle
	// of the visible area, between the header and the console
	$effect(() => {
		void turnKey;
		const position = untrack(() => active?.position);
		if (!position) return;
		tick().then(() => {
			const rect = canvas.getBoundingClientRect();
			const scale = rect.width / canvas.width;
			const x = rect.left + position.x * scale;
			const y = rect.top + position.y * scale;
			const visibleTop = 0;
			const visibleBottom = window.innerHeight - consoleHeight - PANEL_GAP;
			mapView.scrollBy({ left: x - window.innerWidth / 2, behavior: 'smooth' });
			window.scrollBy({ top: y - (visibleTop + visibleBottom) / 2, behavior: 'smooth' });
		});
	});

	// An NPC's turn plays out one step at a time: each waits for the last walk to end, then a short delay
	$effect(() => {
		const npc = active;
		// An attack changes only the time left, not the NPC: the turns make the next step run
		void turns;
		if (npc?.type !== 'PNG' || animation) return;
		const timer = setTimeout(() => {
			const step = npcStep(game(), npc);
			apply(step.state);
			if (step.path) animationStore.start(npc, step.path);
		}, NPC_DELAY_MS);
		return () => clearTimeout(timer);
	});

	function handleMapClick(event: MouseEvent) {
		if (active?.type !== 'PG' || animation) return;
		const target = mapPoint(event);
		// Any new action takes the last options and a trade away; looking or talking may open new ones
		logStore.clearFocus();
		panelsStore.closeTrade();
		if (mode === 'look') lookAt(target);
		else if (mode === 'talk') talkAt(target);
		else if (mode === 'attack') attackAt(target);
		else if (mode === 'move') moveTo(active, target);
	}

	// The page only finds what is under the click: looking is a rule
	function lookAt(target: Point) {
		if (!active) return;
		apply(look(game(), active, pick(map, characters, active, target)));
	}

	// The page only finds who is under the click: talking is a rule
	function talkAt(target: Point) {
		if (!active) return;
		apply(talk(game(), active, pick(map, characters, active, target)?.character));
	}

	// The page only finds the victim: the attack itself is a rule
	function attackAt(target: Point) {
		if (!active) return;
		const victim = pick(map, characters, active, target)?.character;
		if (!victim) log({ type: 'noOneToAttack', actor: active });
		else apply(attack(game(), active, victim));
	}

	// A click in move mode: finds what is under it, runs the move rule, and shows the walk.
	// The mover is held on to: if it dies on the way, the turn passes and the active character changes
	function moveTo(mover: Character, target: Point) {
		const state = game();
		const sighting = pick(state.map, state.characters, mover, target);
		const result = move(state, mover, target, sighting);
		apply(result.state);
		if (result.path) animationStore.start(mover, result.path);
	}

	function handleEndTurn() {
		if (active) log({ type: 'turnEnded', actor: active });
		turnsStore.current = endTurn(turns);
	}
</script>

<div class="min-h-screen bg-neutral-100">
	<!-- A margin around the map lets it scroll past its edges: wide enough on the sides
	     to clear the turn order list, and at the bottom to clear the console -->
	<div bind:this={mapView} class="overflow-auto">
		<div class="mx-auto w-max px-60 pt-40 pb-60">
			<!-- The effects lie over the canvas, inside its border -->
			<div class="relative">
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<canvas
					bind:this={canvas}
					width={map.width}
					height={map.height}
					class="block box-content border border-neutral-300 bg-white"
					style:width="{map.width * zoom}px"
					style:height="{map.height * zoom}px"
					style:cursor={cursor}
					onclick={handleMapClick}
					onmousemove={(event) => (hovered = mapPoint(event))}
					onmouseleave={() => (hovered = null)}
				></canvas>
				<div class="pointer-events-none absolute inset-px">
					<MapEffects {zoom} />
				</div>
			</div>
		</div>
	</div>

	<ZoomControl
		{zoom}
		min={MIN_ZOOM}
		max={MAX_ZOOM}
		onzoom={(direction) => zoomAtCenter(zoom * ZOOM_STEP ** direction)}
		onreset={() => zoomAtCenter(1)}
	/>

	<GameMenu canSave={active?.type === 'PG' && animation === null} />

	<TurnOrder
		{turns}
		{characters}
		top={PANEL_GAP + MENU_HEIGHT}
		canEndTurn={active?.type === 'PG' && animation === null}
		onendturn={handleEndTurn}
	/>

	<div
		bind:clientHeight={consoleHeight}
		class="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 gap-3"
	>
		<Toolbar bind:sheetOpen={panelsStore.sheetOpen} bind:inventoryOpen={panelsStore.inventoryOpen} />
		<Terminal />
		{#if currentCharacter}
			<LifeGauge hp={currentCharacter.hp} />
			<!-- Outside its own turn the current character has no time -->
			<TimeGauge actions={currentCharacter.id === active?.id ? available : null} />
		{/if}
		<ActionPanel bind:mode />
	</div>

	{#if currentCharacter}
		{#if tradeNpc}
			<Panel
				title="Commerce"
				side="left"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => panelsStore.closeTrade()}
			>
				<TradePanel npc={tradeNpc} trader={currentCharacter} canAct={canTrade} />
			</Panel>
		{:else if openBody}
			<Panel
				title="Body"
				side="left"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => panelsStore.closeBody()}
			>
				<BodyInventory body={openBody} looter={currentCharacter} />
			</Panel>
		{:else if openContainer}
			<Panel
				title="Container"
				side="left"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => panelsStore.closeContainer()}
			>
				<ContainerInventory container={openContainer} owner={currentCharacter} />
			</Panel>
		{:else if panelsStore.sheetOpen}
			<Panel
				title="Character sheet"
				side="left"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => (panelsStore.sheetOpen = false)}
			>
				<CharacterSheet character={currentCharacter} />
			</Panel>
		{/if}
		{#if panelsStore.inventoryOpen}
			<Panel
				title="Inventory"
				side="right"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => (panelsStore.inventoryOpen = false)}
			>
				<InventoryPanel
					inventory={currentCharacter.inventory}
					gold={currentCharacter.gold}
					owner={currentCharacter}
					onchange={(inventory, equipped) => {
						logStore.clearFocus();
						apply(equipItem(game(), currentCharacter, inventory, equipped));
					}}
					ontake={openBody
						? (item) => apply(takeFromBody(game(), currentCharacter, openBody.id, item.id))
						: openContainer
							? (item) => apply(takeItem(game(), currentCharacter, openContainer.id, item.id))
							: undefined}
					onput={openContainer
						? (item, slot) => apply(putItem(game(), currentCharacter, openContainer.id, item, slot))
						: undefined}
					onsell={tradeNpc && canTrade
						? (item, slot) => {
								const result = askForOffer(game(), currentCharacter, tradeNpc, item, slot);
								apply(result.state);
								tradeStore.offer = result.offer ?? null;
							}
						: undefined}
				/>
			</Panel>
		{/if}
	{/if}
</div>
