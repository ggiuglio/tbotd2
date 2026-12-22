import type { HitPoints, Item } from '$lib/engine/types';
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

// HP left at or under which a character is barely alive, whatever its maximum
const BARELY_ALIVE_HP = 2;

// How hurt a character looks, from the HP it has lost, e.g. "is bloodied"
export function healthCondition(hp: HitPoints): string {
	const lost = (hp.max - hp.current) / hp.max;
	if (lost <= 0) return 'is in top health';
	if (hp.current <= BARELY_ALIVE_HP) return 'is barely alive';
	if (lost >= 3 / 4) return 'is bloodied';
	if (lost >= 1 / 2) return 'is wounded and bleeding';
	return 'has a few cuts and bruises';
}
