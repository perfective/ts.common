import { typeException } from '../../error/exception/exception';

/**
 * Nominal type for the {@linkcode Number.POSITIVE_INFINITY}.
 *
 * @since v0.11.0
 */
export type PositiveInfinity = typeof Number.POSITIVE_INFINITY;

/**
 * Nominal type for the {@linkcode Number.NEGATIVE_INFINITY}.
 *
 * @since v0.11.0
 */
export type NegativeInfinity = typeof Number.NEGATIVE_INFINITY;

/**
 * Nominal type for positive or negative infinity.
 *
 * @since v0.11.0
 */
// eslint-disable-next-line @typescript-eslint/no-duplicate-type-constituents -- for readability.
export type Infinity = PositiveInfinity | NegativeInfinity;

/**
 * Returns `true` if the given value is a positive or negative {@linkcode Infinity}.
 *
 * @since v0.11.0
 */
export function isInfinity(value: number): boolean {
    return [Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY].includes(value);
}

/**
 * Nominal type for a number that is not {@linkcode Infinity}, nor `NaN`.
 *
 * @since v0.11.0
 */
export type FiniteNumber = number;

/**
 * Returns `true` if a given value is not positive or negative {@linkcode Infinity} and is not `NaN`.
 *
 * @since v0.11.0
 */
export function isFinite(value: number): boolean {
    return Number.isFinite(value);
}

/**
 * Asserts that a given value is a finite number.
 *
 * @throws {Exception} - if the given value is `NaN` or is positive or negative infinity.
 *
 * @since v0.11.0
 */
export function assertIsFinite(value: number): asserts value is FiniteNumber;

/**
 * Asserts that a given value is a finite number.
 *
 * @throws {Exception} - if the given value is `NaN` or is positive or negative infinity.
 *
 * @since v0.11.0
 */
export function assertIsFinite(name: string, value: number): asserts value is FiniteNumber;

export function assertIsFinite(arg1: number | string, arg2?: number): void {
    const [name, value] = typeof arg1 === 'string' ? [arg1, arg2] : ['value', arg1];

    if (Number.isFinite(value)) {
        return;
    }

    throw typeException(name, 'FiniteNumber', String(value));
}
