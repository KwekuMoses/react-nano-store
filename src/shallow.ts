/**
 * Compares two values one level deep: same reference/primitive via
 * `Object.is`, or same object with every key's value also equal via
 * `Object.is`. Does not compare nested objects deeply.
 */
export function shallow<T>(a: T, b: T): boolean {
	if (Object.is(a, b)) return true;

	if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) {
		return false;
	}

	const keysA = Object.keys(a);
	const keysB = Object.keys(b);
	if (keysA.length !== keysB.length) return false;

	return keysA.every((key) => Object.is((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]));
}
