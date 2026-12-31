import { Predicate } from '../../boolean/predicate/predicate';

/**
 * A callback that can be passed into the `Array.prototype.filter()` method.
 *
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/filter}
 *
 * @since v0.3.0
 */
export type Filter<T, S extends T> = (value: T, index: number, array: T[]) => value is S;

/**
 * Returns `true`, if a given `value` has its first occurrence at given `index` in a given `array`.
 *
 * Otherwise, returns `false`.
 *
 * Compares the values with SameValueZero, so `NaN` is equal to `NaN`.
 *
 * @since v0.3.0
 */
export function isFirstOccurrence<T>(value: T, index: number, array: readonly T[]): boolean {
    if (index < 0) {
        return false;
    }
    if (Number.isNaN(value)) {
        return array.findIndex(element => Number.isNaN(element)) === index;
    }
    return array.indexOf(value) === index;
}

/**
 * Returns `true`, if a given `value` has its last occurrence at given `index` in a given `array`.
 *
 * Otherwise, returns `false`.
 *
 * Compares the values with SameValueZero, so `NaN` is equal to `NaN`.
 *
 * @since v0.3.0
 */
export function isLastOccurrence<T>(value: T, index: number, array: readonly T[]): boolean {
    if (index < 0) {
        return false;
    }
    if (Number.isNaN(value)) {
        return lastNanIndex(array) === index;
    }
    return array.lastIndexOf(value) === index;
}

/**
 * Returns the index of the last `NaN` in a given `array`.
 *
 * Returns `-1`, if the `array` has no `NaN`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function lastNanIndex(array: readonly unknown[]): number {
    for (let index = array.length - 1; index >= 0; index--) {
        // eslint-disable-next-line security/detect-object-injection -- array index.
        if (Number.isNaN(array[index])) {
            return index;
        }
    }
    return -1;
}

/**
 * Creates a filter callback that returns `true`
 * if a given `property` of the input `value` satisfies a given `condition`.
 *
 * TODO(https://github.com/perfective/ts.common/issues/28): Add support for the index input argument.
 *
 * @since v0.3.1
 */
export function by<T, K extends keyof T>(property: K, condition: Predicate<T[K]>): Predicate<T> {
    // eslint-disable-next-line security/detect-object-injection -- property checked statically
    return (value: T): boolean => condition(value[property]);
}
