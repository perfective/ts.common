import { Value, valueOf } from '../../function/function/nullary';
import { isString } from '../../string/string/string';
import { isDefined } from '../../value/value';
import { caughtError, Exception, exception } from '../exception/exception';
import { ExceptionContext } from '../exception/exception-context';
import { exceptionMessage } from '../exception/exception-message';
import { ExceptionTokens } from '../exception/exception-tokens';

/**
 * A function that throws an {@linkcode Error}.
 *
 * @since v0.2.2
 */
export type Panic = (cause?: unknown) => never;

/**
 * Throws an {@linkcode Exception} with a given `message` template with `tokens`
 * and additional `context` data.
 *
 * @throws {Exception} - created with given parameters.
 *
 * @since v0.2.0
 */
// eslint-disable-next-line unicorn/prefer-options-parameter -- tokens and context have different semantics
export function throws(message: string, tokens?: ExceptionTokens, context?: ExceptionContext): never;

/**
 * Throws a given {@linkcode Error}.
 * If given a callback, throws an {@linkcode Error} returned by the callback.
 *
 * @throws {Error} - given or returned by the callback.
 *
 * @since v0.1.0
 */
export function throws<E extends Error>(error: Value<E>): never;

/**
 * Throws a given error, or an {@linkcode Exception} with a given message.
 *
 * @throws {Error} - given, returned by the callback, or created with given parameters.
 */
// eslint-disable-next-line complexity -- complexity is 2.
export function throws<E extends Error>(
    first: Value<E> | string,
    // eslint-disable-next-line unicorn/prefer-options-parameter -- tokens and context have different semantics
    second: ExceptionTokens = {},
    third: ExceptionContext = {},
): never {
    const error: Error | string = valueOf(first);
    if (isString(error)) {
        throw exception(error, second, third);
    }
    throw error;
}

/**
 * Creates a function that throws an {@linkcode Exception} with a given `message` template
 * with `tokens` and additional `context` data.
 * If the `cause` is defined (`null` included), sets the `cause` as a `previous` error.
 * Wraps a non-{@linkcode Error} `cause` with {@linkcode caughtError}.
 *
 * @since v0.2.0
 */
// eslint-disable-next-line unicorn/prefer-options-parameter -- tokens and context have different semantics
export function panic(message: string, tokens?: ExceptionTokens, context?: ExceptionContext): Panic;

/**
 * Creates a function that throws a given {@linkcode Error}.
 * Ignores the `cause`, even when it is defined.
 *
 * @since v0.1.0
 */
export function panic<E extends Error>(error: Value<E>): Panic;

export function panic<E extends Error>(
    first: Value<E> | string,
    // eslint-disable-next-line unicorn/prefer-options-parameter -- tokens and context have different semantics
    second: ExceptionTokens = {},
    third: ExceptionContext = {},
): Panic {
    return (cause?: unknown): never => {
        const error: Error | string = valueOf(first);
        if (isString(error)) {
            throw new Exception(
                exceptionMessage(error, second),
                third,
                isDefined(cause) ? caughtError(cause) : null,
            );
        }
        throw error;
    };
}

/**
 * Throws an {@linkcode Exception} with a given `message` caused by a `previous` {@linkcode Error}.
 * Exception message may contain given `tokens` and additional `context` data.
 *
 * @throws {Exception} - created with given parameters.
 *
 * @since v0.2.0
 */
export function rethrows(
    previous: Error,
    message: string,
    // eslint-disable-next-line unicorn/prefer-options-parameter -- tokens and context have different semantics
    tokens: ExceptionTokens = {},
    context: ExceptionContext = {},
): never {
    throw new Exception(exceptionMessage(message, tokens), context, previous);
}
