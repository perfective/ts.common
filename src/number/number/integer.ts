/**
 * A positive natural number, zero, and negative integer number.
 *
 * @since v0.6.0
 */
export type Integer = number;

/**
 * Returns `true` if a given number is an integer.
 * Returns `false` for `undefined`.
 *
 * @since v0.6.0
 */
export function isInteger(value: number | undefined): boolean {
    // eslint-disable-next-line unicorn/prefer-number-is-safe-integer -- true for integers above MAX_SAFE_INTEGER
    return Number.isInteger(value);
}

/**
 * An integer from `-(2^53 - 1)` to `2^53 - 1`, inclusive.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger}
 *
 * @since v0.6.0
 */
export type SafeInteger = number;

/**
 * Returns `true` if a given number is from `-(2^53 - 1)` to `2^53 - 1`, inclusive.
 * Returns `false` for `undefined`.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isSafeInteger}
 *
 * @since v0.6.0
 */
export function isSafeInteger(value: number | undefined): boolean {
    return Number.isSafeInteger(value);
}

/**
 * An integer that is greater than or equal to 0.
 *
 * @since v0.6.0
 */
export type NonNegativeInteger = number;

/**
 * Returns `true` if a given number is an integer and is greater than or equal to 0.
 * Returns `false` for `undefined`.
 *
 * @since v0.6.0
 */
export function isNonNegativeInteger(value: number | undefined): boolean {
    return value !== undefined && value >= 0 && isInteger(value);
}

/**
 * An integer that is greater than 0.
 *
 * @since v0.6.0
 */
export type PositiveInteger = number;

/**
 * Returns `true` if a given number is an integer and is greater than 0.
 * Returns `false` for `undefined`.
 *
 * @since v0.6.0
 */
export function isPositiveInteger(value: number | undefined): boolean {
    return value !== undefined && value > 0 && isInteger(value);
}

/**
 * An integer that is less than or equal to 0.
 *
 * @since v0.6.0
 */
export type NonPositiveInteger = number;

/**
 * Returns `true` if a given number is an integer and is less than or equal to 0.
 * Returns `false` for `undefined`.
 *
 * @since v0.6.0
 */
export function isNonPositiveInteger(value: number | undefined): boolean {
    return value !== undefined && value <= 0 && isInteger(value);
}

/**
 * An integer that is less than 0.
 *
 * @since v0.6.0
 */
export type NegativeInteger = number;

/**
 * Returns `true` if a given number is an integer and is less than 0.
 * Returns `false` for `undefined`.
 *
 * @since v0.6.0
 */
export function isNegativeInteger(value: number | undefined): boolean {
    return value !== undefined && value < 0 && isInteger(value);
}
