// Randomness for the rules, from the cryptographic generator (crypto.getRandomValues) rather than
// Math.random: its numbers are unpredictable and evenly spread, and integers are drawn by rejection
// sampling, so every face of a die is exactly as likely as the others

const POOL_SIZE = 256;
const pool = new Uint32Array(POOL_SIZE);
let next = POOL_SIZE;

// 32 random bits; the pool is refilled when used up, to call the generator less often
function randomUint32(): number {
	if (next === POOL_SIZE) {
		crypto.getRandomValues(pool);
		next = 0;
	}
	return pool[next++];
}

const RANGE_32 = 2 ** 32;

// A whole number from min to max, both included
export function randomInt(min: number, max: number): number {
	const span = max - min + 1;
	// Values at or above the last whole multiple of span would make the low results more likely: drawn again
	const limit = RANGE_32 - (RANGE_32 % span);
	let value: number;
	do value = randomUint32();
	while (value >= limit);
	return min + (value % span);
}

// A number from 0 included to 1 excluded, with 53 random bits like a full double
export function randomFloat(): number {
	const high = randomUint32() >>> 5; // 27 bits
	const low = randomUint32() >>> 6; // 26 bits
	return (high * 2 ** 26 + low) / 2 ** 53;
}
