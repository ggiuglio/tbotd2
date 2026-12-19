import type { Character, Item, Point } from '$lib/engine/types';

// The hostess behind the bar, her bouncer by the door, a smuggler in the booths and a fiddler by the stage.
// Rough folk, but nobody here starts a fight with paying customers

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
const dagger: Item = { id: 'dagger', name: 'Dagger', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

export const npcs: Character[] = [
	npc({
		id: 'blushing-mermaid-hostess',
		token: '/tokens/innkeeper.svg',
		name: 'Dellaskra Vane',
		gender: 'female',
		race: 'human',
		description: 'a big-boned woman in a gown of faded crimson, rings on every finger and a keen eye on every purse',
		position: { x: 560, y: 330 },
		abilities: { str: 10, dex: 10, con: 11, int: 12, wis: 13, cha: 14 },
		hp: { current: 5, max: 5 },
		gold: 120,
		inventory: {
			equipped: {},
			carried: [
				{ ...dagger },
				{
					id: 'blushing-mermaid-key',
					name: 'Iron Key',
					type: 'miscellanea',
					quantity: 1,
					weight: 0.1,
					unlocks: ['blushing-mermaid-strongbox']
				},
				{ id: 'ale', name: 'Mug of Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'rum-bottle', name: 'Bottle of Rum', type: 'miscellanea', quantity: 4, weight: 1.5, forSale: true, price: 3 },
				{ id: 'wine', name: 'Bottle of Amnian Red', type: 'miscellanea', quantity: 3, weight: 1.5, forSale: true, price: 5 },
				{ id: 'chowder', name: 'Bowl of Chowder', type: 'miscellanea', quantity: 6, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 4, weight: 2, forSale: true, price: 2 }
			]
		},
		topics: [
			{
				id: 'place',
				question: 'What kind of place is this?',
				answer:
					'The Blushing Mermaid, dearie. Drink, song, a bed if you want one and company if you pay for it. Folk say it is the worst den in the Dock Ward. Folk say a lot of things.'
			},
			{
				id: 'trouble',
				question: 'Any trouble here?',
				answer:
					'Not while Grull stands at that door. Fights go outside. Knives stay in belts. Break a table and you buy me two.'
			},
			{
				id: 'rumours',
				question: 'Heard anything interesting?',
				answer:
					'Boats come in at night with no lanterns lit, and the Watch looks the other way. Ask the gentleman in the booths, if you dare. I never asked.'
			},
			{
				id: 'others',
				question: 'Where else can we drink around here?',
				answer:
					'Down by the water, the Bloody Fist if you like broken noses, the Three Pearls if you like music and paying too much. Uphill and west, the Skewered Serpent and the Hanged Man. None of them pour like I do.'
			}
		]
	}),
	npc({
		id: 'blushing-mermaid-grull',
		name: 'Grull',
		gender: 'male',
		race: 'half-orc',
		class: 'warrior',
		description: 'a scarred half-orc bouncer with arms like hawsers, leaning on a cudgel by the door',
		position: { x: 700, y: 940 },
		level: 2,
		abilities: { str: 16, dex: 10, con: 14, int: 8, wis: 10, cha: 8 },
		hp: { current: 14, max: 14 },
		gold: 8,
		inventory: {
			equipped: {
				rightHand: { ...club, id: 'cudgel', name: 'Cudgel', damage: { count: 1, sides: 6 } },
				body: { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' }
			},
			carried: []
		},
		topics: [
			{ id: 'who', question: 'Who are you?', answer: 'Grull. I keep the peace. You keep it too.' },
			{
				id: 'rules',
				question: 'Any rules in here?',
				answer: 'Pay the lady. No blades out. No fighting inside. Outside, I do not care.'
			},
			{
				id: 'muleskull',
				question: 'Where do the Dungsweepers drink?',
				friendlyOnly: true,
				answer: 'Muleskull Tavern, up north by the Shippers\' Hall. Smells like you would think. Good beer, though.'
			}
		]
	}),
	npc({
		id: 'blushing-mermaid-ossric',
		name: 'Ossric the Gull',
		gender: 'male',
		race: 'human',
		description: 'a lean man in a sea-stained coat, a gull feather in his hat and a smile that never reaches his eyes',
		position: { x: 1220, y: 560 },
		abilities: { str: 10, dex: 14, con: 10, int: 13, wis: 12, cha: 13 },
		hp: { current: 6, max: 6 },
		gold: 30,
		inventory: { equipped: { rightHand: { ...dagger } }, carried: [] },
		topics: [
			{ id: 'who', question: 'Who are you?', answer: 'A merchant. Of sorts. I move things that need moving, quietly.' },
			{
				id: 'cargo',
				question: 'What sort of things?',
				answer: 'Things the harbourmaster would tax, and things he would rather not know about. Nothing that bites. Usually.'
			},
			{
				id: 'job',
				question: 'Need any help?',
				friendlyOnly: true,
				answer:
					'Maybe. A crate of mine sits in a warehouse the Shippers\' Hall says is empty. Find out who is asking questions about it and I will make it worth your while.'
			}
		]
	}),
	npc({
		id: 'blushing-mermaid-lirra',
		name: 'Lirra Fairwind',
		gender: 'female',
		race: 'half-elf',
		description: 'a half-elf fiddler with salt-white hair, tuning her strings by the stage',
		position: { x: 330, y: 620 },
		abilities: { str: 8, dex: 14, con: 10, int: 11, wis: 10, cha: 15 },
		mood: 'friendly',
		gold: 12,
		inventory: { equipped: {}, carried: [{ id: 'fiddle', name: 'Fiddle', type: 'miscellanea', quantity: 1, weight: 1 }] },
		topics: [
			{
				id: 'song',
				question: 'Play us something?',
				answer: 'The Mermaid\'s Blush, then! Every sailor knows the words, and none of them can be sung in a temple.'
			},
			{
				id: 'pearls',
				question: 'Where do musicians play in this ward?',
				answer:
					'The Three Pearls, down by the harbour, pays best: silk on the walls and nobles slumming it. I play there on rest-days. Here pays in rum.'
			},
			{
				id: 'gossip',
				question: 'Heard any gossip?',
				answer:
					'Old Felhaur the fishmonger pulled something out of a shark last week. Not a ring, he says. Something that whispers. He keeps it under the ice.'
			}
		]
	})
];

// Just inside the front door, south
export const partyStart: Point[] = [
	{ x: 480, y: 955 },
	{ x: 540, y: 955 },
	{ x: 600, y: 955 },
	{ x: 510, y: 905 },
	{ x: 570, y: 905 }
];
