import { Unary } from '../../function/function/unary';

/**
 * A number of digits after the decimal point: an integer from `0` to `20`.
 *
 * @since v0.3.0
 */
export type Digits = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
    | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20;

/**
 * A number of significant digits (all digits, before and after the decimal point): an integer from `1` to `21`.
 *
 * @since v0.3.0
 */
export type Precision = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
    | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21;

/**
 * Creates a function that returns the input number in exponential notation
 * rounded to a given number of `fraction` digits.
 *
 * @since v0.3.0
 */
export function exponential(fraction: Digits): Unary<number, string> {
    return (value: number): string => value.toExponential(fraction);
}

/**
 * Creates a function that returns the input number in fixed-point notation with a given number of `fraction` digits.
 * If the absolute value of the input is `1e21` or greater, the function returns it in exponential notation,
 * as `Number.prototype.toFixed()` does: `fixed(2)(1e21)` is `'1e+21'`.
 *
 * @since v0.3.0
 */
export function fixed(fraction: Digits): Unary<number, string> {
    return (value: number): string => value.toFixed(fraction);
}

/**
 * Creates a function that returns the input number in fixed-point or exponential notation
 * rounded to a given `precision`.
 *
 * @since v0.3.0
 */
export function precision(precision: Precision): Unary<number, string> {
    return (value: number): string => value.toPrecision(precision);
}
