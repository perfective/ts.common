import { Unary } from '../../function/function/unary';

/**
 * Infers the element type of a given array `A`.
 *
 * If type `A` is not an array, falls back to `undefined`.
 *
 * @since v0.1.0
 */
export type Element<A> = A extends readonly (infer T)[] ? T : undefined;

/**
 * Returns the first element of a given `array`.
 *
 * If the `array` is empty, returns `undefined`.
 *
 * @since v0.1.0
 */
export function head<T>(array: readonly T[]): T | undefined {
    return array[0];
}

/**
 * Returns a sub-array of a given `array`, without the first element.
 *
 * If the `array` is empty, returns an empty array.
 *
 * @since v0.1.0
 */
export function tail<T>(array: readonly T[]): T[] {
    return array.slice(1);
}

/**
 * Returns the last element of a given `array`.
 *
 * If the `array` is empty, returns `undefined`.
 *
 * @since v0.4.0
 */
export function end<T>(array: readonly T[]): T | undefined {
    return array[array.length - 1];
}

/**
 * Returns a sub-array of a given `array`, without the last element.
 *
 * If the `array` is empty, returns an empty array.
 *
 * TODO(https://github.com/perfective/ts.common/issues/26): Rename into `beginning()` or `beginningOf()`.
 *
 * @since v0.4.0
 */
export function init<T>(array: readonly T[]): T[] {
    if (array.length === 0) {
        return [];
    }
    return array.slice(0, -1);
}

/**
 * Creates a callback that returns an element at a given `index` in the `array` input.
 *
 * If the `index` is out of range, negative, or not an integer, the callback returns `undefined`:
 * a negative `index` does not count back from the end of the array (unlike in `insert()`).
 *
 * @since v0.1.0
 */
export function element<T>(index: number): Unary<readonly T[], T | undefined> {
    // eslint-disable-next-line security/detect-object-injection -- array index.
    return (array: readonly T[]): T | undefined => array[index];
}

/**
 * Creates a callback that returns an array of the first `count` of the input `array` elements.
 *
 * The `count` must be a non-negative integer.
 * If the `count` is greater than the input `array` length, returns a shallow copy of the input `array`.
 * The result for a negative, non-integer, or `NaN` `count` is not specified.
 *
 * @since v0.1.0
 */
export function first<T>(count: number = 1): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => array.slice(0, count);
}

/**
 * Creates a callback that returns an array of the last `count` of the input `array` elements.
 *
 * The `count` must be a non-negative integer.
 * If the `count` is greater than the input `array` length, returns a shallow copy of the input `array`.
 * The result for a negative, non-integer, or `NaN` `count` is not specified.
 *
 * @since v0.1.0
 */
export function last<T>(count: number = 1): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => array.slice(Math.max(array.length - count, 0));
}

/**
 * Creates a callback that returns a shallow copy of the input `array` with a given `element` added as the last element.
 *
 * TODO(https://github.com/perfective/ts.common/issues/27): Add support for an array/vararg input.
 *
 * @since v0.2.0
 */
export function append<T>(element: T): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => [
        ...array,
        element,
    ];
}

/**
 * Creates a callback that returns a shallow copy of the input `array` with a given `element` added as the first
 * element.
 *
 * TODO(https://github.com/perfective/ts.common/issues/27): Add support for an array/vararg input.
 *
 * @since v0.2.0
 */
export function prepend<T>(element: T): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => [
        element,
        ...array,
    ];
}

/**
 * Creates a callback that returns a shallow copy of the input `array` with a given `element` inserted
 * at a given `index`.
 *
 * A negative `index` counts back from the end of the array
 * (`-1` is the last element, so the `element` is inserted before it).
 * A non-integer `index` is truncated to an integer, and `NaN` is `0`.
 * An `index` before the start of the array adds the `element` as the first element,
 * and an `index` past the end of the array adds the `element` as the last element.
 *
 * TODO(https://github.com/perfective/ts.common/issues/27): Add support for an array/vararg input.
 *
 * @since v0.2.0
 */
export function insert<T>(index: number, element: T): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => [
        ...array.slice(0, index),
        element,
        ...array.slice(index),
    ];
}

/**
 * Creates a callback that returns a shallow copy of a given `array` with the input `element` inserted
 * at a given `index`.
 *
 * The `index` is the same as in `insert()`.
 *
 * @since v0.3.0
 */
export function insertInto<T>(array: readonly T[], index: number): Unary<T, T[]> {
    return (element: T): T[] => insert(index, element)(array);
}

/**
 * Creates a callback that returns a shallow copy of the input `array` with a given `element` replacing
 * the input array element at a given `index`.
 *
 * A negative `index` counts back from the end of the array (`-1` is the last element), as in `insert()`.
 * A non-integer `index` is truncated to an integer, as in `insert()`.
 * An `index` before the start of the array adds the `element` as the first element,
 * and an `index` past the end of the array adds the `element` as the last element.
 *
 * @since v0.2.0
 */
export function replace<T>(index: number, element: T): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => [
        ...array.slice(0, index),
        element,
        ...array.slice(indexAfter(index, array.length)),
    ];
}

/**
 * Creates a callback that returns a shallow copy of the input `array` without an element at a given `index`.
 *
 * A negative `index` counts back from the end of the array (`-1` is the last element), as in `insert()`.
 * A non-integer `index` is truncated to an integer, as in `insert()`.
 * An `index` before the start or past the end of the array returns a copy of the input `array`.
 *
 * @since v0.2.0
 */
export function remove<T>(index: number): Unary<readonly T[], T[]> {
    return (array: readonly T[]): T[] => [
        ...array.slice(0, index),
        ...array.slice(indexAfter(index, array.length)),
    ];
}

/**
 * Returns the `Array.prototype.slice()` start of the elements after a given `index`
 * in an array with a given `length`.
 *
 * Truncates the `index` to an integer, as `Array.prototype.slice()` does (`NaN` is `0`).
 * For the last element (`-1`), `index + 1` is `0`, and `slice(0)` would copy the whole array.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function indexAfter(index: number, length: number): number {
    const integer = Math.trunc(index);
    if (integer === -1) {
        return length;
    }
    if (Number.isNaN(integer)) {
        return 1;
    }
    return integer + 1;
}
