import type { Character, Item, Point } from '$lib/engine/types';

// The dwarf who keeps the bar, the champion of the ring and the bookie who takes the bets. They fight for coin
// in the ring, not with customers

const npc = (c: Pick<Character, 'id' | 'name' | 'description' | 'position' | 'topics'> & Partial<Character>): Character => ({
	type: 'PNG',
	size: 'medium',
	level: 1,
	abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
	hp: { current: 4, max: 4 },
	baseMovement: 9,
	inventory: { equipped: {}, carried: [] },
	gold: 5,
	mood: 'neutral',
	...c
});

const club: Item = { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' };

export const npcs: Character[] = [
	npc({
		id: 'bloody-fist-keeper',
		token: '/tokens/innkeeper.svg',
		name: 'Harga Bloodknuckle',
		gender: 'female',
		race: 'dwarf',
		description: 'a broad dwarf woman with a flattened nose and knuckles like walnuts, pouring stout',
		position: { x: 450, y: 125 },
		level: 2,
		abilities: { str: 15, dex: 9, con: 15, int: 10, wis: 11, cha: 9 },
		hp: { current: 13, max: 13 },
		baseMovement: 7,
		gold: 70,
		inventory: {
			equipped: { rightHand: { ...club } },
			carried: [
				{ id: 'stout', name: 'Mug of Fist Stout', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 8, weight: 1, forSale: true, price: 1 },
				{ id: 'bandage', name: 'Bandages', type: 'miscellanea', quantity: 5, weight: 0.2, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 2 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 1, weight: 0.5, forSale: true, price: 30 }
			]
		},
		topics: [
			{
				id: 'place',
				question: 'What kind of place is this?',
				answer:
					'The Bloody Fist. You drink, you watch the fights, you bet if you are a fool. You want to fight, you go in the ring like an honest person.'
			},
			{
				id: 'fist',
				question: 'Why the name?',
				answer: 'I won this house in that ring, twenty years back. Broke both hands doing it. The fist on the door is my own, in my own blood.'
			},
			{
				id: 'ward',
				question: 'Anything else around here?',
				answer:
					'The Three Pearls is next door, near enough: fancy folk and fancy prices. The Blushing Mermaid up the hill. Muleskull Tavern north, if you like the smell of dung.'
			}
		]
	}),
	npc({
		id: 'bloody-fist-brusk',
		name: 'Brusk',
		gender: 'male',
		race: 'human',
		class: 'warrior',
		description: 'a huge bare-chested docker, his fists wrapped in bloody rags, rolling his shoulders in the ring',
		position: { x: 1020, y: 450 },
		level: 2,
		abilities: { str: 17, dex: 11, con: 15, int: 8, wis: 9, cha: 10 },
		hp: { current: 15, max: 15 },
		gold: 12,
		topics: [
			{ id: 'fight', question: 'Who are you?', answer: 'Brusk. Champion of the Fist, eleven nights running. You want to be twelve?' },
			{
				id: 'work',
				question: 'What do you do by day?',
				answer: 'Haul crates on the docks for the Shippers\' Hall. Crates that clink and crates that slosh. I do not ask which is which.'
			},
			{
				id: 'secret',
				question: 'Ever been beaten?',
				friendlyOnly: true,
				answer: 'Once. A little gnome from that purple shop, the Xoblob. Kicked me where it counts and I never saw him again. Do not tell Nalla.'
			}
		]
	}),
	npc({
		id: 'bloody-fist-nalla',
		name: 'Nalla Fenk',
		gender: 'female',
		race: 'halfling',
		description: 'a quick-eyed halfling with a slate, a stub of chalk and a fat purse',
		position: { x: 900, y: 690 },
		size: 'medium',
		abilities: { str: 8, dex: 14, con: 10, int: 14, wis: 12, cha: 13 },
		baseMovement: 7,
		gold: 90,
		topics: [
			{ id: 'bets', question: 'Taking bets?', answer: 'Always. Brusk at three to one against anyone. Bring gold, not promises.' },
			{
				id: 'odds',
				question: 'Who has a chance against Brusk?',
				answer: 'Nobody who walked in through that door tonight. Unless you lot fancy it. I would give you five to one.'
			},
			{
				id: 'rumours',
				question: 'What do you hear, taking all those bets?',
				friendlyOnly: true,
				answer:
					'That the Shipwrights are building a ship nobody ordered, and paying for it in Calishite gold. Ask at the Shipwrights\' House, if you can get past the clerk.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 310, y: 760 },
	{ x: 370, y: 760 },
	{ x: 310, y: 710 },
	{ x: 370, y: 710 },
	{ x: 430, y: 760 }
];
