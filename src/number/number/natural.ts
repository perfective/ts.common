import { isNonNegativeInteger } from './integer';

/**
 * A non-negative integer, according to the ISO 80000-2.
 *
 * @see {@link https://en.wikipedia.org/wiki/Natural_number}
 *
 * @since v0.5.0
 */
export type Natural = number;

/**
 * Returns `true` if a given number is a non-negative integer.
 *
 * Does not narrow the type of the value:
 * a `false` result can still be a number (for example, `1.5` or `-1`).
 *
 * @since v0.5.0
 */
export function isNatural(value: number): boolean {
    return isNonNegativeInteger(value);
}
