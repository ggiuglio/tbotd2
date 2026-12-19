import type { Character, Item, Point } from '$lib/engine/types';

const longsword: Item = { id: 'longsword', name: 'Longsword', type: 'weapon', quantity: 1, weight: 3, damage: { count: 1, sides: 8 }, strike: 'slash' };
const shield: Item = { id: 'shield', name: 'Shield', type: 'shield', quantity: 1, weight: 6, armorClassBonus: 2 };
const leather: Item = { id: 'leather-armor', name: 'Leather Armor', type: 'armor', quantity: 1, weight: 10, armor: 'leather' };
const chainMail: Item = { id: 'chain-mail', name: 'Chain Mail', type: 'armor', quantity: 1, weight: 40, armor: 'chainMail' };
const greataxe: Item = {
	id: 'greataxe',
	name: 'Greataxe',
	type: 'twoHandedWeapon',
	quantity: 1,
	weight: 7,
	damage: { count: 1, sides: 12 },
	strike: 'slash'
};

// The barkeep, who sells ale and gear for the road; a captain hiring swords; and a sellsword between contracts.
// The two of them fight for a living, unlike the townsfolk upstairs
export const npcs: Character[] = [
	{
		id: 'bowels-of-the-earth-barkeep',
		name: 'Grusk',
		description: 'a scarred half-orc with one ear, polishing a tankard that will never be clean',
		type: 'PNG',
		size: 'medium',
		gender: 'male',
		race: 'half-orc',
		position: { x: 125, y: 550 },
		level: 2,
		abilities: { str: 15, dex: 10, con: 14, int: 9, wis: 11, cha: 8 },
		hp: { current: 14, max: 14 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: { id: 'club', name: 'Club', type: 'weapon', quantity: 1, weight: 2, damage: { count: 1, sides: 4 }, strike: 'smash' } },
			carried: [
				{ id: 'ale', name: 'Mug of Dark Ale', type: 'miscellanea', quantity: 10, weight: 1, forSale: true, price: 1 },
				{ id: 'rations', name: 'Rations', type: 'miscellanea', quantity: 6, weight: 2, forSale: true, price: 2 },
				{ id: 'whetstone', name: 'Whetstone', type: 'miscellanea', quantity: 3, weight: 1, forSale: true, price: 1 },
				{ id: 'healing-potion', name: 'Potion of Healing', type: 'miscellanea', quantity: 2, weight: 0.5, forSale: true, price: 30 },
				{ ...leather, forSale: true, price: 10 }
			]
		},
		gold: 45,
		mood: 'neutral',
		topics: [
			{
				id: 'place',
				question: 'What is this place?',
				answer: 'Where swords come to be hired. You want a job, read the board. You want a fight, take it up the stairs. Down here we drink.'
			},
			{
				id: 'rules',
				question: 'Any rules?',
				answer: 'Blades on the rack if you mean to stay long. No company fights another under my vault. Break a chair, buy a chair.'
			},
			{
				id: 'directions',
				question: 'What else is nearby?',
				answer:
					"The Plinth, the big temple, right up the street: the priests there patch up anyone who pays. The Unicorn's Horn next door, if you have just been paid. Nobody from down here goes in there twice."
			}
		]
	},
	{
		id: 'bowels-of-the-earth-captain',
		name: 'Captain Ylsa Varn',
		description: 'a grey-haired woman in a brigandine, a wolf-head brooch at her throat, reading a contract with a frown',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 995, y: 470 },
		level: 3,
		abilities: { str: 14, dex: 12, con: 13, int: 12, wis: 13, cha: 13 },
		hp: { current: 20, max: 20 },
		baseMovement: 9,
		inventory: {
			equipped: { rightHand: longsword, leftHand: shield, body: chainMail },
			carried: [{ id: 'strongbox-key', name: "Wolf's Head Key", type: 'miscellanea', quantity: 1, weight: 0.1, unlocks: ['bowels-of-the-earth-strongbox'] }]
		},
		gold: 30,
		mood: 'neutral',
		topics: [
			{
				id: 'company',
				question: 'Who are you with?',
				answer: 'The Grey Wolves. Thirty swords, caravan work mostly. We could use three more who know which end of a blade to hold.'
			},
			{
				id: 'job',
				question: 'Do you have work for us?',
				answer:
					'A caravan leaves the North Gate in ten days. Guard it to Daggerford and back, two gold a day each and found. Come back when you are ready to sign.'
			},
			{
				id: 'banner',
				question: 'The board says you lost a banner.',
				friendlyOnly: true,
				answer:
					'Stolen, off our wagon in the Field Ward. No Watch out there to ask. A gang that calls itself the Gutter Knives has it, I am told, and wants it bought back. I would rather it were taken back.'
			}
		]
	},
	{
		id: 'bowels-of-the-earth-sellsword',
		name: 'Brakka',
		description: 'a huge, cheerful woman with forearms like hams, a greataxe leaning against her chair',
		type: 'PNG',
		size: 'medium',
		gender: 'female',
		position: { x: 580, y: 530 },
		level: 2,
		abilities: { str: 16, dex: 10, con: 14, int: 8, wis: 10, cha: 11 },
		hp: { current: 16, max: 16 },
		baseMovement: 9,
		inventory: { equipped: { rightHand: greataxe, leftHand: greataxe, body: leather }, carried: [] },
		gold: 6,
		mood: 'friendly',
		topics: [
			{
				id: 'wrestle',
				question: 'You are the arm-wrestling champion?',
				answer: 'Forty-one and none lost. Sit down and make it forty-two. Loser buys.'
			},
			{
				id: 'rumour',
				question: 'Heard any rumours?',
				answer:
					'The butchers of the Field Ward are hiring guards for their slaughterhouse. Guards! For cows! Something has been getting in at night, they say, and it is not taking the meat.'
			}
		]
	}
];

// On the stair, just below the door to the street
export const partyStart: Point[] = [
	{ x: 527, y: 150 },
	{ x: 573, y: 150 },
	{ x: 527, y: 205 },
	{ x: 573, y: 205 }
];
