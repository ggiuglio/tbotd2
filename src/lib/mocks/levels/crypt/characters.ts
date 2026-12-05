import type { Character } from '$lib/engine/types';
import { inventories } from './inventories';

// Temporary hardcoded characters, to be replaced by a real source.
// The party starts at the entrance of the inn; the enemies wait two levels down
export const characters: Character[] = [
	// The party
	{
		id: 'borin',
		token: '/tokens/borin.svg',
		name: 'Borin',
		description: 'a broad-shouldered dwarf warrior in dented chain mail, longsword and shield ready',
		type: 'PG',
		size: 'medium',
		position: { x: 170, y: 290 },
		level: 1,
		abilities: { str: 18, dex: 12, con: 16, int: 10, wis: 10, cha: 8 },
		hp: { current: 20, max: 20 },
		baseMovement: 9,
		inventory: inventories.borin,
		gold: 20
	},
	{
		id: 'aria',
		token: '/tokens/aria.svg',
		name: 'Aria',
		description: 'a lithe elf thief in dark leathers, a blade at each hip and a bow across her back',
		type: 'PG',
		size: 'medium',
		position: { x: 170, y: 360 },
		level: 1,
		abilities: { str: 10, dex: 18, con: 12, int: 14, wis: 12, cha: 12 },
		hp: { current: 13, max: 13 },
		baseMovement: 9,
		inventory: inventories.aria,
		gold: 15
	},
	{
		id: 'cedric',
		token: '/tokens/cedric.svg',
		name: 'Cedric',
		description: 'a tall paladin in polished plate, a warhammer at his belt and a sunburst on his shield',
		type: 'PG',
		size: 'medium',
		position: { x: 170, y: 430 },
		level: 1,
		abilities: { str: 16, dex: 10, con: 14, int: 10, wis: 12, cha: 16 },
		hp: { current: 18, max: 18 },
		baseMovement: 9,
		inventory: inventories.cedric,
		gold: 30
	},

	// The inn
	{
		id: 'innkeeper',
		token: '/tokens/innkeeper.svg',
		name: 'Innkeeper',
		description: 'a nervous, round-faced man wiping his hands on a stained apron',
		type: 'PNG',
		size: 'medium',
		position: { x: 650, y: 160 },
		level: 1,
		abilities: { str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10 },
		hp: { current: 4, max: 4 },
		baseMovement: 9,
		inventory: inventories.innkeeper,
		gold: 80,
		mood: 'neutral',
		topics: [
			{
				id: 'haunted',
				question: 'They say this inn is haunted.',
				answer:
					'That is what I told folk too. Scratching under the floor, howls at night. But ghosts do not steal hams.'
			},
			{
				id: 'infestation',
				question: 'What is under the floor, then?',
				answer:
					'Goblins! In the old crypt beneath my cellar. A whole nest of them, and something big down there with them: I hear it roar when the moon is up.'
			},
			{
				id: 'cellar',
				question: 'How do we get down there?',
				answer:
					'The cellar door, at the back of the room. Steps go down to the crypt, and the crypt goes further down still. A madman lives in the crypt, mind him.'
			},
			{
				id: 'reward',
				question: 'What is in it for us?',
				answer: 'Whatever you find down there is yours, and drinks on the house for a year. Supplies at a fair price, too.'
			}
		]
	},

	// The crypt
	{
		id: 'hermit',
		token: '/tokens/hermit.svg',
		name: 'Mad Hermit',
		description: 'a gaunt man in rags, muttering to the bones and waving a thighbone, his eyes wide and wild',
		type: 'PNG',
		size: 'medium',
		position: { x: 760, y: 1060 },
		level: 1,
		abilities: { str: 10, dex: 12, con: 10, int: 12, wis: 6, cha: 10 },
		hp: { current: 6, max: 6 },
		baseMovement: 9,
		inventory: inventories.hermit,
		gold: 0,
		mood: 'hostile',
		attitude: 'aggressive',
		topics: [
			{
				id: 'who',
				question: 'Who are you?',
				answer: 'Keeper of the dead! Somebody has to listen to them, now the green ones are below.'
			},
			{
				id: 'below',
				question: 'What is below?',
				answer:
					'Goblins, behind the iron door. And the big one, the one that eats them when they are slow. Thump, thump!'
			},
			{
				id: 'chest',
				question: 'What is in that chest?',
				friendlyOnly: true,
				answer:
					'The knight\'s blade, the one that shines! Its key sleeps with the dead: count the niches along the south wall from the west, the third one, with the crooked slab. Inspect it closely, the key is under the slab!'
			}
		]
	},

	// The goblin lair: pikes charge, bows hold back
	goblin('goblin-pike-1', 'Pike Goblin', 'a wiry goblin gripping a pike twice its own height', { x: 1300, y: 900 }, 'aggressive'),
	goblin('goblin-pike-2', 'Pike Goblin', 'a snarling goblin with a pike and a necklace of teeth', { x: 1300, y: 1250 }, 'aggressive'),
	goblin('goblin-bow-1', 'Goblin Archer', 'a squinting goblin with a shortbow, arrow already nocked', { x: 1540, y: 820 }, 'defensive'),
	goblin('goblin-bow-2', 'Goblin Archer', 'a hunched goblin archer behind a crate', { x: 1540, y: 1280 }, 'defensive'),

	// The ogre's den
	{
		id: 'ogre',
		token: '/tokens/ogre.svg',
		name: 'Ogre',
		description: 'a hulking ogre twice the height of a man, dragging a club made from a tree trunk',
		type: 'PNG',
		size: 'large',
		position: { x: 1830, y: 1030 },
		level: 4,
		abilities: { str: 19, dex: 8, con: 16, int: 5, wis: 7, cha: 7 },
		hp: { current: 32, max: 32 },
		baseMovement: 9,
		inventory: inventories.ogre,
		gold: 25,
		mood: 'hostile',
		attitude: 'aggressive',
		topics: [
			{ id: 'talk', question: 'Can we talk about this?', answer: 'OGRE SMASH TALKY ONES!' }
		]
	}
];

function goblin(
	id: string,
	name: string,
	description: string,
	position: { x: number; y: number },
	attitude: 'aggressive' | 'defensive'
): Character {
	return {
		id,
		name,
		description,
		token: `/tokens/goblin-${id.includes('pike') ? 'pike' : 'archer'}.svg`,
		type: 'PNG',
		size: 'medium',
		position,
		level: 1,
		abilities: { str: 10, dex: 14, con: 10, int: 8, wis: 8, cha: 8 },
		hp: { current: 7, max: 7 },
		baseMovement: 6,
		inventory: inventories[id],
		gold: 2,
		mood: 'hostile',
		attitude,
		topics: [{ id: 'boss', question: 'Who leads you?', answer: 'Big Ogre! He eats talky ones like you.' }]
	};
}
