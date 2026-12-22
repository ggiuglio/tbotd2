import type { Level } from '$lib/mocks/levels';
import type { PartyMember } from '$lib/mocks/party';

// A story told in chapters, each in its own place, e.g. Darkhold or Waterdeep. Its characters are everyone the
// party is ever made of; chapters and scenes name those they need by id
export type Campaign = {
	id: string;
	name: string;
	characters: PartyMember[];
	chapters: Chapter[];
};

// A part of the story set in one place: its levels, by id (they join the other levels of the game, so the ids
// must be unique across all of them), and the scenes played in them, in order. The team is who it is about,
// by character id. Intros are plain text, paragraphs separated by a blank line
export type Chapter = {
	id: string;
	name: string;
	intro: string;
	team: string[];
	levels: Record<string, Level>;
	scenes: Scene[];
};

// What is played in one go: who of the team plays it, by character id, in the levels of the chapter it moves through,
// by id, starting in the first of them, where the party stands on the level's starting spots, see Level.partyStart
export type Scene = {
	id: string;
	title: string;
	intro: string;
	characters: string[];
	levels: string[];
};

// A scene, found by the id of its campaign and its own: scene ids are unique within a campaign
export type SceneRef = { campaign: string; scene: string };

// What a door leads to when going through it ends the scene, in place of a level's id (see Door.leadsTo):
// the next scene of the campaign starts, see throughUrl()
export const SCENE_END = 'scene-end';
