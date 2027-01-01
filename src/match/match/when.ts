import { is, Predicate } from '../../boolean/predicate/predicate';
import { isFunction } from '../../function/function/function';
import { constant } from '../../function/function/nullary';
import { Unary } from '../../function/function/unary';
import { WithoutMarker } from '../../value/type-guard/without';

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
 * Narrows each type of a union `V` to a {@linkcode When}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode When},
 * and then the content type is `never`, because the condition is a predicate of an unknown type,
 * and TSC can assign a `When<unknown>` to a {@linkcode When} of any type.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsWhen<V> = (V extends unknown
    ? unknown extends V ? When<never>
        : V extends When<never> ? V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & When<never> : never
    : never) extends infer U
    ? U extends When<never> ? U : U & When<never>
    : never;

/**
 * Returns true if a given value is a {@linkcode When}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `never`.
 *
 * @since v0.12.0
 */
export function isWhen<V>(
    value: V | NoInfer<AsWhen<V>>,
): value is AsWhen<V> {
    return value instanceof When;
}

/**
 * Excludes a {@linkcode When} from each type of a union `V`.
 */
type AsNotWhen<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends When<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<When<never>> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode When}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isWhen} guard for such a value.
 *
 * @since v0.12.0
 */
export function isNotWhen<V>(value: V): value is AsNotWhen<V> {
    return !(value instanceof When);
}
