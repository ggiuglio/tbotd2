import type { Character } from '$lib/engine/types';
import { guard, spots, townsfolk } from '../castle-waterdeep/kit';

const ID = 'piergeirons-palace';

// The herald in the audience hall, two guards of the palace, the magisters' secretary and a petitioner
export const npcs: Character[] = [
	townsfolk(
		{
			id: `${ID}-herald`,
			name: 'Herald Korbos Tarn',
			description: 'a tall herald in a blue tabard with a silver staff of office and a voice made for large rooms',
			race: 'human',
			gender: 'male',
			position: { x: 930, y: 260 },
			topics: [
				{
					id: 'audience',
					question: 'Can we see the Open Lord?',
					answer: 'The Open Lord hears petitions here on the first day of each tenday. Give me your names and your matter, and you will be called. In time.'
				},
				{
					id: 'lords',
					question: 'Who are the Lords of Waterdeep?',
					answer: 'The Masked Lords rule the city in secret, and only the Open Lord shows a face. Any of them might be standing beside you. Mind your manners, accordingly.'
				},
				{
					id: 'chair',
					question: 'Whose chair is that?',
					answer: 'Piergeiron the Paladinson\'s, who ruled from it for most of a century. Every Open Lord since has sat in it, and none has had it gilded.'
				}
			]
		},
		{ cha: 14 }
	),
	guard({
		id: `${ID}-guard-door`,
		name: 'Palace Guard',
		description: 'a palace guard in a polished breastplate and a blue cloak, very still',
		race: 'human',
		gender: 'female',
		position: { x: 740, y: 980 },
		topics: [
			{ id: 'rules', question: 'May we go in?', answer: 'The audience hall and the magisters\' waiting room are open to all citizens. The rest of the palace is not.' },
			{ id: 'castle', question: 'Where is the Castle?', answer: 'Up the hill, on the flank of the mountain. The guard\'s business is there; the city\'s is here.' }
		]
	}),
	guard({
		id: `${ID}-guard-hall`,
		name: 'Palace Guard',
		description: 'a palace guard beside the dais, halberd grounded, eyes on every hand',
		race: 'half-elf',
		gender: 'male',
		position: { x: 760, y: 250 },
		topics: [{ id: 'chair', question: 'Can we sit in the chair?', answer: 'No.' }]
	}),
	townsfolk(
		{
			id: `${ID}-secretary`,
			name: 'Secretary Ondra Lathe',
			description: 'a brisk woman in black with ink-stained cuffs and a stack of forms to hand you',
			race: 'human',
			gender: 'female',
			position: { x: 330, y: 830 },
			topics: [
				{
					id: 'magisters',
					question: 'What do the magisters do?',
					answer: 'They judge crimes and quarrels in the Lords\' name. Bring a complaint, fill in a form from the cabinet, and wait on the benches. The wait is the longest part.'
				},
				{
					id: 'temples',
					question: 'Where can we find a temple?',
					answer: 'The Spires of the Morning for Lathander, the Font of Knowledge for Oghma: both in this ward, north of the Palace.'
				}
			]
		},
		{ int: 13 }
	),
	townsfolk({
		id: `${ID}-petitioner`,
		name: 'Master Dunnet Hollow',
		description: 'a nervous merchant rehearsing his petition under his breath',
		race: 'halfling',
		gender: 'male',
		position: { x: 550, y: 410 },
		topics: [
			{
				id: 'petition',
				question: 'What is your petition?',
				answer: 'Taxes! Three different tax collectors came to my shop in one tenday, each with a different seal. At least two are frauds. Possibly all three.'
			}
		]
	})
];

// Just inside the palace doors
export const partyStart = spots(782, 1055, 4, 45, 0);
