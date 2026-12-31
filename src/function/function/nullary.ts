import { isFunction } from './function';
import { hasLength } from './length';

/**
 * A function without arguments.
 *
 * @since v0.1.0
 */
export type Nullary<T> = () => T;

/**
 * A procedure without arguments.
 *
 * @since v0.9.0
 */
export type Void = () => void;

/**
 * A value or a nullary function that returns a value.
 *
 * @since v0.3.0
 */
export type Value<T> = T | Nullary<T>;

/**
 * Returns `true` if a given function `f` has length `0`.
 * The length does not include a variadic argument, or an argument with a default value and all arguments after it.
 * Otherwise, returns `false`.
 *
 * TODO(https://github.com/perfective/ts.common/issues/32).
 *
 * @since v0.6.0
 */
// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- generic predicate
export function isNullary(f: Function): boolean {
    return hasLength(0)(f);
}

/**
 * Creates a nullary function that returns a given `value`.
 *
 * @since v0.1.0
 */
export function constant<T>(value: T): Nullary<T> {
    return (): T => value;
}

/**
 * An empty function to be passed as a callback when a no-op behavior is required.
 *
 * @since v0.10.0
 */
export function naught(): void {
    // eslint-disable-next-line no-useless-return -- empty no-op function
    return;
}

/**
 * When given a function, calls the function without arguments and returns the result.
 * Otherwise, returns the given `value`.
 *
 * Any function is a lazy value, even when it has arguments.
 * To get a function as the result, wrap it with {@linkcode constant}.
 *
 * @since v0.3.0
 */
export function valueOf<T>(value: Value<T>): T {
    return isFunction(value) ? value() : value;
}
