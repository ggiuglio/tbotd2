import type { ActionMode } from '$lib/engine/types';

// The inside of a 24x24 SVG for each action, drawn with strokes only
// What a cursor can show: an action, or the hand for using what is under the mouse
export type CursorIcon = ActionMode | 'use';

export const ACTION_ICONS: Record<CursorIcon, string> = {
	// Pointer arrow with a spark
	auto: '<path d="M9 9l11 4-4.5 1.5L14 19z" /><path d="M5 2v3M2 5h3M9.5 3.5L8 5M3.5 9.5L5 8" />',
	// Open hand
	use:
		'<path d="M18 11V6a2 2 0 0 0-4 0v5" /><path d="M14 10V4a2 2 0 0 0-4 0v6" /><path d="M10 10.5V6a2 2 0 0 0-4 0v8" />' +
		'<path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />',
	// Eye
	look: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z" /><circle cx="12" cy="12" r="2.5" />',
	// Speech bubble
	talk: '<path d="M4 5h16v11H10l-4 4v-4H4z" /><path d="M8 9h8M8 12h5" />',
	// Boot
	move: '<path d="M8 3h5v8l5 3c1.5.8 2 2 2 3v2H5V3z" /><path d="M5 19h15" />',
	// Sword
	attack:
		'<path d="M19 3l-9.5 9.5" /><path d="M19 3h-3l-8 8" /><path d="M19 3v3l-8 8" /><path d="M6.5 13.5l4 4" /><path d="M8.5 15.5L5 19" />',
	// Wand with sparks
	cast:
		'<path d="M4 20L13 11" /><path d="M15 5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" />' +
		'<path d="M20 2v3M18.5 3.5h3M20 13v2M19 14h2M7 4v2M6 5h2" />'
};

const CURSOR_SIZE = 32;
const INK = '#1f2a5c';

// A CSS cursor showing the icon, outlined in white so it shows on any background,
// with the hotspot in the middle
export function actionCursor(shown: CursorIcon): string {
	const icon = ACTION_ICONS[shown];
	const svg =
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${CURSOR_SIZE}" height="${CURSOR_SIZE}" ` +
		`fill="none" stroke-linecap="round" stroke-linejoin="round">` +
		`<g stroke="white" stroke-width="4">${icon}</g>` +
		`<g stroke="${INK}" stroke-width="1.8">${icon}</g></svg>`;
	const half = CURSOR_SIZE / 2;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${half} ${half}, pointer`;
}
