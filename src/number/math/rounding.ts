import { assertIsNotNaN } from '../number/number';

/**
 * Returns the integer nearest to a given number.
 * Rounds a number halfway between two integers up (toward +∞):
 * `rounded(2.5)` is `3`, and `rounded(-2.5)` is `-2`.
 * Returns `-0` if a negative number becomes `0`: `rounded(-0.4)` is `-0`.
 * Returns `Infinity` if the given value is `Infinity`.
 * Returns `-Infinity` if the given value is `-Infinity`.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function rounded(value: number): number {
    assertIsNotNaN(value);
    return Math.round(value);
}

/**
 * Returns the largest integer less than or equal to a given number.
 * Returns `Infinity` if the given value is `Infinity`.
 * Returns `-Infinity` if the given value is `-Infinity`.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function roundedDown(value: number): number {
    assertIsNotNaN(value);
    return Math.floor(value);
}

/**
 * Returns the smallest integer greater than or equal to a given number.
 * Returns `-0` if a negative number becomes `0`: `roundedUp(-0.5)` is `-0`.
 * Returns `Infinity` if the given value is `Infinity`.
 * Returns `-Infinity` if the given value is `-Infinity`.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function roundedUp(value: number): number {
    assertIsNotNaN(value);
    return Math.ceil(value);
}

/**
 * Returns the nearest 32-bit single precision float representation of a number.
 * Returns `Infinity` or `-Infinity` if the given value is too large for a 32-bit float:
 * `roundedToFloat32(1e39)` is `Infinity`.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function roundedToFloat32(value: number): number {
    assertIsNotNaN(value);
    return Math.fround(value);
}

/**
 * Returns a floating-point number truncated to its integer part.
 * Returns `-0` if a negative number becomes `0`: `truncated(-0.5)` is `-0`.
 * Returns `Infinity` if the given value is `Infinity`.
 * Returns `-Infinity` if the given value is `-Infinity`.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function truncated(value: number): number {
    assertIsNotNaN(value);
    return Math.trunc(value);
}
