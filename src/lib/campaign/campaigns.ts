import { relinked } from '$lib/engine/characters';
import type { Character } from '$lib/engine/types';
import { hasAreaIn } from '$lib/level/levels';
import type { PartyMember } from '$lib/level/types';
import { listCampaigns, loadCampaign } from '$lib/mocks';
import type { Campaign, Scene, SceneRef } from './types';

// The scene played when nothing says which: free play, the starting party in Waterdeep
export const FREE_PLAY: SceneRef = { campaign: 'free-play', scene: 'free-play' };

// The campaign's characters with these ids, in that order
export function campaignCharacters(of: Campaign, ids: string[]): PartyMember[] {
	return ids.map((id) => {
		const character = of.characters.find((c) => c.id === id);
		if (!character) throw new Error(`The campaign ${of.id} has no character ${id}`);
		// What they hold in both hands is one item again, see relinked()
		const { position: _, ...member } = relinked({ ...character, position: { x: 0, y: 0 } } as Character);
		return member;
	});
}

// The scene of a campaign, with who plays it: its characters as the campaign has them. Undefined when there is none
export function findScene(ref: SceneRef): { scene: Scene; characters: PartyMember[] } | undefined {
	const campaign = loadCampaign(ref.campaign);
	const scene = campaign?.chapters.flatMap((chapter) => chapter.scenes).find((s) => s.id === ref.scene);
	return campaign && scene ? { scene, characters: campaignCharacters(campaign, scene.characters) } : undefined;
}

// The address of the page that introduces a scene, with the way to play it
export function sceneUrl(ref: SceneRef): string {
	return `/campaigns/${encodeURIComponent(ref.campaign)}/${encodeURIComponent(ref.scene)}`;
}

// The first scene played in a level with this area (a map or a place, by id), if any: the scene a reloaded page
// goes back to
export function sceneWith(areaId: string): SceneRef | undefined {
	for (const c of listCampaigns()) {
		for (const chapter of c.chapters) {
			const scene = chapter.scenes.find((s) => hasAreaIn(s.level, areaId));
			if (scene) return { campaign: c.id, scene: scene.id };
		}
	}
	return undefined;
}

// The scene played after this one: the next in its chapter, or the first of the next chapter. Undefined after the last
export function sceneAfter(ref: SceneRef): SceneRef | undefined {
	const found = loadCampaign(ref.campaign);
	const order = found?.chapters.flatMap((chapter) => chapter.scenes) ?? [];
	const next = order[order.findIndex((s) => s.id === ref.scene) + 1];
	return found && next && order.some((s) => s.id === ref.scene) ? { campaign: found.id, scene: next.id } : undefined;
}
