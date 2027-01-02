import { isDefined, Present } from '../../value/value';

/**
 * Creates a new {@linkcode Error} with a given `message`.
 *
 * @since v0.1.0
 */
export function error(message: string): Error {
    return new Error(message);
}

/**
 * Returns `true` and narrows the type if a given `value` is an {@linkcode Error}.
 * Returns `false` when the prototype of the `value` cannot be read (for example, for a revoked `Proxy`).
 *
 * @since v0.1.0
 */
export function isError(value: unknown): value is Error {
    try {
        return value instanceof Error;
    }
    catch {
        return false;
    }
}

/**
 * Returns `true` and narrows the type if a given `value` is not an {@linkcode Error}.
 * Returns `true` when the prototype of the `value` cannot be read (for example, for a revoked `Proxy`).
 *
 * @since v0.1.0
 */
export function isNotError<T>(value: Error | T): value is T {
    return !isError(value);
}

/**
 * Excludes the {@linkcode Error} types from a given type `T`.
 *
 * Unlike `Exclude<T, Error>`, keeps the types that can be assigned to an {@linkcode Error},
 * but do not declare the `stack` property (for example, `{ name: string; message: string; }`),
 * or declare that it is always absent (for example, `stack?: never`).
 *
 * TypeScript compares types structurally, while {@linkcode isNotError} checks the prototype of a value.
 * Thus, this type also excludes an object type with the `name`, `message`, and `stack` properties
 * (for example, a serialized error), even though its values are not instances of an {@linkcode Error}.
 *
 * @since v0.12.0
 */
export type ExcludeError<T> = T extends Error
    ? DeclaresStack<T> extends true ? never : T
    : T;

/**
 * Extracts the {@linkcode Error} types from a given type `T`.
 *
 * Unlike `Extract<T, Error>`, omits the types that can be assigned to an {@linkcode Error},
 * but do not declare the `stack` property (for example, `{ name: string; message: string; }`),
 * or declare that it is always absent (for example, `stack?: never`).
 *
 * @since v0.12.0
 */
export type ExtractError<T> = T extends Error
    ? DeclaresStack<T> extends true ? T : never
    : never;

/**
 * Resolves to `true` if a given type `T` declares the `stack` property, and the property can have a value.
 */
type DeclaresStack<T extends Error> = 'stack' extends keyof T
    ? [Present<T['stack']>] extends [never] ? false : true
    : false;

/**
 * A generic output for an {@linkcode Error}.
 * Omits an empty {@linkcode Error.name} or {@linkcode Error.message} and the ": " separator.
 *
 * @returns The same string as `Error.prototype.toString()`.
 *  For an `Exception`, does not include its previous errors.
 *
 * @since v0.2.0
 */
export function errorOutput(error: Error): string {
    if (error.name === '') {
        return error.message;
    }
    if (error.message === '') {
        return error.name;
    }
    return `${error.name}: ${error.message}`;
}

/**
 * Returns the {@linkcode Error.stack} value if it is defined.
 * Otherwise, returns the {@linkcode Error.message} followed by an `at <unknown>` line.
 *
 * @since v0.2.0
 */
export function stack(error: Error): string {
    if (isDefined(error.stack)) {
        return error.stack;
    }
    return [error.message, 'at <unknown>'].join('\n    ');
}
