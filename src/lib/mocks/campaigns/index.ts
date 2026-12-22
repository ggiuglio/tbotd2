import type { Campaign, Chapter, Scene, SceneRef } from '$lib/campaigns/types';
import type { Level } from '$lib/mocks/levels';
import type { PartyMember } from '$lib/mocks/party';
import { ub } from './ub';

// Temporary hardcoded campaigns, in the order they are listed
export const campaigns: Campaign[] = [ub];

export function campaign(id: string): Campaign | undefined {
	return campaigns.find((c) => c.id === id);
}

// The levels of every chapter of every campaign, by id, to join the other levels of the game
export const campaignLevels: Record<string, Level> = Object.fromEntries(
	campaigns.flatMap((c) => c.chapters.flatMap((chapter) => Object.entries(chapter.levels)))
);

// The scene, with the campaign and the chapter it is in; undefined when there is none
export function findScene(ref: SceneRef): { campaign: Campaign; chapter: Chapter; scene: Scene } | undefined {
	const found = campaign(ref.campaign);
	for (const chapter of found?.chapters ?? []) {
		const scene = chapter.scenes.find((s) => s.id === ref.scene);
		if (found && scene) return { campaign: found, chapter, scene };
	}
	return undefined;
}

// The campaign's characters with these ids, in that order
export function campaignCharacters(of: Campaign, ids: string[]): PartyMember[] {
	return ids.map((id) => {
		const character = of.characters.find((c) => c.id === id);
		if (!character) throw new Error(`The campaign ${of.id} has no character ${id}`);
		return character;
	});
}

// The first scene played in the level with this id, if any: the scene a reloaded page goes back to
export function sceneWith(levelId: string): SceneRef | undefined {
	for (const c of campaigns) {
		for (const chapter of c.chapters) {
			const scene = chapter.scenes.find((s) => s.levels.includes(levelId));
			if (scene) return { campaign: c.id, scene: scene.id };
		}
	}
	return undefined;
}

// The scene played after this one: the next in its chapter, or the first of the next chapter. Undefined after the last
export function sceneAfter(ref: SceneRef): SceneRef | undefined {
	const found = campaign(ref.campaign);
	const order = found?.chapters.flatMap((chapter) => chapter.scenes) ?? [];
	const next = order[order.findIndex((s) => s.id === ref.scene) + 1];
	return found && next && order.some((s) => s.id === ref.scene) ? { campaign: found.id, scene: next.id } : undefined;
}
