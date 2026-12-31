import { hasLength } from './length';

/**
 * A function with three arguments.
 *
 * @since v0.1.0
 */
export type Ternary<X, Y, Z, V> = (x: X, y: Y, z: Z) => V;

/**
 * Returns `true` if a given function `f` has length `3`.
 * The length does not include a variadic argument, or an argument with a default value and all arguments after it.
 * Otherwise, returns `false`.
 *
 * TODO(https://github.com/perfective/ts.common/issues/32).
 *
 * @since v0.6.0
 */
// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- generic predicate
export function isTernary(f: Function): boolean {
    return hasLength(3)(f);
}
