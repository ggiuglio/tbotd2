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

type Settings = { interaction: Interaction; testMode: boolean };

function read(): Settings {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { interaction?: string; testMode?: unknown } | null;
		const known = INTERACTIONS.find(({ key }) => key === stored?.interaction);
		return { interaction: known?.key ?? DEFAULT_INTERACTION, testMode: stored?.testMode === true };
	} catch {
		// No storage, e.g. in a private window, or something else under the key
		return { interaction: DEFAULT_INTERACTION, testMode: false };
	}
}

class SettingsStore {
	#settings = $state<Settings>(read());

	get interaction() {
		return this.#settings.interaction;
	}

	set interaction(interaction: Interaction) {
		this.#store({ ...this.#settings, interaction });
	}

	// For trying things out: a campaign lists all its scenes, each to be played straight away, see CampaignDetails
	get testMode() {
		return this.#settings.testMode;
	}

	set testMode(testMode: boolean) {
		this.#store({ ...this.#settings, testMode });
	}

	// Kept for the next visit when the browser allows it
	#store(settings: Settings) {
		this.#settings = settings;
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
		} catch {
			// Not stored: the choice lasts until the page is closed
		}
	}
}

export const settingsStore = new SettingsStore();
