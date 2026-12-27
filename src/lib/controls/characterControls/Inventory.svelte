<script lang="ts">
	import { canEquip, defaultSlot, equip, unequip } from '$lib/rules/inventory';
	import type { Character, EquipmentSlot, Inventory, Item } from '$lib/engine/types';
	import { itemDetails } from './itemDetails';
	import ItemPicture from './ItemPicture.svelte';
	import { dragStore } from '$lib/state/drag.svelte';

	let {
		inventory,
		onchange,
		ontake,
		onput,
		putLabel = 'Put in',
		onsell,
		gold,
		owner
	}: {
		inventory: Inventory;
		// equipped is the item just put in a slot, if any
		onchange: (inventory: Inventory, equipped?: Item) => void;
		// An item from an open container dropped on the list; without it, container items are refused
		ontake?: (item: Item) => void;
		// Puts the item (from its slot when equipped) in the open container; without it, no Put in button
		onput?: (item: Item, slot?: EquipmentSlot) => void;
		// What that button says, e.g. 'Give' when the item goes to another party member
		putLabel?: string;
		// Asks the trading NPC for an offer on one unit of the item; without it, no Sell button
		onsell?: (item: Item, slot?: EquipmentSlot) => void;
		// The character's gold coins, shown above the items
		gold?: number;
		// Whose inventory it is: with it, clicking an item's name shows the item's details
		owner?: Character;
	} = $props();

	// The buttons do what dragging does
	function equipToDefault(item: Item) {
		const slot = defaultSlot(inventory, item);
		if (slot) onchange(equip(inventory, item.id, slot), item);
	}

	// Laid out like a body facing the viewer, so the right hand is on the left.
	// Positions are in pixels inside the figure
	const SLOTS: { key: EquipmentSlot; label: string; x: number; y: number }[] = [
		{ key: 'neck', label: 'Neck', x: 104, y: 0 },
		{ key: 'rightHand', label: 'Right hand', x: 0, y: 104 },
		{ key: 'body', label: 'Body', x: 104, y: 104 },
		{ key: 'leftHand', label: 'Left hand', x: 208, y: 104 },
		{ key: 'rightFinger', label: 'Right finger', x: 0, y: 208 },
		{ key: 'leftFinger', label: 'Left finger', x: 208, y: 208 }
	];

	// The item whose details are shown under it, by its key in the list
	let detailed = $state<string | null>(null);
	const itemKey = (item: Item, slot?: EquipmentSlot) => `${item.id}:${slot ?? 'carried'}`;

	// Shared with an open container, so items can be dragged between the two
	let dragged = $derived(dragStore.current);
	let over = $state<EquipmentSlot | 'list' | null>(null);

	// Every item the character owns, equipped first; a two-handed weapon fills two slots but is listed once
	let items = $derived.by(() => {
		const equipped = new Map<Item, EquipmentSlot>();
		for (const { key } of SLOTS) {
			const item = inventory.equipped[key];
			if (item && !equipped.has(item)) equipped.set(item, key);
		}
		return [
			...[...equipped].map(([item, slot]) => ({ item, slot })),
			...inventory.carried.map((item) => ({ item, slot: undefined }))
		];
	});

	function startDrag(event: DragEvent, item: Item, slot?: EquipmentSlot) {
		dragStore.start({ item, from: 'inventory', slot });
		// Firefox needs some data to start a drag
		event.dataTransfer?.setData('text/plain', item.id);
	}

	function endDrag() {
		dragStore.end();
		over = null;
	}

	// Slots take only the character's own items: a container item goes to the list first
	function canDropOn(slot: EquipmentSlot): boolean {
		return dragged?.from === 'inventory' && canEquip(dragged.item, slot);
	}

	function dragOverSlot(event: DragEvent, slot: EquipmentSlot) {
		if (!canDropOn(slot)) return;
		event.preventDefault();
		over = slot;
	}

	function dropOnSlot(event: DragEvent, slot: EquipmentSlot) {
		event.preventDefault();
		if (!dragged || !canDropOn(slot)) return;
		// An equipped item moving to another slot goes through carried first
		const source = dragged.slot ? unequip(inventory, dragged.slot) : inventory;
		onchange(equip(source, dragged.item.id, slot), dragged.item);
		endDrag();
	}

	// The list takes equipped items back, and items from an open container
	function canDropOnList(): boolean {
		return dragged?.slot !== undefined || (dragged?.from === 'container' && ontake !== undefined);
	}

	function dragOverList(event: DragEvent) {
		if (!canDropOnList()) return;
		event.preventDefault();
		over = 'list';
	}

	function dropOnList(event: DragEvent) {
		event.preventDefault();
		if (dragged?.from === 'container') ontake?.(dragged.item);
		else if (dragged?.slot) onchange(unequip(inventory, dragged.slot));
		endDrag();
	}
</script>

<div class="flex flex-wrap gap-8">
	<section>
		<div class="figure">
			{#each SLOTS as { key, label, x, y }}
				{@const item = inventory.equipped[key]}
				<div
					class="slot"
					class:empty={!item}
					class:target={canDropOn(key)}
					class:over={over === key}
					style:left="{x}px"
					style:top="{y}px"
					title={label}
					role="listitem"
					draggable={item !== undefined}
					ondragstart={(e) => item && startDrag(e, item, key)}
					ondragend={endDrag}
					ondragover={(e) => dragOverSlot(e, key)}
					ondragleave={() => over === key && (over = null)}
					ondrop={(e) => dropOnSlot(e, key)}
				>
					{#if item}
						<ItemPicture {item} size={40} />
						<span class="name">{item.name}</span>
						{#if item.type === 'twoHandedWeapon'}
							<span class="label">two-handed</span>
						{/if}
						<button
							class="unequip"
							aria-label="Unequip {item.name}"
							title="Unequip"
							onclick={() => onchange(unequip(inventory, key))}
						>
							×
						</button>
					{:else}
						<span class="label">{label}</span>
					{/if}
				</div>
			{/each}
		</div>
	</section>

	<section
		class="list min-w-48 flex-1"
		class:over={over === 'list'}
		aria-label="Items"
		ondragover={dragOverList}
		ondragleave={() => over === 'list' && (over = null)}
		ondrop={dropOnList}
	>
		{#if gold !== undefined}
			<p class="mb-2 text-sm"><span class="opacity-60">Gold</span> <strong>{gold}</strong></p>
		{/if}
		<ul class="space-y-1">
			{#each items as { item, slot }}
				{@const key = itemKey(item, slot)}
				<li
					class="flex cursor-grab flex-wrap items-center justify-between gap-x-4"
					class:opacity-40={dragged?.item === item}
					draggable="true"
					ondragstart={(e) => startDrag(e, item, slot)}
					ondragend={endDrag}
				>
					<span>
						<ItemPicture {item} />
						{#if owner}
							<button
								class="item-name"
								aria-expanded={detailed === key}
								title="Show details"
								onclick={() => (detailed = detailed === key ? null : key)}
							>
								{item.name}
							</button>
						{:else}
							{item.name}
						{/if}
						{#if item.quantity > 1}<span class="opacity-70">×{item.quantity}</span>{/if}
						{#if slot}<span class="text-sm opacity-60">equipped</span>{/if}
					</span>
					<span class="flex items-baseline gap-3">
						{#if slot}
							<button class="action" onclick={() => onchange(unequip(inventory, slot))}>Unequip</button>
						{:else if defaultSlot(inventory, item)}
							<button class="action" onclick={() => equipToDefault(item)}>Equip</button>
						{/if}
						{#if onput}
							<button class="action" onclick={() => onput(item, slot)}>{putLabel}</button>
						{/if}
						{#if onsell}
							<button class="action" onclick={() => onsell(item, slot)}>Sell</button>
						{/if}
						<span class="opacity-70">{Math.round(item.weight * item.quantity * 100) / 100} lb</span>
					</span>
					{#if owner && detailed === key}
						<ul class="details basis-full">
							{#each itemDetails(item) as line}
								<li>{line}</li>
							{/each}
						</ul>
					{/if}
				</li>
			{:else}
				<li class="opacity-40">Nothing</li>
			{/each}
		</ul>
	</section>
</div>

<style>
	.action {
		font-size: 0.85rem;
		color: #8a3b12;
	}
	.action:hover {
		text-decoration: underline;
	}

	.item-name {
		text-align: left;
		cursor: pointer;
	}
	.item-name:hover,
	.item-name[aria-expanded='true'] {
		text-decoration: underline dotted;
	}

	.details {
		margin: 2px 0 6px 12px;
		padding-left: 8px;
		border-left: 2px solid rgba(43, 43, 58, 0.25);
		font-size: 0.85rem;
		line-height: 1.35;
		opacity: 0.8;
	}

	.figure {
		position: relative;
		width: 296px;
		height: 296px;
	}

	.slot {
		position: absolute;
		width: 88px;
		height: 88px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: 4px;
		text-align: center;
		line-height: 1.1;
		background: #fdf8e8;
		border: 2px solid rgba(43, 43, 58, 0.7);
		border-radius: 14px 5px 12px 6px / 6px 12px 5px 14px;
	}

	.slot[draggable='true'] {
		cursor: grab;
	}

	.slot.empty {
		border-style: dashed;
		border-color: rgba(43, 43, 58, 0.35);
	}

	/* While dragging, slots that accept the item */
	.slot.target {
		border-color: #1f2a5c;
		background: #f3ecd2;
	}

	.slot.over,
	.list.over {
		background: rgba(31, 42, 92, 0.12);
	}

	.list {
		border-radius: 12px;
		padding: 4px 8px;
		margin: -4px -8px;
	}

	.unequip {
		position: absolute;
		top: 0;
		right: 4px;
		font-size: 1.1rem;
		line-height: 1;
		opacity: 0;
	}

	.slot:hover .unequip {
		opacity: 0.6;
	}

	.unequip:hover {
		opacity: 1 !important;
	}

	.label {
		font-size: 0.7rem;
		opacity: 0.6;
	}

	/* Under the item's picture: two lines at most */
	.name {
		font-weight: 700;
		font-size: 0.75rem;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
	}
</style>
