import type { Character, Item, Point } from '$lib/engine/types';

const cleaver: Item = { id: 'cleaver', name: 'Cleaver', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 6 }, strike: 'slash' };
const knife: Item = { id: 'dagger', name: 'Skinning Knife', type: 'weapon', quantity: 1, weight: 1, damage: { count: 1, sides: 4 }, strike: 'slash' };

// The master butcher of the guild, who sells meat; the tanner in the yard, who sells leather; and a slaughterman
export const npcs: Character[] = [
	{
		id: 'butchers-slaughterhouse-master',
		name: 'Bertram Gristle',
		description: 'a vast, red-faced man in a blood-stiff apron, the guild\'s brass cleaver badge on his chest',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 800, y: 530 },
		level: 2,
		abilities: { str: 15, dex: 10, con: 14, int: 10, wis: 10, cha: 10 },
		hp: { current: 13, max: 13 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: cleaver },
			carried: [
				{ id: 'smoked-sausage', name: 'Smoked Sausage', type: 'miscellanea', quantity: 10, weight: 0.5, forSale: true, price: 1 },
				{ id: 'ham', name: 'Smoked Ham', type: 'miscellanea', quantity: 3, weight: 6, forSale: true, price: 3 },
				{ id: 'rations', name: 'Rations of Salt Pork', type: 'miscellanea', quantity: 8, weight: 2, forSale: true, price: 2 },
				{ ...cleaver, quantity: 3, forSale: true, price: 4 }
			]
		},
		gold: 35,
		mood: 'neutral',
		topics: [
			{
				id: 'place',
				question: 'What is this place?',
				answer:
					'The slaughterhouse of the Guild of Butchers. The guild keeps it out here, by the Trollwall, so the North Ward does not have to smell what goes into its dinner. Killing floor, smokehouse, the tannery out back.'
			},
			{
				id: 'carts',
				question: 'Business good?',
				answer: 'Would be, if my carts arrived. Three short this tenday. Drivers too. Out here there is no Watch to tell, and the guild says it is my problem.'
			},
			{
				id: 'gutters',
				question: 'Who is "Gutters" in your ledger?',
				friendlyOnly: true,
				answer:
					'The Gutter Knives. I pay them twenty a tenday so they leave my carts alone, and they take the carts anyway. And at night... somebody uses my yard. I find the vats stirred in the morning. I do not look in them anymore.'
			},
			{
				id: 'directions',
				question: 'Where can we get a drink around here?',
				answer: 'The Endshift, by the wall. The Guard drink there, so it is the only place in the ward nobody robs you. Mostly.'
			}
		]
	},
	{
		id: 'butchers-slaughterhouse-tanner',
		name: 'Yeva Marrow',
		description: 'a wiry woman with stained arms to the elbow and a scarf tied over her nose',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 1340, y: 760 },
		level: 1,
		abilities: { str: 12, dex: 12, con: 13, int: 10, wis: 12, cha: 9 },
		hp: { current: 6, max: 6 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: knife },
			carried: [
				{ id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 2, weight: 10, armor: 'leather', forSale: true, price: 10 },
				{ id: 'hide-armor', name: 'Hide Armor', type: 'armor', quantity: 1, weight: 12, armor: 'hide', forSale: true, price: 12 },
				{ id: 'waterskin', name: 'Waterskin', type: 'miscellanea', quantity: 3, weight: 1, forSale: true, price: 1 },
				{ id: 'leather-pouch', name: 'Leather Pouch', type: 'miscellanea', quantity: 4, weight: 0.5, forSale: true, price: 1 }
			]
		},
		gold: 10,
		mood: 'neutral',
		topics: [
			{
				id: 'smell',
				question: 'How do you stand the smell?',
				answer: 'After the first year you stop smelling anything at all. Roses, bread, nothing. Small price. Leather pays.'
			},
			{
				id: 'vat',
				question: 'Anything wrong with that third vat?',
				answer:
					'It is not mine. I mean: I do not use it. It was stirred when I came in this morning, and the hides in it are not hides I put there. Master Gristle says leave it. I am leaving it.'
			},
			{
				id: 'ward',
				question: 'What is it like living in the Field Ward?',
				answer: 'You keep your door barred and your knife sharp. The Watch stop at the inner wall, the Guard look over our heads at the trolls. The Gutter Knives are the only law that comes this far.'
			}
		]
	},
	{
		id: 'butchers-slaughterhouse-slaughterman',
		name: 'Dunk',
		description: 'a huge, quiet slaughterman, a pole-axe over his shoulder and a cow\'s patience in his eyes',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		position: { x: 400, y: 450 },
		level: 1,
		abilities: { str: 16, dex: 9, con: 15, int: 7, wis: 10, cha: 8 },
		hp: { current: 10, max: 10 },
		baseMovement: 9,
		inventory: {
			equipped: {
				rightHand: { id: 'pole-axe', name: 'Pole-axe', type: 'twoHandedWeapon', quantity: 1, weight: 6, damage: { count: 1, sides: 10 }, strike: 'smash' },
				leftHand: { id: 'pole-axe', name: 'Pole-axe', type: 'twoHandedWeapon', quantity: 1, weight: 6, damage: { count: 1, sides: 10 }, strike: 'smash' }
			},
			carried: []
		},
		gold: 1,
		mood: 'neutral',
		topics: [
			{ id: 'work', question: 'What do you do here?', answer: 'Cows come in. Cows go to sleep. Dunk is very gentle.' },
			{
				id: 'night',
				question: 'Seen anyone here at night?',
				answer: 'Dunk sleeps in the smokehouse, it is warm. Men come in the yard, with lanterns and a cart. Dunk stays very quiet. Dunk is big, but there are many of them, and they have knives in their boots.'
			}
		]
	}
];

// Just inside the cart door, south
export const partyStart: Point[] = [
	{ x: 365, y: 755 },
	{ x: 415, y: 755 },
	{ x: 465, y: 755 },
	{ x: 515, y: 755 }
];
