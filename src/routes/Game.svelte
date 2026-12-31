<script lang="ts">
	import ActionPanel from '$lib/controls/gameControls/ActionPanel.svelte';
	import { autoIcon, mapCursor } from '$lib/graphicEffects/cursor';
	import ActionOverlay from '$lib/graphicEffects/ActionOverlay.svelte';
	import {
		attackAreas,
		menaceAreas,
		moveRangeArea,
		sightBand
	} from '$lib/graphicEffects/overlays';
	import CharacterSheet from '$lib/controls/characterControls/CharacterSheet.svelte';
	import GameMenu from '$lib/controls/gameControls/GameMenu.svelte';
	import Dialogue from '$lib/controls/gameControls/Dialogue.svelte';
	import GameOver from '$lib/controls/gameControls/GameOver.svelte';
	import Minimap from '$lib/controls/gameControls/Minimap.svelte';
	import MapEffects from '$lib/graphicEffects/MapEffects.svelte';
	import DoorMarkers from '$lib/graphicEffects/DoorMarkers.svelte';
	import LifeGauge from '$lib/controls/characterControls/LifeGauge.svelte';
	import ZoomControl from '$lib/controls/gameControls/ZoomControl.svelte';
	import InventoryPanel from '$lib/controls/characterControls/Inventory.svelte';
	import Panel from '$lib/controls/characterControls/Panel.svelte';
	import Terminal from '$lib/controls/gameControls/log/Terminal.svelte';
	import TimeGauge from '$lib/controls/characterControls/TimeGauge.svelte';
	import Toolbar from '$lib/controls/gameControls/Toolbar.svelte';
	import TurnOrder from '$lib/controls/gameControls/TurnOrder.svelte';
	import { tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { startArea } from '$lib/level/levels';
	import { loadMap, mapUrl, throughUrl } from '$lib/state/level';
	import { charactersStore } from '$lib/state/characters.svelte';
	import { dialogueStore } from '$lib/state/dialogue.svelte';
	import { apply, game } from '$lib/state/game';
	import { mapStore } from '$lib/state/map.svelte';
	import { logStore } from '$lib/controls/gameControls/log/store.svelte';
	import { turnsStore } from '$lib/state/turns.svelte';
	import { loadPictures, mapResolution } from '$lib/engine/pictures';
	import { render } from '$lib/engine/render';
	import { applyMove, isMoveFinished } from '$lib/engine/animation';
	import { animationStore } from '$lib/state/animation.svelte';
	import { AMBIENT_TICK_MS, ambientStore } from '$lib/state/ambient.svelte';
	import { log } from '$lib/controls/gameControls/log/logger';
	import type { ActionMode, Character, Door, Point } from '$lib/engine/types';
	import { doorDescription, pick, type Sighting } from '$lib/engine/sight';
	import { look } from '$lib/rules/look';
	import { npcStep } from '$lib/rules/npc';
	import { putItem, takeItem } from '$lib/rules/objects';
	import { panelsStore } from '$lib/state/panels.svelte';
	import ContainerInventory from '$lib/controls/characterControls/ContainerInventory.svelte';
	import TradePanel from '$lib/controls/characterControls/TradePanel.svelte';
	import BodyInventory from '$lib/controls/characterControls/BodyInventory.svelte';
	import Spellbook from '$lib/controls/characterControls/Spellbook.svelte';
	import CompanionInventory from '$lib/controls/characterControls/CompanionInventory.svelte';
	import { companions, handOver } from '$lib/rules/exchange';
	import { takeFromBody } from '$lib/rules/loot';
	import { askForOffer } from '$lib/rules/trade';
	import { tradeStore } from '$lib/state/trade.svelte';
	import { inCombat } from '$lib/rules/combat';
	import { attack } from '$lib/rules/attack';
	import { movementAvailable, thingAt } from '$lib/rules/move';
	import { finishWalk, walkTo } from '$lib/state/walk';
	import { equipItem } from '$lib/rules/equip';
	import { talk } from '$lib/rules/talk';
	import { activeId, endTurn, FULL_ACTIONS, makeActive } from '$lib/rules/turns';
	import { goto } from '$app/navigation';
	import { actionLabel, autoAction, availableActions, type AutoAction } from '$lib/rules/auto';
	import { closeDoor, inReachOfDoor, leaveThrough, openDoor, unlockWithKey } from '$lib/rules/doors';
	import { searchBody } from '$lib/rules/loot';
	import { doObjectAction, open } from '$lib/rules/objects';
	import { settingsStore } from '$lib/state/settings.svelte';
	import { canBurstAt, cast, mustPrepare, prepare, preparedSpells, spellArea, unusedSpells, type Spell } from '$lib/rules/spells';
	import SpellChoice from '$lib/controls/gameControls/SpellChoice.svelte';
	import ReloadConfirm from '$lib/controls/gameControls/ReloadConfirm.svelte';
	import { areaPath } from '$lib/engine/geometry';

	// The game itself, shown by the page once a map is chosen: see +page.svelte

	// The map played, from ?map= in the URL: the one the level starts on when missing
	let mapId = $derived(page.url.searchParams.get('map') ?? startArea());

	// Starts the level before anything is drawn, and the next one whenever the parameter changes,
	// e.g. when the party goes through a door that leads to another level
	// (after loading a saved game or restarting, the level is already in place and nothing happens):
	// the party moves on as it is, and the level it leaves is kept as it was, see loadMap()
	$effect.pre(() => {
		const id = mapId;
		untrack(() => {
			const loaded = loadMap(id, page.url.searchParams.get('via') ?? undefined);
			// A page just loaded starts its level from the beginning, which may be on another map than the one in
			// the address: the address follows
			if (loaded !== id) goto(mapUrl(loaded), { replaceState: true });
		});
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
		const shown = canvas.clientWidth / map.width;
		return { x: event.offsetX / shown, y: event.offsetY / shown };
	}

	// Zooms to the level, keeping the point of the map under the anchor (in the window) where it is:
	// the map scrolls in its view, which fills the window
	function zoomTo(level: number, anchor: { x: number; y: number }) {
		const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, level));
		if (next === zoom) return;
		const before = canvas.getBoundingClientRect();
		const at = { x: (anchor.x - before.left) / before.width, y: (anchor.y - before.top) / before.height };
		zoom = next;
		tick().then(() => {
			const after = canvas.getBoundingClientRect();
			mapView.scrollBy({ left: after.left + at.x * after.width - anchor.x, top: after.top + at.y * after.height - anchor.y });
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

	// Pinching or Ctrl/Cmd and the wheel over the panels would zoom the whole page, panels and all, and leave it to be
	// scrolled about to find them: only the map zooms, see above
	$effect(() => {
		const stop = (event: Event) => {
			if (event instanceof WheelEvent && !event.ctrlKey && !event.metaKey) return;
			event.preventDefault();
		};
		window.addEventListener('wheel', stop, { passive: false });
		// Safari pinches with gestures of its own
		window.addEventListener('gesturestart', stop);
		return () => {
			window.removeEventListener('wheel', stop);
			window.removeEventListener('gesturestart', stop);
		};
	});

	// The map has no scroll bars: dragging it moves it in its view, as do the wheel and the trackpad.
	// Only a drag farther than a few pixels moves it, and the click that ends it is not a click on the map
	const DRAG_THRESHOLD = 6;
	$effect(() => {
		let start: { x: number; y: number; left: number; top: number } | undefined;
		let dragged = false;
		const down = (event: PointerEvent) => {
			if (event.button !== 0) return;
			start = { x: event.clientX, y: event.clientY, left: mapView.scrollLeft, top: mapView.scrollTop };
			dragged = false;
		};
		const move = (event: PointerEvent) => {
			if (!start || !(event.buttons & 1)) return;
			const dx = event.clientX - start.x;
			const dy = event.clientY - start.y;
			if (!dragged && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
			dragged = true;
			mapView.scrollLeft = start.left - dx;
			mapView.scrollTop = start.top - dy;
		};
		const up = () => (start = undefined);
		const click = (event: MouseEvent) => {
			if (!dragged) return;
			dragged = false;
			event.stopPropagation();
			event.preventDefault();
		};
		mapView.addEventListener('pointerdown', down);
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', up);
		mapView.addEventListener('click', click, true);
		return () => {
			mapView.removeEventListener('pointerdown', down);
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', up);
			mapView.removeEventListener('click', click, true);
		};
	});

	// Containers change as they are opened and emptied
	// Read-only views of the game state: changes go through the stores, or game() and apply()
	let map = $derived(mapStore.current);
	let characters = $derived(charactersStore.current);
	let turns = $derived(turnsStore.current);
	let active = $derived(charactersStore.find(turnsStore.activeId));
	// The level is lost when nobody in the party is left alive, see GameOver
	let partyDead = $derived(characters.every((c) => c.type !== 'PG' || c.dead));

	// A party member who knows more spells than can be prepared chooses which to take before anything else, see SpellChoice
	let preparing = $derived(characters.find(mustPrepare));
	let animation = $derived(animationStore.current);

	let mode = $state<ActionMode>('move');

	// The auto action is only offered when the settings say so: picked as soon as it is, here and whenever
	// the setting is switched on, and given up for a move when it is switched off
	let autoOffered = $derived(settingsStore.interaction === 'autoAction');

	$effect(() => {
		const offered = autoOffered;
		untrack(() => {
			if (offered) mode = 'auto';
			else if (mode === 'auto') mode = 'move';
		});
	});

	// Where the mouse is on the map, null when it is off the map
	let hovered = $state<Point | null>(null);

	// What is under the mouse, only when the PG on turn can act on it
	let hoveredSighting = $derived(
		hovered && active?.type === 'PG' && !animation
			? pick(map, characters, active, hovered)
			: undefined
	);

	// The spells of the PG on turn, cast with the cast action: it is only offered to a character that knows some.
	// The spell selected is the one cast by a click on the map: one not cast yet, as each is cast only once
	let spells = $derived(active?.type === 'PG' ? preparedSpells(active) : []);
	let unused = $derived(active?.type === 'PG' ? unusedSpells(active) : []);
	let selectedSpell = $state<Spell | undefined>();
	let spell = $derived(selectedSpell && unused.includes(selectedSpell) ? selectedSpell : unused[0]);

	// The cast action is given up when the turn passes to a character without spells
	$effect(() => {
		const none = spells.length === 0;
		untrack(() => {
			if (none && mode === 'cast') mode = autoOffered ? 'auto' : 'move';
		});
	});

	// With a cone or burst spell selected: the cone it would fill towards the mouse, or the circle it would
	// fill where the mouse is, greyed out where the burst cannot land
	let aimedArea = $derived(
		mode === 'cast' && spell && hovered && active?.type === 'PG' && !animation
			? spellArea(active, spell, hovered)
			: undefined
	);
	let aimedAreaBlocked = $derived(
		!!aimedArea &&
			'angle' in aimedArea &&
			aimedArea.angle >= 360 &&
			!!spell &&
			!!hovered &&
			!!active &&
			!canBurstAt(game(), active, spell, hovered)
	);

	// What the auto action would do where the mouse is, only when the PG on turn can act
	let hoveredAuto = $derived(
		mode === 'auto' && hovered && active?.type === 'PG' && !animation
			? autoAction(game(), active, hoveredSighting)
			: undefined
	);

	let cursor = $derived(
		hovered && active?.type === 'PG' && !animation
			? mapCursor(game(), active, mode, hoveredSighting, hoveredAuto, spell, hovered)
			: undefined
	);

	// With the action overlays: the thing the mouse is or was last over, whose actions show as icons above it.
	// It stays while the mouse goes from the thing to the icons, see trackOverlay()
	let overlaysOn = $derived(settingsStore.interaction === 'actionOverlays');
	let overlay = $state.raw<Sighting | null>(null);
	let overlayElement = $state<HTMLElement>();

	// How far from the icons the mouse can stray over bare floor before they go, in pixels on the screen
	const OVERLAY_SLACK = 24;
	// Space between the thing and the icons above it, in pixels on the screen
	const OVERLAY_GAP = 4;

	// Where the icons go: just above the thing, in pixels from the corner of the map as shown
	let overlaySpot = $derived.by(() => {
		const shape = overlay && thingAt(overlay)?.shape;
		if (!shape) return undefined;
		const half = 'radius' in shape ? shape.radius : shape.height / 2;
		return { x: shape.center.x * zoom, y: (shape.center.y - half) * zoom - OVERLAY_GAP };
	});

	let overlayActions = $derived.by(() => {
		const sighting = overlay;
		const actor = active;
		if (!sighting || !overlaysOn || actor?.type !== 'PG' || animation) return [];
		return availableActions(game(), actor, sighting).map((action) => ({
			id: action.kind === 'cast' ? `cast:${action.spell}` : action.kind,
			icon: autoIcon(action),
			label: actionLabel(action),
			run: () => {
				overlay = null;
				startAction();
				perform(actor, action, sighting, sighting.point);
			}
		}));
	});

	// Follows the mouse over the map: a character, an object or a door under it takes the icons; over bare floor
	// or a wall they stay while the mouse is close to them, on its way from the thing
	function trackOverlay(event: MouseEvent) {
		if (!overlaysOn || active?.type !== 'PG' || animation) {
			overlay = null;
			return;
		}
		const sighting = pick(map, characters, active, mapPoint(event));
		if (sighting && thingAt(sighting)) {
			if (!overlay || !sameThing(overlay, sighting)) overlay = sighting;
			return;
		}
		if (!overlay || !overlayElement) return;
		const box = overlayElement.getBoundingClientRect();
		const away = Math.max(
			box.left - event.clientX,
			event.clientX - box.right,
			box.top - event.clientY,
			event.clientY - box.bottom
		);
		if (away > OVERLAY_SLACK) overlay = null;
	}

	function sameThing(a: Sighting, b: Sighting): boolean {
		return (
			a.character?.id === b.character?.id && a.object?.id === b.object?.id && a.door?.id === b.door?.id
		);
	}

	// Leaving the map for the icons, or the icons for the map, keeps them; leaving for anywhere else does not
	function leaveOverlay(event: MouseEvent, towards: Element | undefined) {
		const next = event.relatedTarget;
		if (!(next instanceof Node) || !towards?.contains(next)) overlay = null;
	}

	// In attack mode, or when the auto action would attack, over an enemy: the line of sight to it
	let sight = $derived.by(() => {
		const target = hoveredSighting?.character;
		const attacking = mode === 'attack' || hoveredAuto?.kind === 'attack';
		return attacking && active && target ? sightBand(active, target) : undefined;
	});

	let consoleHeight = $state(0);

	// Space between the panels and the edges of the page or the console
	const PANEL_GAP = 16;
	// Room for the menu button above the turn order

	// The container whose contents are shown next to the inventory, if any
	let openContainer = $derived(map.objects.find((o) => o.id === panelsStore.containerId));

	// The dead character being searched, if any
	let openBody = $derived(charactersStore.find(panelsStore.bodyId ?? undefined));

	// The NPC being traded with, if any
	let tradeNpc = $derived(charactersStore.find(tradeStore.npcId ?? undefined));

	// The PG shown in the panels, see turnsStore.currentCharacter
	let currentCharacter = $derived(turnsStore.currentCharacter);

	// The other living party members, to exchange things with, and the one whose things are shown, if any
	let others = $derived(currentCharacter ? companions(game(), currentCharacter) : []);
	let openCompanion = $derived(others.find((c) => c.id === panelsStore.companionId));

	// Outside combat time is unlimited: every block is available and none is spent
	let timed = $derived(inCombat(map, characters));
	let available = $derived(timed ? turns.actions : FULL_ACTIONS);

	// Meters the active character can still move this turn; unlimited outside combat
	let moveLeft = $derived(active ? movementAvailable(game(), active) : Infinity);

	// Shown around the active PG in move mode, and with the auto action, which moves on bare floor;
	// only in combat where movement is limited
	let moveRange = $derived(
		(mode === 'move' || mode === 'auto') && active?.type === 'PG' && timed
			? moveRangeArea(active, moveLeft)
			: undefined
	);

	// Shown with the move range: the areas threatened by the mover's enemies
	let menace = $derived(moveRange && active ? menaceAreas(characters, active) : []);

	// Shown around the active PG in attack mode, shaded by penalty
	let attackRange = $derived(mode === 'attack' && active?.type === 'PG' ? attackAreas(active) : []);

	// How many pixels the canvas has for each unit of the map: fewer on a phone, see mapResolution()
	let resolution = $derived(mapResolution(map));

	// Counts the backgrounds and tokens as they finish loading, so the map is drawn again with them
	let picturesLoaded = $state(0);

	$effect(() => {
		loadPictures(map.backgrounds ?? [], resolution, characters, () => picturesLoaded++);
	});

	// Characters hold their final position; while an animation runs, each frame draws the in-between one
	$effect(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		picturesLoaded;
		const currentMap = map;
		const current = animation;
		const followers = animationStore.followers;
		const strolls = ambientStore.walks;
		const chars = characters;
		const id = active?.id;
		const range = moveRange;
		const threats = menace;
		const attack = attackRange;
		const band = sight;
		if (!current && strolls.length === 0) {
			render(ctx, currentMap, chars, id, range, threats, attack, band);
			return;
		}
		// The NPCs going about their routines walk at the same time as the party, see ambientStore
		let frame = requestAnimationFrame(function tick(now) {
			const walks = current ? [current, ...followers] : [];
			const shown = [...walks, ...strolls].reduce((all, walk) => applyMove(all, walk, now), chars);
			if (current) render(ctx, currentMap, shown, id);
			else render(ctx, currentMap, shown, id, range, threats, attack, band);
			if (current && walks.every((walk) => isMoveFinished(walk, now))) finishWalk();
			else if (!current && strolls.some((walk) => isMoveFinished(walk, now))) ambientStore.prune(now);
			else frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// Outside combat the NPCs with a routine go about it, see ambientStore
	$effect(() => {
		if (timed) return;
		const timer = setInterval(() => ambientStore.tick(performance.now()), AMBIENT_TICK_MS);
		return () => clearInterval(timer);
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
	// of the visible area, between the header and the console. Also when the party walks into another map: the
	// turns start again there, and may well start with the same character in the same round
	$effect(() => {
		void turnKey;
		void mapId;
		const position = untrack(() => active?.position);
		if (!position) return;
		tick().then(() => {
			const rect = canvas.getBoundingClientRect();
			const scale = rect.width / map.width;
			const x = rect.left + position.x * scale;
			const y = rect.top + position.y * scale;
			const visibleTop = 0;
			const visibleBottom = window.innerHeight - consoleHeight - PANEL_GAP;
			mapView.scrollBy({ left: x - window.innerWidth / 2, top: y - (visibleTop + visibleBottom) / 2, behavior: 'smooth' });
		});
	});

	// An NPC's turn plays out one step at a time: each waits for the last walk to end, then a short delay.
	// With the whole party dead the level is lost and the turns stop
	$effect(() => {
		const npc = active;
		// An attack changes only the time left, not the NPC: the turns make the next step run
		void turns;
		if (npc?.type !== 'PNG' || animation || partyDead || preparing) return;
		const timer = setTimeout(() => {
			const step = npcStep(game(), npc);
			apply(step.state);
			if (step.path) animationStore.start(npc, step.path);
		}, NPC_DELAY_MS);
		return () => clearTimeout(timer);
	});

	// Any new action takes the last options and a trade away; looking or talking may open new ones
	function startAction() {
		logStore.clearFocus();
		panelsStore.closeTrade();
	}

	// A click on the map: finds what is under it and does the selected action with it; the auto action
	// lets autoAction() pick what to do
	function handleMapClick(event: MouseEvent) {
		if (active?.type !== 'PG' || animation) return;
		const target = mapPoint(event);
		const sighting = pick(map, characters, active, target);
		startAction();
		if (mode === 'auto') perform(active, autoAction(game(), active, sighting), sighting, target);
		else if (mode !== 'cast') perform(active, { kind: mode }, sighting, target);
		else if (spell) perform(active, { kind: 'cast', spell }, sighting, target);
	}

	// Does the action with what was found on the map, at the point clicked
	function perform(actor: Character, action: AutoAction, sighting: Sighting | undefined, target: Point) {
		if (action.kind === 'move') moveTo(actor, target, sighting);
		else if (action.kind === 'look') lookAt(sighting);
		else if (action.kind === 'talk') talkAt(sighting);
		else if (action.kind === 'attack') attackAt(sighting);
		else if (action.kind === 'cast') {
			apply(cast(game(), actor, action.spell, target, sighting?.character));
			// Once cast, the spell is used up: the cast action is left, so that the next unused spell
			// is not aimed in its place (its cone would show right after a magic missile)
			if (mode === 'cast' && !unused.includes(action.spell)) mode = autoOffered ? 'auto' : 'move';
		}
		else use(actor, action);
	}

	// What the auto action does with a door, an object or a body within reach: each is a rule,
	// and a container or a body that was opened shows what it holds
	function use(actor: Character, auto: Exclude<AutoAction, { kind: 'move' | 'look' | 'talk' | 'attack' | 'cast' }>) {
		if (auto.kind === 'openDoor') apply(openDoor(game(), actor, auto.door).state);
		else if (auto.kind === 'closeDoor') apply(closeDoor(game(), actor, auto.door).state);
		else if (auto.kind === 'unlockDoor') apply(unlockWithKey(game(), actor, auto.door, auto.key).state);
		else if (auto.kind === 'enterDoor') {
			// The page loads the map in ?map=, see loadMap()
			const { state, to } = leaveThrough(game(), actor, auto.door);
			apply(state);
			// Once what the party has to say on its way out is said
			if (to) dialogueStore.afterwards(() => goto(throughUrl(to, auto.door.id)));
		} else if (auto.kind === 'openObject') {
			const { state, done } = open(game(), actor, auto.object);
			apply(state);
			if (done) panelsStore.openContainer(auto.object.id);
		} else if (auto.kind === 'objectAction') {
			apply(doObjectAction(game(), actor, auto.object, auto.action).state);
		} else if (auto.kind === 'searchBody') {
			const { state, done } = searchBody(game(), actor, auto.body);
			apply(state);
			if (done) panelsStore.openBody(auto.body.id);
		}
	}

	// The page only finds what to look at: looking is a rule
	function lookAt(sighting: Sighting | undefined) {
		if (!active) return;
		apply(look(game(), active, sighting));
	}

	// The page only finds who to talk to: talking is a rule
	function talkAt(sighting: Sighting | undefined) {
		if (!active) return;
		apply(talk(game(), active, sighting?.character));
	}

	// The page only finds the victim: the attack itself is a rule
	function attackAt(sighting: Sighting | undefined) {
		if (!active) return;
		const victim = sighting?.character;
		if (!victim) log({ type: 'noOneToAttack', actor: active });
		else apply(attack(game(), active, victim));
	}

	// Walks to the point, or next to what was found there, see walkTo()
	function moveTo(mover: Character, target: Point, sighting: Sighting | undefined) {
		walkTo(mover, target, sighting);
	}

	// A door marker was clicked, see DoorMarkers: within reach the party goes through it. Out of reach, the auto
	// action (or moving, as the marker covers the door) walks the active PG up to it, to be entered with another click;
	// any other action says it is out of reach
	function enterDoor(door: Door) {
		const actor = active;
		if (actor?.type !== 'PG' || animation) return;
		startAction();
		const middle = { x: (door.from.x + door.to.x) / 2, y: (door.from.y + door.to.y) / 2 };
		if ((mode === 'auto' || mode === 'move') && !inReachOfDoor(actor, door)) {
			moveTo(actor, middle, { description: doorDescription(door), point: middle, door });
		} else {
			use(actor, { kind: 'enterDoor', door });
		}
	}

	function handleEndTurn() {
		if (active) log({ type: 'turnEnded', actor: active });
		turnsStore.current = endTurn(turns, characters);
	}
</script>

<div class="min-h-screen bg-neutral-100">
	<!-- A margin around the map lets it scroll past its edges: wide enough on the sides
	     to clear the turn order list, and at the bottom to clear the console -->
	<div bind:this={mapView} class="no-scrollbar fixed inset-0 overflow-auto">
		<div class="mx-auto w-max px-60 pt-40 pb-60">
			<!-- The effects lie over the canvas, inside its border -->
			<div class="relative">
				<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
				<canvas
					bind:this={canvas}
					width={Math.round(map.width * resolution)}
					height={Math.round(map.height * resolution)}
					class="block box-content border border-neutral-300 bg-white"
					style:width="{map.width * zoom}px"
					style:height="{map.height * zoom}px"
					style:cursor={cursor}
					onclick={handleMapClick}
					onmousemove={(event) => {
						hovered = mapPoint(event);
						trackOverlay(event);
					}}
					onmouseleave={(event) => {
						hovered = null;
						leaveOverlay(event, overlayElement);
					}}
				></canvas>
				<div class="pointer-events-none absolute inset-px">
					<MapEffects {zoom} />
					<DoorMarkers {map} {zoom} disabled={active?.type !== 'PG' || !!animation} onenter={enterDoor} />
					{#if aimedArea}
						<svg class="absolute left-0 top-0 overflow-visible" width="1" height="1" aria-hidden="true">
							<path
								d={areaPath(aimedArea, zoom)}
								fill={aimedAreaBlocked ? 'rgba(134, 142, 150, 0.15)' : 'rgba(232, 89, 12, 0.18)'}
								stroke={aimedAreaBlocked ? '#868e96' : '#c92a2a'}
								stroke-width="1.5"
								stroke-dasharray="6 4"
							/>
						</svg>
					{/if}
					{#if overlaySpot && overlayActions.length > 0}
						<div class="pointer-events-auto">
							<ActionOverlay
								actions={overlayActions}
								x={overlaySpot.x}
								y={overlaySpot.y}
								bind:element={overlayElement}
								onleave={(event) => leaveOverlay(event, canvas)}
							/>
						</div>
					{/if}
				</div>
			</div>
		</div>
	</div>

	<!-- Every control lives in this layer, exactly the size of the window: the menu and the turn order in the top
	     left corner, the city map in the top right one, and the bottom bar along the bottom edge. Nothing in it is
	     placed by pixels, so nothing can end up outside the window whatever its size; where the room runs out the
	     turn order scrolls and the bottom bar wraps. The layer lets clicks through to the map: its controls take
	     them themselves. -->
	<ReloadConfirm />
	{#if preparing}
		{#key preparing.id}
			<SpellChoice character={preparing} onchoose={(chosen) => charactersStore.update(prepare(preparing, chosen))} />
		{/key}
	{/if}
	{#if partyDead}
		<GameOver />
	{/if}
	<Dialogue />

	<div class="pointer-events-none fixed inset-0 z-20 flex flex-col gap-3 p-4">
		<div class="flex min-h-0 flex-1 items-start justify-between gap-3">
			<div class="flex max-h-full min-h-0 flex-col gap-3">
				<GameMenu canSave={active?.type === 'PG' && animation === null} />
				<TurnOrder
					{turns}
					{characters}
					{timed}
					canEndTurn={active?.type === 'PG' && animation === null}
					onendturn={handleEndTurn}
					canSelect={animation === null}
					onselect={(id) => (turnsStore.current = makeActive(turns, id))}
				/>
			</div>
			<Minimap {mapId} />
		</div>

		<!-- The zoom control at the left edge, the actions at the right one, the log between them taking the room left;
		     on a narrow window the log takes a row of its own, above the rest -->
		<div bind:clientHeight={consoleHeight} class="flex flex-wrap items-end gap-3">
			<div class="pointer-events-auto">
				<ZoomControl
					{zoom}
					min={MIN_ZOOM}
					max={MAX_ZOOM}
					onzoom={(direction) => zoomAtCenter(zoom * ZOOM_STEP ** direction)}
					onreset={() => zoomAtCenter(1)}
				/>
			</div>
			<div class="flex min-w-0 flex-1 basis-80 justify-center gap-3 max-md:order-first max-md:basis-full">
				<Toolbar
					bind:sheetOpen={panelsStore.sheetOpen}
					bind:inventoryOpen={panelsStore.inventoryOpen}
					bind:spellbookOpen={panelsStore.spellbookOpen}
				/>
				<Terminal />
			</div>
			<div class="pointer-events-auto ml-auto flex gap-3">
				{#if currentCharacter}
					<LifeGauge hp={currentCharacter.hp} />
					<!-- Outside its own turn the current character has no time -->
					<TimeGauge actions={currentCharacter.id === active?.id ? available : null} />
				{/if}
				<ActionPanel bind:mode auto={autoOffered} {spells} {unused} {spell} onspell={(picked) => (selectedSpell = picked)} />
			</div>
		</div>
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
		{:else if openCompanion}
			<Panel
				title={openCompanion.name}
				side="left"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => panelsStore.closeCompanion()}
			>
				<CompanionInventory companion={openCompanion} owner={currentCharacter} />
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
		{:else if panelsStore.spellbookOpen}
			<Panel
				title="Spellbook"
				side="left"
				top={PANEL_GAP}
				bottom={consoleHeight + 2 * PANEL_GAP}
				onclose={() => (panelsStore.spellbookOpen = false)}
			>
				<Spellbook character={currentCharacter} />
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
				{#if others.length > 0}
					<!-- Opens what another party member has next to this inventory, to pass things and gold between the two -->
					<p class="mb-3 flex flex-wrap items-baseline gap-x-3 text-sm">
						<span class="opacity-60">Exchange with</span>
						{#each others as other (other.id)}
							<button
								class="text-[#8a3b12] hover:underline"
								class:font-bold={other.id === openCompanion?.id}
								onclick={() =>
									other.id === openCompanion?.id ? panelsStore.closeCompanion() : panelsStore.openCompanion(other.id)}
							>
								{other.name}
							</button>
						{/each}
					</p>
				{/if}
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
						: openCompanion
							? (item) => apply(handOver(game(), openCompanion, currentCharacter.id, item.id))
							: openContainer
								? (item) => apply(takeItem(game(), currentCharacter, openContainer.id, item.id))
								: undefined}
					onput={openCompanion
						? (item, slot) => apply(handOver(game(), currentCharacter, openCompanion.id, item.id, slot))
						: openContainer
							? (item, slot) => apply(putItem(game(), currentCharacter, openContainer.id, item, slot))
							: undefined}
					putLabel={openCompanion ? 'Give' : 'Put in'}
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
