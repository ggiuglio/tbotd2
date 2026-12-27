import type { Character, Point } from '$lib/engine/types';
import type { PartyMember } from '$lib/level/types';

// A story told in chapters, each in its own place, e.g. Darkhold or Waterdeep. Its characters are everyone the
// party is ever made of; chapters and scenes name those they need by id
export type Campaign = {
	id: string;
	name: string;
	characters: PartyMember[];
	chapters: Chapter[];
};

// A part of the story set in one place, and the scenes played in it, in order. The team is who it is about,
// by character id. Intros are plain text, paragraphs separated by a blank line
export type Chapter = {
	id: string;
	name: string;
	intro: string;
	team: string[];
	scenes: Scene[];
};

// What is played in one go: its description is shown first, then its characters, by id, play the level with this id,
// starting where the level says, see Level.start. The others are characters of the campaign who are there without
// being in the party
export type Scene = {
	id: string;
	name: string;
	description: string;
	characters: string[];
	others?: SceneOther[];
	level: string;
};

// A character of the campaign who is in a scene without being in the party, e.g. until it joins: the character
// itself is the campaign's, by id, as every other in its initial state. The scene only says where it stands (the id
// of a map or a place of its level, and the spot) and what it is like there as an NPC: its mood, its team, what it
// can be asked about
export type SceneOther = {
	id: string;
	area: string;
	position: Point;
	role: Pick<Character, 'mood'> & Partial<Omit<Character, 'id' | 'type' | 'position' | 'mood'>>;
};

// A scene, found by the id of its campaign and its own: scene ids are unique within a campaign
export type SceneRef = { campaign: string; scene: string };

// What a door leads to when going through it ends the scene, in place of a map's or a place's id (see Door.leadsTo):
// the next scene of the campaign comes up, see throughUrl()
export const SCENE_END = 'scene-end';
