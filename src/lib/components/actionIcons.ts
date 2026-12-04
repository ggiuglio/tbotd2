import type { ActionMode } from './ActionPanel.svelte';

// The inside of a 24x24 SVG for each action, drawn with strokes only
export const ACTION_ICONS: Record<ActionMode, string> = {
	// Eye
	look: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" />',
	// Speech bubble
	talk: '<path d="M4 5h16v11H10l-4 4v-4H4z" /><path d="M8 9h8M8 12h5" />',
	// Boot
	move: '<path d="M8 3h5v8l5 3c1.5.8 2 2 2 3v2H5V3z" /><path d="M5 19h15" />',
	// Sword
	attack:
		'<path d="M19 3l-9.5 9.5" /><path d="M19 3h-3l-8 8" /><path d="M19 3v3l-8 8" /><path d="M6.5 13.5l4 4" /><path d="M8.5 15.5L5 19" />'
};

const CURSOR_SIZE = 32;
const INK = '#1f2a5c';

// A CSS cursor showing the action's icon, outlined in white so it shows on any background,
// with the hotspot in the middle
export function actionCursor(mode: ActionMode): string {
	const icon = ACTION_ICONS[mode];
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${CURSOR_SIZE}" height="${CURSOR_SIZE}" ` +
		`fill="none" stroke-linecap="round" stroke-linejoin="round">` +
		`<g stroke="white" stroke-width="4">${icon}</g>` +
		`<g stroke="${INK}" stroke-width="1.8">${icon}</g></svg>`;
	const half = CURSOR_SIZE / 2;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${half} ${half}, pointer`;
}
