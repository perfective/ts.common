import { assertIsNotNaN, NonNegativeNumber } from '../number/number';

/**
 * Returns the result of addition of the given numbers.
 * Returns `NaN` if either number is `NaN`.
 *
 * @since v0.4.0
 */
export function sum(augend: number, addend: number): number {
    return augend + addend;
}

/**
 * Returns the result of subtraction of a given `subtrahend` from a given `minuend`.
 * Returns `NaN` if either number is `NaN`.
 *
 * @since v0.4.0
 */
export function difference(minuend: number, subtrahend: number): number {
    return minuend - subtrahend;
}

/**
 * Returns the result of multiplication of given numbers.
 * Returns `NaN` if either number is `NaN`.
 *
 * @since v0.4.0
 */
export function product(multiplier: number, multiplicand: number): number {
    return multiplier * multiplicand;
}

/**
 * Returns the result of division of a given `dividend` by a given `divisor`.
 * Returns `NaN` if either number is `NaN`.
 * Returns `Infinity` or `-Infinity` if only the `divisor` is `0`, and `NaN` if both numbers are `0`.
 *
 * @since v0.4.0
 */
export function quotient(dividend: number, divisor: number): number {
    return dividend / divisor;
}

/**
 * Returns the remainder of division of a given `dividend` by a given `divisor`.
 * Returns `NaN` if either number is `NaN`.
 * Returns `NaN` if the `divisor` is `0`.
 *
 * @since v0.4.0
 */
export function remainder(dividend: number, divisor: number): number {
    return dividend % divisor;
}

/**
 * Returns the absolute value of a given number.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function absolute(value: number): NonNegativeNumber {
    assertIsNotNaN(value);
    return Math.abs(value);
}
