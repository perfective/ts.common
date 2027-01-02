import { isNumber } from '../number/number';

/**
 * Returns the largest of given numbers (ignores {@linkcode NaN}).
 *
 * If the given `values` array is empty or contains only {@linkcode NaN}, returns `null`.
 *
 * Use this function instead of {@linkcode Math.max}, as it returns `-Infinity` or `NaN` for edge cases.
 *
 * @see {@linkcode Math.max}
 *
 * @since v0.5.0
 */
export function maximum(values: readonly number[]): number | null {
    const numbers: number[] = values.filter(isNumber);
    if (numbers.length === 0) {
        return null;
    }
    return numbers.reduce((result, value) => Math.max(result, value));
}

/**
 * Returns the smallest of given numbers (ignores {@linkcode NaN}).
 *
 * If the given `values` array is empty or contains only {@linkcode NaN}, returns `null`.
 *
 * Use this function instead of {@linkcode Math.min}, as it returns `Infinity` or `NaN` for edge cases.
 *
 * @see {@linkcode Math.min}
 *
 * @since v0.5.0
 */
export function minimum(values: readonly number[]): number | null {
    const numbers: number[] = values.filter(isNumber);
    if (numbers.length === 0) {
        return null;
    }
    return numbers.reduce((result, value) => Math.min(result, value));
}
