import { typeException } from '../../error/exception/exception';

/**
 * A number that is greater than `0`.
 *
 * @since v0.11.0
 */
export type PositiveNumber = number;

/**
 * A number that is less than or equal to `0`.
 *
 * @since v0.12.0
 */
export type NonPositiveNumber = number;

/**
 * A number that is less than or equal to `0`.
 *
 * @since v0.11.0
 * @deprecated Since v0.12.0.
 * Use {@linkcode NonPositiveNumber} instead.
 */
export type NonPositiveNumer = NonPositiveNumber;

/**
 * A number that is less than `0`.
 *
 * @since v0.11.0
 */
export type NegativeNumber = number;

/**
 * A number that is greater than or equal to `0`.
 *
 * @since v0.11.0
 */
export type NonNegativeNumber = number;

/**
 * Returns `true` if a given `value` is a number and not a {@linkcode NaN}.
 *
 * @since v0.2.1
 */
export function isNumber(value: unknown): value is number {
    return typeof value === 'number' && !Number.isNaN(value);
}

/**
 * Returns `true` if a given `value` is not a number or is a {@linkcode NaN}.
 *
 * @since v0.2.1
 */
export function isNotNumber<T>(value: number | T): value is T {
    // TODO(https://github.com/perfective/ts.common/issues/19): Handle NaN consistently.
    return typeof value !== 'number' || Number.isNaN(value);
}

/**
 * Returns the negated value of a given number.
 * If the given number is `0` or `-0`, returns `0`.
 * If the given number is `NaN`, returns `NaN`.
 *
 * @since v0.5.1
 */
export function negative(value: number): number {
    if (value === 0) {
        return 0;
    }
    return -value;
}

/**
 * Indicator of the sign of the number.
 * `-1` for negative numbers.
 * `1` for positive numbers.
 *
 * @since v0.11.0
 */
export type Sign = -1 | 1;

/**
 * Returns `1` if given a positive number, `-1` if given a negative number.
 * Returns `null` if given `0` or `-0`.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function sign(value: number): Sign | null {
    assertIsNotNaN(value);
    if (value === 0) {
        return null;
    }
    return Math.sign(value) as Sign;
}

/**
 * Asserts that the given number value is not `NaN`.
 *
 * @throws {Exception} - if the given number value is `NaN`.
 *
 * @since v0.11.0
 */
export function assertIsNotNaN(value: number): asserts value is number;

/**
 * Asserts that the given number value is not `NaN`.
 * The exception message has the `expected` type or range (`number` by default).
 *
 * @throws {Exception} - if the given number value is `NaN`.
 *
 * @since v0.11.0
 */
// eslint-disable-next-line @typescript-eslint/unified-signatures -- docs and readability
export function assertIsNotNaN(value: number, expected: string): asserts value is number;

/**
 * Asserts that the given number value is not `NaN`.
 * The exception message has the `name` of the argument (`value` by default).
 *
 * @throws {Exception} - if the given number value is `NaN`.
 *
 * @since v0.11.0
 */
export function assertIsNotNaN(name: string, value: number): asserts value is number;

/**
 * Asserts that the given number value is not `NaN`.
 * The exception message has the `name` of the argument (`value` by default)
 * and the `expected` type or range (`number` by default).
 *
 * @throws {Exception} - if the given number value is `NaN`.
 *
 * @since v0.11.0
 */
// eslint-disable-next-line @typescript-eslint/unified-signatures -- docs and readability
export function assertIsNotNaN(name: string, value: number, expected: string): asserts value is number;

// eslint-disable-next-line complexity, unicorn/prefer-options-parameter -- polymorphism; public API
export function assertIsNotNaN(arg1: string | number, arg2: number | string = 'number', arg3?: string): void {
    const [name, value, expected] = [
        typeof arg1 === 'string' ? arg1 : 'value',
        typeof arg1 === 'number' ? arg1 : arg2,
        // eslint-disable-next-line no-nested-ternary -- arguments mapping
        typeof arg3 === 'string' ? arg3 : typeof arg2 === 'string' ? arg2 : 'number',
    ];
    if (!Number.isNaN(value)) {
        return;
    }

    throw typeException(name, expected, 'NaN');
}

/**
 * Returns `true` if the given `value` is greater than or equal to `0`.
 *
 * @since v0.11.0
 */
export function isNonNegativeNumber(value: number): boolean {
    return isNumber(value) && value >= 0;
}

/**
 * Asserts that a given `value` is greater than or equal to `0`.
 *
 * @throws {Exception} - if a given `value` is less than `0` or is `NaN`.
 *
 * @since v0.11.0
 */
export function assertIsNonNegativeNumber(value: number): asserts value is NonNegativeNumber;

/**
 * Asserts that a given `value` is greater than or equal to `0`.
 *
 * @throws {Exception} - if a given `value` is less than `0` or is `NaN`.
 *
 * @since v0.11.0
 */
export function assertIsNonNegativeNumber(name: string, value: number): asserts value is NonNegativeNumber;

// eslint-disable-next-line complexity -- polymorphism
export function assertIsNonNegativeNumber(arg1: string | number, arg2?: number): void {
    const [name, value]: [string, number] = [
        typeof arg1 === 'string' ? arg1 : 'value',
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- if arg1 is string, arg2 is defined.
        typeof arg1 === 'number' ? arg1 : arg2!,
    ];
    assertIsNotNaN(name, value, '>= 0');
    if (value >= 0) {
        return;
    }

    throw typeException(name, '>= 0', String(value));
}

/**
 * Returns `true` if the given `value` is greater than `0`.
 *
 * @since v0.12.0
 */
export function isPositiveNumber(value: number): boolean {
    return isNumber(value) && value > 0;
}

/**
 * Asserts that a given `value` is greater than `0`.
 *
 * @throws {Exception} - if a given `value` is less than or equal to `0` or is `NaN`.
 *
 * @since v0.12.0
 */
export function assertIsPositiveNumber(value: number): asserts value is PositiveNumber;

/**
 * Asserts that a given `value` is greater than `0`.
 *
 * @throws {Exception} - if a given `value` is less than or equal to `0` or is `NaN`.
 *
 * @since v0.12.0
 */
export function assertIsPositiveNumber(name: string, value: number): asserts value is PositiveNumber;

// eslint-disable-next-line complexity -- polymorphism
export function assertIsPositiveNumber(arg1: string | number, arg2?: number): void {
    const [name, value]: [string, number] = [
        typeof arg1 === 'string' ? arg1 : 'value',
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- if arg1 is string, arg2 is defined.
        typeof arg1 === 'number' ? arg1 : arg2!,
    ];
    assertIsNotNaN(name, value, '> 0');
    if (value > 0) {
        return;
    }

    throw typeException(name, '> 0', String(value));
}

/**
 * Returns `true` if the given `value` is less than or equal to `0`.
 *
 * @since v0.12.0
 */
export function isNonPositiveNumber(value: number): boolean {
    return isNumber(value) && value <= 0;
}

/**
 * Asserts that a given `value` is less than or equal to `0`.
 *
 * @throws {Exception} - if a given `value` is greater than `0` or is `NaN`.
 *
 * @since v0.12.0
 */
export function assertIsNonPositiveNumber(value: number): asserts value is NonPositiveNumber;

/**
 * Asserts that a given `value` is less than or equal to `0`.
 *
 * @throws {Exception} - if a given `value` is greater than `0` or is `NaN`.
 *
 * @since v0.12.0
 */
export function assertIsNonPositiveNumber(name: string, value: number): asserts value is NonPositiveNumber;

// eslint-disable-next-line complexity -- polymorphism
export function assertIsNonPositiveNumber(arg1: string | number, arg2?: number): void {
    const [name, value]: [string, number] = [
        typeof arg1 === 'string' ? arg1 : 'value',
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- if arg1 is string, arg2 is defined.
        typeof arg1 === 'number' ? arg1 : arg2!,
    ];
    assertIsNotNaN(name, value, '<= 0');
    if (value <= 0) {
        return;
    }

    throw typeException(name, '<= 0', String(value));
}

/**
 * Returns `true` if the given `value` is less than `0`.
 *
 * @since v0.12.0
 */
export function isNegativeNumber(value: number): boolean {
    return isNumber(value) && value < 0;
}

/**
 * Asserts that a given `value` is less than `0`.
 *
 * @throws {Exception} - if a given `value` is greater than or equal to `0` or is `NaN`.
 *
 * @since v0.12.0
 */
export function assertIsNegativeNumber(value: number): asserts value is NegativeNumber;

/**
 * Asserts that a given `value` is less than `0`.
 *
 * @throws {Exception} - if a given `value` is greater than or equal to `0` or is `NaN`.
 *
 * @since v0.12.0
 */
export function assertIsNegativeNumber(name: string, value: number): asserts value is NegativeNumber;

// eslint-disable-next-line complexity -- polymorphism
export function assertIsNegativeNumber(arg1: string | number, arg2?: number): void {
    const [name, value]: [string, number] = [
        typeof arg1 === 'string' ? arg1 : 'value',
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- if arg1 is string, arg2 is defined.
        typeof arg1 === 'number' ? arg1 : arg2!,
    ];
    assertIsNotNaN(name, value, '< 0');
    if (value < 0) {
        return;
    }

    throw typeException(name, '< 0', String(value));
}
