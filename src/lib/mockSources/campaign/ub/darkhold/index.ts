import type { Chapter } from '$lib/campaign/types';
import { GATE_LEVEL, TOWER_LEVEL, TZEL_LEVEL } from './levels';
import { townOthers } from './town';

export const darkhold: Chapter = {
	id: 'darkhold',
	name: 'Home Sweet Home, Darkhold',
	intro: `Darkhold is not a nice place, but the characters in this story aren't either, and with all its defects they call it home.

But you know, home is the place where they don't hang you in the public street, so when it looks like this is going to be the future, our friends immediately start feeling hungry for adventures far, far away.`,
	team: ['rondel', 'azeem', 'tzel', 'morgan', 'meriadoc'],
	scenes: [
		{
			id: 'rondel-vs-the-free-market',
			name: 'Rondel vs the free market',
			description: `Rondel has always had a strange concept of free market and fair competition, and when a fellow alchemist finally collects evidence that he spent the last 2 years blackmailing, robbing, murdering and in one case apparently eating the competition, Rondel thinks that it is the right time to visit his colleague for an open exchange of ideas about fair competition.

Of course he does that in the middle of the night, bringing his bodyguard along.`,
			characters: ['rondel', 'azeem'],
			level: TOWER_LEVEL
		},
		{
			id: 'tzel-gets-fired',
			name: 'Tzel gets fired',
			description: `One of the big problems of working as a prosecutor for an evil and corrupt regime that runs the city with an iron fist is that an even more evil and more corrupt regime might take its place.

And they don't send you a notification.

So one day Tzel gets a visit from the local guard, who says that he will be fired, and decapitated, effective immediately.`,
			characters: ['tzel'],
			level: TZEL_LEVEL
		},
		{
			id: 'so-long-darkhold',
			name: 'So long, Darkhold',
			description: 'Work in progress.',
			characters: ['rondel', 'azeem'],
			// Tzel and Morgan are in the town too, not in the party until Rondel wins them over
			others: townOthers,
			level: GATE_LEVEL
		}
	]
};
