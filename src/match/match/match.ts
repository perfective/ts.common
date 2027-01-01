import { isArray } from '../../array/array/array';
import { Nullary, Value, valueOf } from '../../function/function/nullary';
import { Maybe, maybe, nothing } from '../../maybe/maybe/maybe';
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
    return isArray(first) ? first : [first, ...rest].filter(isPresent);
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
 * Selects the {@linkcode Match} types from a union `U`, except for a {@linkcode Match} of `T`.
 *
 * For a union of {@linkcode Match} types, TSC infers `T` from only one of them and infers the other types as `U`.
 * The type guards use this type, so they do not exclude the other types.
 */
type OtherMatch<T, U> = unknown extends U ? never
    : U extends Match<T> ? never
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
    : U extends Match<any> ? U : never;

/**
 * Returns true if a given value is a {@linkcode Match}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.12.0
 */
export function isMatch<T, U = never>(value: Match<T> | U): value is Match<T> | OtherMatch<T, U> {
    return value instanceof Match;
}

/**
 * Returns true if a given value is not a {@linkcode Match}.
 *
 * @since v0.12.0
 */
export function isNotMatch<T, U>(value: Match<T> | U): value is U {
    return !(value instanceof Match);
}
