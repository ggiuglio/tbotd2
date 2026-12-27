import type { Character, EquipmentSlot, Item } from '$lib/engine/types';
import { log } from '$lib/controls/gameControls/log/logger';
import { findCharacter, updateCharacter, type GameState } from './game';
import { addItem, takeOne, unequip } from './inventory';
import { randomFloat } from './random';
import { checkCanTalkTo } from './talk';

// Without a price, an NPC offers between these for an item
const UNPRICED_OFFER = { min: 1, max: 5 };
// With a price, an NPC offers this share of it
const PRICED_OFFER = { min: 0.3, max: 0.8 };

// What an NPC offers for one unit of an item the trader wants to sell
export type Offer = { npcId: string; item: Item; slot?: EquipmentSlot; gold: number };

// What a sale request did: the new state, and the offer if the NPC made one
export type OfferResult = { state: GameState; offer?: Offer };

// Only friendly NPCs trade; neutral, hostile and dead ones do not
export function canTrade(npc: Character): boolean {
	return npc.type === 'PNG' && !npc.dead && npc.mood === 'friendly';
}

// The items an NPC offers, each with its price
export function itemsForSale(npc: Character): (Item & { price: number })[] {
	return npc.inventory.carried.filter(
		(i): i is Item & { price: number } => i.forSale === true && i.price !== undefined
	);
}

// Commerce takes no time: like talking, it needs the NPC in sight and willing.
// Logged when the trader cannot trade with it
export function checkCanTrade(state: GameState, trader: Character, npc: Character | undefined): boolean {
	if (!checkCanTalkTo(state, trader, npc)) return false;
	if (!canTrade(npc)) {
		log({ type: 'refusedToTrade', actor: npc });
		return false;
	}
	return true;
}

// Opening commerce takes no time; done when the NPC is willing to trade
export function startTrade(
	state: GameState,
	trader: Character,
	npc: Character
): { state: GameState; done: boolean } {
	if (!checkCanTrade(state, trader, npc)) return { state, done: false };
	log({ type: 'askedToTrade', actor: trader, npc });
	return { state, done: true };
}

// What the buyer can pay with: a party member's own gold and that of the other living members, who chip in
// when the buyer is short; anybody else's own gold
export function goldToSpend(state: GameState, buyer: Character): number {
	return payers(state, buyer).reduce((sum, c) => sum + c.gold, 0);
}

// The buyer first, then for a party member the rest of the living party
function payers(state: GameState, buyer: Character): Character[] {
	const current = findCharacter(state, buyer.id);
	if (current.type !== 'PG') return [current];
	return [current, ...state.characters.filter((c) => c.type === 'PG' && !c.dead && c.id !== current.id)];
}

// Buys one unit of an item the NPC has for sale, at its price. The party pays together: what the buyer is short
// of comes out of the others' gold
export function buy(state: GameState, buyer: Character, seller: Character, itemId: string): GameState {
	if (!checkCanTrade(state, buyer, seller)) return state;
	const npc = findCharacter(state, seller.id);
	const item = itemsForSale(npc).find((i) => i.id === itemId);
	if (!item) {
		log({ type: 'itemGone', actor: buyer });
		return state;
	}
	if (goldToSpend(state, buyer) < item.price) {
		log({ type: 'cannotAfford', actor: buyer, item, price: item.price });
		return state;
	}
	const taken = takeOne(npc.inventory, item.id);
	if (!taken) return state;
	// Once bought it is the buyer's own: no longer for sale
	const piece: Item = { ...taken.item, forSale: undefined };
	state = updateCharacter(state, { ...npc, inventory: taken.inventory, gold: npc.gold + item.price });
	let owed = item.price;
	for (const payer of payers(state, buyer)) {
		const paid = Math.min(payer.gold, owed);
		owed -= paid;
		if (paid > 0) state = updateCharacter(state, { ...payer, gold: payer.gold - paid });
	}
	const current = findCharacter(state, buyer.id);
	state = updateCharacter(state, { ...current, inventory: addItem(current.inventory, piece) });
	log({ type: 'bought', actor: buyer, item: piece, seller: npc, price: item.price });
	return state;
}

// Asks the NPC what it would pay for one unit of the item: it makes an offer, or says it cannot pay.
// Changes nothing until the offer is accepted, see sell()
export function askForOffer(
	state: GameState,
	seller: Character,
	buyer: Character,
	item: Item,
	slot?: EquipmentSlot
): OfferResult {
	if (!checkCanTrade(state, seller, buyer)) return { state };
	const npc = findCharacter(state, buyer.id);
	const gold = makeOffer(npc, item);
	if (gold <= 0) {
		log({ type: 'cannotPay', actor: npc, item });
		return { state };
	}
	log({ type: 'offered', actor: npc, item: { ...item, quantity: 1 }, gold });
	return { state, offer: { npcId: npc.id, item, slot, gold } };
}

// How much the NPC offers for one unit of the item, never more than the gold it has.
// Random for now: a share of the price, or a few coins for an item without one
export function makeOffer(npc: Character, item: Item): number {
	const gold =
		item.price !== undefined
			? Math.round(item.price * between(PRICED_OFFER.min, PRICED_OFFER.max))
			: Math.floor(between(UNPRICED_OFFER.min, UNPRICED_OFFER.max + 1));
	return Math.min(Math.max(gold, 1), npc.gold);
}

// Accepting the offer: one unit of the item goes to the NPC (unequipped first), the gold to the seller
export function sell(state: GameState, seller: Character, offer: Offer): GameState {
	const npc = findCharacter(state, offer.npcId);
	if (!checkCanTrade(state, seller, npc)) return state;
	if (npc.gold < offer.gold) {
		log({ type: 'cannotPay', actor: npc, item: offer.item });
		return state;
	}
	const current = findCharacter(state, seller.id);
	const inventory = offer.slot ? unequip(current.inventory, offer.slot) : current.inventory;
	const taken = takeOne(inventory, offer.item.id);
	if (!taken) {
		log({ type: 'itemGone', actor: seller });
		return state;
	}
	state = updateCharacter(state, {
		...current,
		inventory: taken.inventory,
		gold: current.gold + offer.gold
	});
	// What NPCs buy is not put up for sale
	state = updateCharacter(state, {
		...npc,
		inventory: addItem(npc.inventory, { ...taken.item, forSale: undefined }),
		gold: npc.gold - offer.gold
	});
	log({ type: 'sold', actor: seller, item: taken.item, buyer: npc, price: offer.gold });
	return state;
}

export function declineOffer(state: GameState, seller: Character, offer: Offer): GameState {
	log({ type: 'offerDeclined', actor: seller, item: offer.item, gold: offer.gold });
	return state;
}

function between(min: number, max: number): number {
	return min + randomFloat() * (max - min);
}
