import type { Item } from '$lib/engine/types';
import type { PartyMember } from '$lib/level/types';

const scimitar: Item = { id: 'scimitar', name: 'Scimitar', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 6 }, strike: 'slash' };

const shortbow: Item = {
	id: 'shortbow',
	name: 'Shortbow',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 2,
	ranged: true,
	range: 9,
	damage: { count: 1, sides: 6 },
	strike: 'arrow'
};

// The alchemist, a wizard: no weapon and no armor, only his spells. Three in his spellbook, of which he prepares two
// for each level
const rondel: PartyMember = {
	id: 'rondel',
	name: 'Rondel lo Scuro',
	description: 'an alchemist of Darkhold with a strange idea of fair competition',
	type: 'PG',
	size: 'medium',
	level: 1,
	class: 'wizard',
	gender: 'male',
	abilities: { str: 12, dex: 16, con: 18, int: 18, wis: 13, cha: 14 },
	spells: ['magicMissile', 'burningHands', 'sleep'],
	token: '/tokens/rondel.svg',
	hp: { current: 12, max: 12 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 0
};

// His bodyguard, a ranger: a scimitar in hand, a bow on the back, in leather
const azeem: PartyMember = {
	id: 'azeem',
	name: 'Azeem',
	description: "Rondel's bodyguard",
	type: 'PG',
	size: 'medium',
	level: 1,
	class: 'ranger',
	token: '/tokens/azeem.svg',
	abilities: { str: 16, dex: 16, con: 14, int: 12, wis: 14, cha: 10 },
	hp: { current: 16, max: 16 },
	baseMovement: 9,
	inventory: {
		equipped: {
			rightHand: scimitar,
			body: { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
		},
		carried: [shortbow, { id: 'arrow', name: 'Arrow', type: 'miscellanea', quantity: 20, weight: 0.05 }]
	},
	gold: 0
};

const longbow: Item = {
	id: 'longbow',
	name: 'Longbow',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 3,
	ranged: true,
	range: 15,
	damage: { count: 1, sides: 8 },
	strike: 'arrow'
};

// A sorcerer, and sure everyone knows it: his spells, and a longbow in both hands
const meriadoc: PartyMember = {
	id: 'meriadoc',
	name: 'Meriadoc il Magnifico',
	description: 'a sorcerer with a high opinion of himself',
	type: 'PG',
	size: 'medium',
	level: 1,
	class: 'sorcerer',
	gender: 'male',
	token: '/tokens/meriadoc.svg',
	abilities: { str: 10, dex: 16, con: 16, int: 14, wis: 12, cha: 17 },
	spells: ['magicMissile', 'iceKnife'],
	hp: { current: 11, max: 11 },
	baseMovement: 9,
	inventory: {
		equipped: { rightHand: longbow, leftHand: longbow },
		carried: [{ id: 'arrow', name: 'Arrow', type: 'miscellanea', quantity: 20, weight: 0.05 }]
	},
	gold: 0
};

const rapier: Item = { id: 'rapier', name: 'Rapier', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 8 }, strike: 'poke' };

// "The Sniper", a thief: the longbow in both hands, a rapier at the belt for whoever gets too close
const morgan: PartyMember = {
	id: 'morgan',
	name: 'Morgan "The Sniper"',
	description: 'a native of Darkhold, who never misses twice',
	type: 'PG',
	size: 'medium',
	level: 1,
	class: 'thief',
	token: '/tokens/morgan.svg',
	abilities: { str: 16, dex: 21, con: 16, int: 16, wis: 12, cha: 10 },
	hp: { current: 12, max: 12 },
	baseMovement: 9,
	inventory: {
		equipped: { rightHand: longbow, leftHand: longbow },
		carried: [rapier, { id: 'arrow', name: 'Arrow', type: 'miscellanea', quantity: 20, weight: 0.05 }]
	},
	gold: 0
};

// Who the party of UB is made of. Those not yet worked on are blank sheets: average abilities, no skills, feats,
// spells or gear, and a plain circle for a token
function blank(id: string, name: string, description: string, gender?: PartyMember['gender']): PartyMember {
	return {
		id,
		name,
		description,
		type: 'PG',
		size: 'medium',
		level: 1,
		gender,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
		hp: { current: 10, max: 10 },
		baseMovement: 9,
		inventory: { equipped: {}, carried: [] },
		gold: 0
	};
}

// For now, to try out the last scene of Darkhold: 25 gold coins each, so that four of them make up the fare of the
// coach. In every scene, as there is no gold of a scene's own
const TEST_GOLD = 25;

export const characters: PartyMember[] = [
	rondel,
	azeem,
	{ ...blank('tzel', 'Tzel', 'a prosecutor of Darkhold, out of a job', 'male'), token: '/tokens/tzel.svg' },
	morgan,
	meriadoc
].map((character) => ({ ...character, gold: TEST_GOLD }));
