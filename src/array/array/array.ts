import { Unary } from '../../function/function/unary';
import { WithoutMarker } from '../../value/type-guard/without';
import { isPresent } from '../../value/value';

import { Compare } from './lift';

/**
 * Creates an array from given `elements`.
 *
 * @since v0.2.0
 */
export function array<T>(...elements: T[]): T[] {
    return Array.of(...elements);
}

/**
 * Creates an array from elements of a given {@linkcode Iterable} or an {@linkcode ArrayLike} `value`.
 *
 * @since v0.9.0
 */
export function elements<T>(value: Iterable<T> | ArrayLike<T>): T[] {
    return Array.from(value);
}

/**
 * Creates a shallow copy of a given `array`.
 *
 * The holes of a sparse `array` become `undefined` elements.
 *
 * @since v0.2.0
 */
export function copy<T>(array: readonly T[]): T[] {
    return Array.from(array);
}

/**
 * Concatenates given `arrays` in order they are given.
 *
 * A single argument is always the list of arrays to concatenate.
 *
 * @since v0.9.0
 */
export function concatenated<T>(arrays: readonly (readonly T[])[]): T[];

/**
 * Concatenates given arrays in order they are given.
 *
 * When `arrays` is empty, the call has a single argument,
 * so `initial` is concatenated as the list of arrays (as `concatenated(arrays)`).
 * For example, `concatenated([[1], [2]], ...[])` returns `[1, 2]`, not `[[1], [2]]`.
 *
 * @since v0.1.0
 * @deprecated Since v0.12.0.
 * Use `concatenated([initial, ...arrays])` instead.
 */
export function concatenated<T>(initial: readonly T[], ...arrays: readonly (readonly T[])[]): T[];

export function concatenated<T>(first: readonly T[], ...second: readonly (readonly T[])[]): T[] {
    const arrays = second.length > 0 ? [first, ...second] : first as readonly (readonly T[])[];
    return arrays.reduce<T[]>((result, array) => result.concat(array), []);
}

/**
 * Returns an array of unique elements that are included in both given arrays.
 *
 * The elements have the order of the longer array, or of `array1` when the arrays have the same length.
 * Skips the holes of sparse arrays, as `unique()` does.
 *
 * @since v0.4.0
 */
export function intersection<T>(array1: readonly T[], array2: readonly T[]): T[] {
    const [longest, shortest] = array1.length >= array2.length
        ? [array1, array2]
        : [array2, array1];
    const included = new Set(unique(shortest));
    return unique(longest.filter(value => included.has(value)));
}

/**
 * Creates an array with a given `value` replicated a given `count` of times.
 *
 * @param value - A value to repeat.
 * @param count - An integer length of a new array, from 0 to 2^32 - 1.
 *
 * @throws {RangeError} - An error when the given `count` is negative, is not an integer, or is greater than 2^32 - 1.
 *
 * @since v0.2.1
 */
export function replicated<T>(value: T, count: number): T[];

/**
 * Creates a callback that replicates the input `value` a given `count` of times.
 *
 * The callback throws a {@link RangeError}
 * when the given `count` is negative, is not an integer, or is greater than 2^32 - 1.
 *
 * @param count - An integer length of a new array, from 0 to 2^32 - 1.
 *
 * @since v0.2.1
 */
export function replicated<T>(count: number): Unary<T, T[]>;

/**
 * Creates an array or a callback.
 */
export function replicated<T>(first: T | number, second?: number): T[] | Unary<T, T[]> {
    // See https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/fill#using_fill_to_populate_an_empty_array
    /* eslint-disable unicorn/new-for-builtins -- populate an empty array */
    if (isPresent(second)) {
        return Array(second).fill(first) as T[];
    }
    return (value: T): T[] => Array(first).fill(value) as T[];
    /* eslint-enable unicorn/new-for-builtins */
}

/**
 * Creates a shallow copy of a given `array` with elements in reversed order.
 *
 * The holes of a sparse `array` become `undefined` elements.
 *
 * @since v0.2.0
 */
export function reversed<T>(array: readonly T[]): T[] {
    return Array.from(array).reverse();
}

/**
 * Creates a callback to return a shallow copy of the input array sorted with a given `order` callback.
 *
 * The holes of a sparse input array become `undefined` elements.
 *
 * @since v0.2.0
 */
export function sorted<T>(order?: Compare<T>): Unary<readonly T[], T[]>;

/**
 * Returns a shallow copy of a given `array` sorted with a given `order` callback.
 *
 * The holes of a sparse `array` become `undefined` elements.
 *
 * @since v0.2.0
 */
export function sorted<T>(array: readonly T[], order?: Compare<T>): T[];

// eslint-disable-next-line unicorn/prefer-options-parameter -- mirrors the parameters of Array#sort()
export function sorted<T>(first?: readonly T[] | Compare<T>, second?: Compare<T>): Unary<readonly T[], T[]> | T[] {
    if (first === undefined || typeof first === 'function') {
        return (array: readonly T[]): T[] => Array.from(array).sort(first);
    }
    return Array.from(first).sort(second);
}

/**
 * Returns an array with only the first occurrence of each value in a given `array`.
 *
 * Skips the holes of sparse arrays.
 *
 * @since v0.2.0
 */
export function unique<T>(array: readonly T[]): T[] {
    const seen: Set<T> = new Set();
    return array.filter((value: T): boolean => {
        if (seen.has(value)) {
            return false;
        }
        seen.add(value);
        return true;
    });
}

/**
 * Returns an array that consists only of a given `value`.
 *
 * If a given `value` is an array, returns the original `value`.
 * Thus, when the element type `T` is itself an array, pass an array of elements:
 * `wrapped<number[]>([1, 2])` compiles, but returns `[1, 2]`, not `[[1, 2]]`.
 *
 * @since v0.2.1
 */
export function wrapped<T>(value: T | T[]): T[] {
    if (Array.isArray(value)) {
        return value;
    }
    return [value];
}

/**
 * Narrows each type of a union `V` to an array.
 * The type of the elements is `unknown` for a type that does not declare it.
 *
 * The last condition gives access to the elements when `V` is a type parameter.
 *
 * It is the type of a value that passes the {@linkcode isArray} guard.
 *
 * @since v0.12.0
 */
export type AsArray<V> = (V extends unknown
    ? unknown extends V ? unknown[]
        : V extends readonly unknown[] ? V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & unknown[] : never
    : never) extends infer U
    ? U extends readonly unknown[] ? U : U & readonly unknown[]
    : never;

/**
 * Returns `true` if a given `value` is an array.
 *
 * Otherwise, returns `false`.
 *
 * Does not check the type of the elements: it is `unknown`, unless the type of the value declares it.
 *
 * @since v0.2.0
 */
export function isArray<V>(
    value: V | NoInfer<AsArray<V>>,
): value is AsArray<V> {
    return Array.isArray(value);
}

/**
 * Excludes an array from each type of a union `V`.
 *
 * It is the type of a value that passes the {@linkcode isNotArray} guard.
 *
 * @since v0.12.0
 */
export type AsNotArray<V> = V extends unknown
    ? unknown extends V ? V
        : V extends readonly unknown[] ? never
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Array'> : V
    : never;

/**
 * Returns `true` if a given `value` is not an array.
 *
 * Otherwise, returns `false`.
 *
 * For an `unknown` or `any` value, use {@linkcode isArray}:
 * TSC incorrectly narrows the value to `never` when this guard returns `false`.
 *
 * @since v0.2.0
 */
export function isNotArray<V>(value: V): value is AsNotArray<V> {
    return !Array.isArray(value);
}
