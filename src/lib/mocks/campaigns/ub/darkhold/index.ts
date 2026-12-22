import type { Chapter } from '$lib/campaigns/types';
import type { GameMap, Point } from '$lib/engine/types';
import type { Level } from '$lib/mocks/levels';
import { map as cryptMap } from '$lib/mocks/levels/crypt/map';
import { map as streetMap } from '$lib/mocks/levels/street/map';
import { tower } from './tower';
import { garden, GARDEN_ID, TOWER_ID } from './tower-garden';

// The levels of Darkhold still without maps of their own borrow the maps of others, empty and with every door
// that led to another level now leading nowhere, so the party stays in the scene
function placeholder(name: string, map: GameMap, partyStart: Point[]): Level {
	return {
		name,
		map: { ...map, doors: map.doors.map(({ leadsTo: _, ...door }) => door) },
		npcs: [],
		partyStart
	};
}

export const darkhold: Chapter = {
	id: 'darkhold',
	name: 'Home Sweet Home, Darkhold',
	intro: `Darkhold is not a nice place, but the characters in this story aren't either, and with all its defects they call it home.

But you know, home is the place where they don't hang you in the public street, so when it looks like this is going to be the future, our friends immediately start feeling hungry for adventures far, far away.`,
	team: ['rondel', 'azeem', 'tzel', 'morgan'],
	levels: {
		// Scene 1: the garden of the alchemist's tower, and the tower
		[GARDEN_ID]: garden,
		[TOWER_ID]: tower,
		// For now the Drunken Calf
		'darkhold-tzel': placeholder("Tzel's house", cryptMap, [{ x: 170, y: 290 }]),
		// For now the street in front of the old manor
		'darkhold-gate': placeholder('The gate of Darkhold', streetMap, [
			{ x: 180, y: 400 },
			{ x: 180, y: 450 },
			{ x: 180, y: 500 },
			{ x: 180, y: 550 }
		])
	},
	scenes: [
		{
			id: 'rondel-vs-the-free-market',
			title: 'Rondel vs the free market',
			intro: `Rondel has always had a strange concept of free market and fair competition, and when a fellow alchemist finally collects evidence that he spent the last 2 years blackmailing, robbing, murdering and in one case apparently eating the competition, Rondel thinks that it is the right time to visit his colleague for an open exchange of ideas about fair competition.

Of course he does that in the middle of the night, bringing his bodyguard along.`,
			characters: ['rondel', 'azeem'],
			levels: [GARDEN_ID, TOWER_ID]
		},
		{
			id: 'tzel-gets-fired',
			title: 'Tzel gets fired',
			intro: `One of the big problems of working as a prosecutor for an evil and corrupt regime that runs the city with an iron fist is that an even more evil and more corrupt regime might take its place.

And they don't send you a notification.

So one day Tzel gets a visit from the local guard, who says that he will be fired, and decapitated, effective immediately.`,
			characters: ['tzel'],
			levels: ['darkhold-tzel']
		},
		{
			id: 'so-long-darkhold',
			title: 'So long, Darkhold',
			intro: 'Work in progress.',
			characters: ['tzel', 'rondel', 'azeem', 'morgan'],
			levels: ['darkhold-gate']
		}
	]
};
