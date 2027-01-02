import { Integer, isInteger } from './integer';
import { isNumber } from './number';

/**
 * Returns a string representing a specified number in decimal notation (base 10).
 *
 * @since v0.1.0
 */
export function decimal(value: number): string;

/**
 * Returns a `number` parsed from a given string in decimal notation (base 10).
 * If the string cannot be parsed, returns `null`.
 *
 * Parses the longest valid prefix of the string, as {@linkcode Number.parseFloat} does, and ignores the rest:
 * `decimal('12abc')` is `12`.
 *
 * This function is convenient in the `Maybe` chain, because `decimal` returns `null`
 * while {@linkcode Number.parseFloat} and {@linkcode Number.parseInt} return {@linkcode NaN}.
 *
 * @since v0.1.0
 */
export function decimal(value: string): number | null;

export function decimal(value: number | string): string | number | null {
    if (typeof value === 'string') {
        // eslint-disable-next-line unicorn/prefer-number-coercion -- parses only decimal notation and a leading number
        const float: number = Number.parseFloat(value);
        return isNumber(float) ? float : null;
    }
    return value.toString(10);
}

/**
 * Returns a string representing a specified integer in binary notation (base 2).
 *
 * If given a float, converts only its integer part.
 * If given `NaN` or `Infinity`, returns its name (for example, `'NaN'`).
 *
 * @since v0.1.0
 */
export function binary(value: Integer): string;

/**
 * Returns an {@linkcode Integer} `number` parsed from a given string in binary notation (base 2).
 * If the string cannot be parsed or its value is too large for a `number`, returns `null`.
 *
 * Parses the longest valid prefix of the string, as {@linkcode Number.parseInt} does, and ignores the rest:
 * `binary('12')` is `1`, and `binary('0b11')` is `0`.
 *
 * This function is convenient in the `Maybe` chain, because `binary` returns `null`
 * while {@linkcode Number.parseInt} returns {@linkcode NaN}.
 *
 * @since v0.1.0
 */
export function binary(value: string): Integer | null;

export function binary(value: Integer | string): string | Integer | null {
    return base(2, value);
}

/**
 * Returns a string representing a specified integer in octal notation (base 8).
 *
 * If given a float, converts only its integer part.
 * If given `NaN` or `Infinity`, returns its name (for example, `'NaN'`).
 *
 * @since v0.1.0
 */
export function octal(value: Integer): string;

/**
 * Returns an {@linkcode Integer} `number` parsed from a given string in octal notation (base 8).
 * If the string cannot be parsed or its value is too large for a `number`, returns `null`.
 *
 * Parses the longest valid prefix of the string, as {@linkcode Number.parseInt} does, and ignores the rest:
 * `octal('18')` is `1`, and `octal('0o17')` is `0`.
 *
 * This function is convenient in the `Maybe` chain, because `octal` returns `null`
 * while {@linkcode Number.parseInt} returns {@linkcode NaN}.
 *
 * @since v0.1.0
 */
export function octal(value: string): Integer | null;

export function octal(value: Integer | string): string | Integer | null {
    return base(8, value);
}

/**
 * Returns a string representing a specified integer in hexadecimal notation (base 16).
 *
 * If given a float, converts only its integer part.
 * If given `NaN` or `Infinity`, returns its name (for example, `'NaN'`).
 *
 * @since v0.1.0
 */
export function hexadecimal(value: Integer): string;

/**
 * Returns an {@linkcode Integer} `number` parsed from a given string in hexadecimal notation (base 16).
 * If the string cannot be parsed or its value is too large for a `number`, returns `null`.
 *
 * Parses the longest valid prefix of the string, as {@linkcode Number.parseInt} does, and ignores the rest:
 * `hexadecimal('1fg')` is `31`, and `hexadecimal('example')` is `14`.
 * The string can start with `0x`: `hexadecimal('0x1f')` is `31`.
 *
 * This function is convenient in the `Maybe` chain, because `hexadecimal` returns `null`
 * while {@linkcode Number.parseInt} returns {@linkcode NaN}.
 *
 * @since v0.1.0
 */
export function hexadecimal(value: string): Integer | null;

export function hexadecimal(value: Integer | string): string | Integer | null {
    return base(16, value);
}

/**
 * A radix that {@linkcode base} supports.
 *
 * @protected
 */
export type Base = 2 | 8 | 16;

/**
 * Returns a string representing the integer part of a given number in the given `base`.
 *
 * If given a string, returns an {@linkcode Integer} parsed from it in the given `base`,
 * or `null` if the string cannot be parsed or its value is too large for a `number`.
 *
 * @protected
 */
export function base(base: Base, value: Integer | string): string | Integer | null {
    if (typeof value === 'string') {
        const integer: number = Number.parseInt(value, base);
        return isInteger(integer) ? integer : null;
    }
    return Math.trunc(value).toString(base);
}
