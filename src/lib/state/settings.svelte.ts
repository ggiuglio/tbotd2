// How the player acts on the map, two ways being tried out:
// - autoAction: an extra action among the others, which picks what to do from what is under the mouse
// - actionOverlays: the actions on offer for the thing under the mouse show as icons over it, and clicking
//   one does it
export type Interaction = 'autoAction' | 'actionOverlays';

export const INTERACTIONS: { key: Interaction; label: string; hint: string }[] = [
	{
		key: 'autoAction',
		label: 'Auto action',
		hint: 'An extra action that picks what to do from what is under the mouse.'
	},
	{
		key: 'actionOverlays',
		label: 'Action overlays',
		hint: 'The actions on offer show as icons over what is under the mouse.'
	}
];

// The settings live in the browser, apart from the saved games: they belong to the player, not to a game
const STORAGE_KEY = 'tbotd2:settings';
const DEFAULT_INTERACTION: Interaction = 'autoAction';

function read(): Interaction {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { interaction?: string } | null;
		const known = INTERACTIONS.find(({ key }) => key === stored?.interaction);
		return known?.key ?? DEFAULT_INTERACTION;
	} catch {
		// No storage, e.g. in a private window, or something else under the key
		return DEFAULT_INTERACTION;
	}
}

class SettingsStore {
	#interaction = $state<Interaction>(read());

	get interaction() {
		return this.#interaction;
	}

	// Kept for the next visit when the browser allows it
	set interaction(interaction: Interaction) {
		this.#interaction = interaction;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify({ interaction }));
		} catch {
			// Not stored: the choice lasts until the page is closed
		}
	}
}

export const settingsStore = new SettingsStore();
