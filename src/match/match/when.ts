import { is, Predicate } from '../../boolean/predicate/predicate';
import { isFunction } from '../../function/function/function';
import { constant } from '../../function/function/nullary';
import { Unary } from '../../function/function/unary';

import { Case } from './case';

/**
 * A builder class for a {@linkcode Case}.
 *
 * @final
 *
 * @since v0.1.0
 */
export class When<T> {
    /**
     * Creates a builder for a {@linkcode Case} with a given `condition`.
     */
    public constructor(
        private readonly condition: Predicate<T>,
    ) {}

    /**
     * Creates a {@linkcode Case} with the condition of this builder
     * and a given `value` (or a callback) as the statement.
     *
     * A function `value` is always a callback.
     * To return a function `f` as a value, use `to(constant(f))`.
     *
     * @since v0.9.0
     */
    public to<U>(value: U | Unary<T, U>): Case<T, U> {
        return {
            condition: this.condition,
            statement: isFunction(value) ? value : constant(value),
        };
    }
}

/**
 * Creates a {@link Case} builder for a given `condition`.
 *
 * When a given `condition` is not a function, the case matches a value that strictly equals the `condition`.
 * A function `condition` is always a predicate.
 * To match a function `f` as a value, use `when(is(f))`.
 *
 * @since v0.1.0
 */
export function when<T>(condition: T | Predicate<T>): When<T> {
    return new When<T>(isFunction(condition) ? condition : is(condition));
}

/**
 * Returns true if a given value is a {@linkcode When}.
 *
 * @since v0.12.0
 */
export function isWhen<T>(value: unknown): value is When<T> {
    return value instanceof When;
}

/**
 * Returns true if a given value is not a {@linkcode When}.
 *
 * @since v0.12.0
 */
export function isNotWhen<T, U>(value: When<T> | U): value is U {
    return !(value instanceof When);
}
