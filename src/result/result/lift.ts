import { Predicate } from '../../boolean/predicate/predicate';
import { Proposition } from '../../boolean/proposition/proposition';
import { Recovery } from '../../error/error/recovery/recovery';
import { Value } from '../../function/function/nullary';
import { Unary, UnaryVoid } from '../../function/function/unary';
import { TypeGuard } from '../../value/type-guard/type-guard';
import { defined } from '../../value/value';

import { BiFoldResult, BiMapResult, BiVoidResult } from './arguments';
import { Failure, Result, Success } from './result';

/**
 * Creates a function to apply a given `flatMap` callback to the {@linkcode Result.onto} method
 * and return the result of the `flatMap` (a {@linkcode Failure}).
 *
 * @since v0.9.0
 */
export function onto<T, U>(flatMap: Unary<T, Failure<U>>): Unary<Result<T>, Failure<U>>;

/**
 * Creates a function to apply a given `flatMap` callback to the {@linkcode Result.onto} method
 * and return the result of the `flatMap`.
 *
 * @since v0.9.0
 */
export function onto<T, U>(flatMap: Unary<T, Result<U>>): Unary<Result<T>, Result<U>>;

export function onto<T, U>(first: Unary<T, Result<U>>): Unary<Result<T>, Result<U>> {
    return (result: Result<T>): Result<U> => result.onto(first);
}

/**
 * Creates a function to apply given `mapValue` and `mapError` callbacks
 * to the {@linkcode Result.to} method and return the result.
 *
 * @since v0.9.0
 */
export function to<T, U>(mapValue: Unary<T, U>, mapError?: Unary<Error, Error>): Unary<Result<T>, Result<U>>;

/**
 * Creates a function to apply a given `maps` callbacks pair to the {@linkcode Result.to} method
 * and return the result.
 *
 * @since v0.9.0
 */
export function to<T, U>(maps: BiMapResult<T, U>): Unary<Result<T>, Result<U>>;

export function to<T, U>(
    first: Unary<T, U> | BiMapResult<T, U>,
    second?: Unary<Error, Error>,
): Unary<Result<T>, Result<U>> {
    if (Array.isArray(first)) {
        return (result: Result<T>): Result<U> => result.to(first[0], first[1]);
    }
    return (result: Result<T>): Result<U> => result.to(first, second);
}

/**
 * Creates a function to apply given `reduceValue` and `reduceError` callbacks
 * to the {@linkcode Result.into} method and return the result.
 *
 * @since v0.9.0
 */
export function into<T, U>(reduceValue: Unary<T, U>, reduceError: Unary<Error, U>): Unary<Result<T>, U>;

/**
 * Creates a function to apply a given `fold` callbacks pair
 * to the {@linkcode Result.into} method and return the result.
 *
 * @since v0.9.0
 */
export function into<T, U>(fold: BiFoldResult<T, U>): Unary<Result<T>, U>;

export function into<T, U>(
    first: Unary<T, U> | BiFoldResult<T, U>,
    second?: Unary<Error, U>,
): Unary<Result<T>, U> {
    if (Array.isArray(first)) {
        return (result: Result<T>): U => result.into(first[0], first[1]);
    }
    return (result: Result<T>): U => result.into(first, defined(second));
}

/**
 * Creates a function to apply given `filter` predicate and `error`
 * to the {@linkcode Result.that} method and return the result.
 *
 * @since v0.10.0
 */
export function that<T>(filter: Predicate<T>, error: Value<Error>): Unary<Result<T>, Result<T>>;

/**
 * Creates a function to apply a `filter` predicate and error `message`
 * to the {@linkcode Result.that} method and return the result.
 *
 * @since v0.10.0
 */
export function that<T>(filter: Predicate<T>, message: Value<string>): Unary<Result<T>, Result<T>>;

export function that<T>(first: Predicate<T>, second: Value<Error> | Value<string>): Unary<Result<T>, Result<T>> {
    // Second argument always matches signature of the `Result.that()`, but TSC does not recognize it.
    return (result: Result<T>): Result<T> => result.that(first, second as Value<Error>);
}

/**
 * Creates a function to apply given `typeGuard` and `error` to the {@linkcode Result.which} method
 * and return the result.
 *
 * @since v0.10.0
 */
export function which<T, U extends T>(typeGuard: TypeGuard<T, U>, error: Value<Error>): Unary<Result<T>, Result<U>>;

/**
 * Creates a function to apply given `typeGuard` and error `message`
 * to the {@linkcode Result.which} method and return the result.
 *
 * @since v0.10.0
 */
export function which<T, U extends T>(typeGuard: TypeGuard<T, U>, message: Value<string>): Unary<Result<T>, Result<U>>;

export function which<T, U extends T>(
    first: TypeGuard<T, U>,
    second: Value<Error> | Value<string>,
): Unary<Result<T>, Result<U>> {
    // Second argument always matches signature of the `Result.which()`, but TSC does not recognize it.
    return (result: Result<T>): Result<U> => result.which(first, second as Value<Error>);
}

/**
 * Creates a function to apply given `condition` and `error` to the {@linkcode Result.when} method
 * and return the result.
 *
 * @since v0.10.0
 */
export function when<T>(condition: Proposition, error: Value<Error>): Unary<Result<T>, Result<T>>;

/**
 * Creates a function to apply given `condition` and error `message`
 * to the {@linkcode Result.when} method and return the result.
 *
 * @since v0.10.0
 */
export function when<T>(condition: Proposition, message: Value<string>): Unary<Result<T>, Result<T>>;

export function when<T>(first: Proposition, second: Value<Error> | Value<string>): Unary<Result<T>, Result<T>> {
    return (result: Result<T>): Result<T> => result.when(first, second as Value<Error>);
}

/**
 * Creates a function to apply a given `recovery` callback to the {@linkcode Result.otherwise} method
 * and return the result.
 *
 * @since v0.10.0
 */
export function otherwise<T>(recovery: Recovery<T>): Unary<Result<T>, Success<T>> {
    return (result: Result<T>): Success<T> => result.otherwise(recovery);
}

/**
 * Creates a function to apply a given `recovery` callback to the {@linkcode Result.or} method
 * and return the result.
 *
 * @since v0.10.0
 */
export function or<T>(recovery: Recovery<T>): Unary<Result<T>, T> {
    return (result: Result<T>): T => result.or(recovery);
}

/**
 * Creates a function to apply given `valueProcedure` and `errorProcedure` callbacks
 * to the {@linkcode Result.through} method and return the given {@linkcode Result}.
 *
 * @since v0.9.0
 */
export function through<T>(
    valueProcedure: UnaryVoid<T>,
    errorProcedure: UnaryVoid<Error>,
): Unary<Result<T>, Result<T>>;

/**
 * Creates a function to apply a given `procedures` callbacks pair to the {@linkcode Result.through} method
 * and return the given {@linkcode Result}.
 *
 * @since v0.9.0
 */
export function through<T>(procedures: BiVoidResult<T>): Unary<Result<T>, Result<T>>;

export function through<T>(
    first: UnaryVoid<T> | BiVoidResult<T>,
    second?: UnaryVoid<Error>,
): Unary<Result<T>, Result<T>> {
    if (Array.isArray(first)) {
        return (result: Result<T>): Result<T> => result.through(first[0], first[1]);
    }
    return (result: Result<T>): Result<T> => result.through(first, defined(second));
}
