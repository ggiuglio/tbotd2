import type { Item } from '$lib/engine/types';
import type { CheckResult } from '$lib/rules/checks';

// A roll as the log writes it, e.g. "14 + 3 = 17 vs DC 15, success" or "12 - 1 = 11 vs AC 13, failure"
export function formatCheck(result: CheckResult): string {
	const sign = result.modifier < 0 ? '-' : '+';
	const outcome = result.success ? 'success' : 'failure';
	return `${result.roll} ${sign} ${Math.abs(result.modifier)} = ${result.total} vs ${result.against} ${result.dc}, ${outcome}`;
}

// e.g. "Torch ×3"
export function itemLabel(item: Item): string {
	return item.quantity > 1 ? `${item.name} ×${item.quantity}` : item.name;
}
