import { Nullary, Value, valueOf } from '../../function/function/nullary';
import { Maybe, maybe, nothing } from '../../maybe/maybe/maybe';
import { WithoutMarker } from '../../value/type-guard/without';
import { isPresent } from '../../value/value';

import { Case } from './case';

/**
 * Provides pattern-matching functionality.
 *
 * @final
 *
 * @since v0.1.0
 */
export class Match<T> {
    /**
     * Creates a matcher for a given `value`.
     */
    public constructor(

        /**
         * The value to be matched against different conditions.
         */
        public readonly value: Value<T>,
    ) {}

    /**
     * Finds the first case with a matching {@linkcode Case.condition}
     * and applies the {@linkcode Case.statement} to the {@linkcode Match.value}.
     *
     * Returns `Nothing` when no case matches,
     * or when the statement of the first matching case returns `null` or `undefined`.
     *
     * @since v0.9.0
     */
    public cases<U>(...cases: Case<T, U>[]): Maybe<U>;

    /**
     * Finds the first case with a matching {@linkcode Case.condition}
     * and applies the {@linkcode Case.statement} to the {@linkcode Match.value}.
     *
     * Returns `Nothing` when no case matches,
     * or when the statement of the first matching case returns `null` or `undefined`.
     *
     * @since v0.9.0
     */
    public cases<U>(cases: Case<T, U>[]): Maybe<U>;

    public cases<U>(first?: Case<T, U>[] | Case<T, U>, ...rest: Case<T, U>[]): Maybe<U> {
        const value: T = valueOf(this.value);
        const allCases: Case<T, U>[] = concatenate(first, ...rest);
        for (const caseValue of allCases) {
            if (caseValue.condition(value)) {
                return maybe(caseValue.statement(value));
            }
        }
        return nothing() as Maybe<U>;
    }
}

/**
 * Creates a list of cases for the {@linkcode Match.cases} method input.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function concatenate<T, U>(first?: Case<T, U>[] | Case<T, U>, ...rest: Case<T, U>[]): Case<T, U>[] {
    return Array.isArray(first) ? first : [first, ...rest].filter(isPresent);
}

/**
 * Creates an object to match a given `value`.
 *
 * A function `value` is always evaluated, and the result is matched.
 * To match a function `f` as a value, use `match(constant(f))`.
 *
 * @since v0.1.0
 */
export function match<T>(value: T | Nullary<T>): Match<T> {
    return new Match<T>(value);
}

/**
 * Narrows each type of a union `V` to a {@linkcode Match}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Match},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsMatch<V> = (V extends unknown
    ? unknown extends V ? Match<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Match<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Match<unknown> : never
    : never) extends infer U
    ? U extends Match<unknown> ? U : U & Match<unknown>
    : never;

/**
 * Returns true if a given value is a {@linkcode Match}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.12.0
 */
export function isMatch<V>(
    value: V | NoInfer<AsMatch<V>>,
): value is AsMatch<V> {
    return value instanceof Match;
}

/**
 * Excludes a {@linkcode Match} from each type of a union `V`.
 */
type AsNotMatch<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Match<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<Match<unknown>> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Match}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isMatch} guard for such a value.
 *
 * @since v0.12.0
 */
export function isNotMatch<V>(value: V): value is AsNotMatch<V> {
    return !(value instanceof Match);
}
