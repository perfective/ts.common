// eslint-disable-next-line max-classes-per-file -- Result, Success, and Failure are interdependent.
import { Predicate } from '../../boolean/predicate/predicate';
import { Proposition } from '../../boolean/proposition/proposition';
import { isError, isNotError } from '../../error/error/error';
import { Recovery } from '../../error/error/recovery/recovery';
import { caughtError, exception, valueOutput } from '../../error/exception/exception';
import { Nullary, Value, valueOf } from '../../function/function/nullary';
import { Unary, UnaryVoid } from '../../function/function/unary';
import { TypeGuard } from '../../value/type-guard/type-guard';
import { WithoutMarker } from '../../value/type-guard/without';
import { defined, isDefined } from '../../value/value';

import { BiFoldResult, BiMapResult, BiVoidResult } from './arguments';

/**
 * A key of the property that distinguishes a {@linkcode Success} from a {@linkcode Failure} only in the types.
 */
declare const brand: unique symbol;

/**
 * A monadic type that represents a result of a function. It can be a successful value or an error value.
 *
 * The methods do not catch errors thrown in the given callbacks.
 * Use the {@linkcode resultOf} or {@linkcode resultFrom} functions to catch an error as a {@linkcode Failure}.
 *
 * @see Success
 * @see Failure
 *
 * @since v0.9.0
 */
export abstract class Result<T> {
    /**
     * Either an {@linkcode Error} for a Failure or any other value for Success.
     *
     * Success value may be an {@linkcode Error} as well.
     */
    public abstract readonly value: T | Error;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Result.value|value} property,
     * if the instance is a {@linkcode Success}.
     *
     * Ignores the `flatMap` for the Failure.
     *
     * @returns The result of the `flatMap` for a {@linkcode Success}, or the same {@linkcode Failure}.
     *
     * @since v0.9.0
     */
    public abstract onto<U>(
        flatMap: (value: T) => Result<U>,
    ): Result<U>;

    /**
     * Applies a given `mapValue` callback to the {@linkcode Success.value},
     * when the instance is a {@linkcode Success}.
     *
     * If given a `mapError` callback,
     * applies it to the {@linkcode Failure.value} when the instance is a {@linkcode Failure}.
     *
     * @since v0.9.0
     */
    public abstract to<U>(mapValue: Unary<T, U>, mapError?: Unary<Error, Error>): Result<U>;

    /**
     * If the instance is a {@linkcode Success},
     * applies the first callback of a given `maps` pair to the {@linkcode Success.value}
     * and returns its result wrapped into a {@linkcode Success}.
     *
     * Otherwise, applies the second callback of a given `maps` pair to the {@linkcode Failure.value}
     * and returns its result wrapped into a {@linkcode Failure}.
     *
     * @since v0.9.0
     */
    public abstract to<U>(maps: BiMapResult<T, U>): Result<U>;

    /**
     * Applies a given `reduceValue` callback to the {@linkcode Success.value} property.
     * Or applies a given `reduceError` callback to the {@linkcode Failure.value}.
     *
     * Returns the result of the `reduceValue` for a {@linkcode Success}
     * or the result of the `reduceError` for a {@linkcode Failure}.
     *
     * @since v0.9.0
     */
    public abstract into<U>(reduceValue: Unary<T, U>, reduceError: Unary<Error, U>): U;

    /**
     * If the instance is a {@linkcode Success},
     * applies the first callback of a given `fold` pair to the {@linkcode Success.value}
     * and returns the result.
     *
     * If the instance is a {@linkcode Failure},
     * applies the second callback of a given `fold` pair to the {@linkcode Failure.value}
     * and returns the result.
     *
     * @since v0.9.0
     */
    public abstract into<U>(fold: BiFoldResult<T, U>): U;

    /**
     * When the instance is a {@linkcode Success},
     * returns itself if the {@linkcode Success.value} satisfies a given `filter`.
     * Otherwise, returns a {@linkcode Failure} with a given `error`.
     *
     * When the instance is a {@linkcode Failure}, returns itself.
     *
     * @since v0.10.0
     */
    public abstract that(filter: Predicate<T>, error: Value<Error>): Result<T>;

    /**
     * When the instance is a {@linkcode Success},
     * returns itself if the {@linkcode Success.value} satisfies a given `filter`.
     * Otherwise, returns a {@linkcode Failure} with an {@linkcode Exception} with a given `message`
     * and the {@linkcode Success.value} as a message `{{value}}` token and context property.
     *
     * When the instance is a {@linkcode Failure}, returns itself.
     *
     * @since v0.10.0
     */
    public abstract that(filter: Predicate<T>, message: Value<string>): Result<T>;

    /**
     * When the instance is a {@linkcode Success},
     * returns itself with the type narrowed down by the `typeGuard`,
     * if the {@linkcode Success.value|value} satisfies a given `typeGuard`.
     * Otherwise, returns a {@linkcode Failure} with a given `error`.
     *
     * When the instance is a {@linkcode Failure}, returns itself.
     *
     * @since v0.10.0
     */
    public abstract which<U extends T>(typeGuard: TypeGuard<T, U>, error: Value<Error>): Result<U>;

    /**
     * When the instance is a {@linkcode Success},
     * returns itself with the type narrowed down by the `typeGuard`,
     * if the {@linkcode Success.value|value} satisfies a given `typeGuard`
     * Otherwise, returns a {@linkcode Failure} with an {@linkcode Exception} created with a given `message`
     * and the {@linkcode Success.value} as a message `{{value}}` token and context property.
     *
     * When the instance is a {@linkcode Failure}, returns itself.
     *
     * @since v0.10.0
     */
    public abstract which<U extends T>(typeGuard: TypeGuard<T, U>, message: Value<string>): Result<U>;

    /**
     * When the instance is a {@linkcode Success},
     * returns itself if the `condition` is `true`.
     * Otherwise, returns a {@linkcode Failure} with a given `error`.
     *
     * When the instance is a {@linkcode Failure}, returns itself.
     *
     * @since v0.10.0
     */
    public abstract when(condition: Proposition, error: Value<Error>): Result<T>;

    /**
     * When the instance is a {@linkcode Success},
     * returns itself if the `condition` is `true`.
     * Otherwise, returns a {@linkcode Failure} with an {@linkcode Exception} created with a given `message`.
     * The {@linkcode Exception} has no `{{value}}` token, as the `condition` does not depend on the value.
     *
     * When the instance is a {@linkcode Failure}, returns itself.
     *
     * @since v0.10.0
     */
    public abstract when(condition: Proposition, message: Value<string>): Result<T>;

    /**
     * When the instance is a {@linkcode Success}, returns itself.
     *
     * When the instance is a {@linkcode Failure},
     * returns a {@linkcode Success} with the result of a given `recovery` callback
     * applied to the {@linkcode Failure.value}.
     *
     * @since v0.10.0
     */
    public abstract otherwise(recovery: Recovery<T>): Success<T>;

    /**
     * When the instance is a {@linkcode Success},
     * returns its own {@linkcode Success.value|value}.
     *
     * When the instance is a {@linkcode Failure},
     * returns the result of a given `recovery` callback applied to the {@linkcode Failure.value}.
     *
     * @since v0.10.0
     */
    public abstract or(recovery: Recovery<T>): T;

    /**
     * Executes a given `valueProcedure` callback with the {@linkcode Success.value}
     * when the instance is a {@linkcode Success}.
     * Executes a given `errorProcedure` callback with the {@linkcode Failure.value}
     * when the instance is a {@linkcode Failure}.
     *
     * Returns the original {@linkcode Result} object.
     *
     * @since v0.9.0
     */
    public abstract through(valueProcedure: UnaryVoid<T>, errorProcedure: UnaryVoid<Error>): this;

    /**
     * If the instance is a {@linkcode Success},
     * executes the first callback of a given `procedures` pair with the {@linkcode Success.value}.
     *
     * If the instance is a {@linkcode Failure},
     * executes the second callback of a given `procedures` pair with the {@linkcode Failure.value}.
     *
     * Returns the original {@linkcode Result} object.
     *
     * @since v0.9.0
     */
    public abstract through(procedures: BiVoidResult<T>): this;
}

/**
 * An instance of the {@linkcode Result} that represents a successful value.
 *
 * @final
 *
 * @since v0.9.0
 */
export class Success<T> extends Result<T> {
    /**
     * Distinguishes a {@linkcode Success} from a {@linkcode Failure} for TSC.
     *
     * TSC compares types structurally, so without this property
     * it can assign a `Failure<Error>` to a `Success<Error>`.
     * The property is only a type declaration: it does not exist at runtime.
     *
     * The key is a symbol, because an object type of a consumer can have a property with any name.
     * For example, TSC reduces an intersection with a `{ type: 'circle' }` to `never`,
     * when the class has a `type` property of a different literal type.
     */
    protected declare readonly [brand]: 'Success';

    /**
     * Constructs a {@linkcode Success} instance with a given `value`.
     *
     * @since v0.9.0
     */
    public constructor(
        public readonly value: T,
    ) {
        super();
    }

    /**
     * Applies a given `flatMap` callback to the {@linkcode Success.value|value}.
     *
     * @returns The result of the `flatMap`.
     *
     * @since v0.9.0
     */
    public override onto<U>(flatMap: (value: T) => Failure<U>): Failure<U>;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Success.value|value}.
     *
     * @returns The result of the `flatMap`.
     *
     * @since v0.9.0
     */
    public override onto<U>(flatMap: (value: T) => Success<U>): Success<U>;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Success.value|value}.
     *
     * @returns The result of the `flatMap`.
     *
     * @since v0.9.0
     */
    public override onto<U>(flatMap: (value: T) => Result<U>): Result<U>;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Success.value|value}.
     *
     * @returns The result of the `flatMap`.
     *
     * @since v0.9.0
     */
    public override onto<U>(flatMap: (value: T) => Result<U>): Result<U> {
        return flatMap(this.value);
    }

    /**
     * Applies a given `mapValue` callback to the {@linkcode Success.value}.
     * Ignores a given `mapError` callback.
     *
     * Returns the result of the `mapValue` call wrapped into a {@linkcode Success}.
     *
     * @since v0.9.0
     */
    public override to<U>(mapValue: Unary<T, U>, mapError?: Unary<Error, Error>): Success<U>;

    /**
     * Applies the first callback of a given `maps` pair to the {@linkcode Success.value}
     * and returns its result wrapped into a {@linkcode Success}.
     *
     * @since v0.9.0
     */
    public override to<U>(maps: BiMapResult<T, U>): Success<U>;

    public override to<U>(first: Unary<T, U> | BiMapResult<T, U>): Success<U> {
        const mapValue = Array.isArray(first) ? first[0] : first;
        return success(mapValue(this.value));
    }

    /**
     * Applies a given `reduceValue` callback to the {@linkcode Success.value|value}.
     * Ignores the `reduceError` callback.
     *
     * @returns The result of the `reduceValue`.
     *
     * @since v0.9.0
     */
    public override into<U>(reduceValue: Unary<T, U>, reduceError?: Unary<Error, U>): U;

    /**
     * Applies the first callback of a given `fold` pair to the {@linkcode Success.value}
     * and returns the result.
     *
     * @since v0.9.0
     */
    public override into<U>(fold: BiFoldResult<T, U>): U;

    public override into<U>(first: Unary<T, U> | BiFoldResult<T, U>): U {
        const reduce = Array.isArray(first) ? first[0] : first;
        return reduce(this.value);
    }

    /**
     * If the {@linkcode Success.value|value} satisfies a given `filter` returns itself.
     * Otherwise, returns a {@linkcode Failure} with a given `error`.
     *
     * @since v0.10.0
     */
    public override that(filter: Predicate<T>, error: Value<Error>): Result<T>;

    /**
     * If the {@linkcode Success.value|value} satisfies a given `filter` returns itself.
     * Otherwise, returns a {@linkcode Failure} with an {@linkcode Exception} created with a given `message`
     * and the {@linkcode Success.value} as a message `{{value}}` token and context property.
     *
     * @since v0.10.0
     */
    public override that(filter: Predicate<T>, message: Value<string>): Result<T>;

    public override that(first: Predicate<T>, second: Value<Error> | Value<string>): this | Failure<T> {
        if (first(this.value)) {
            return this;
        }
        const error = valueOf(second);
        if (isError(error)) {
            return failure(error);
        }
        return failure(exception(error, {
            value: valueOutput(this.value),
        }, {
            value: this.value,
        }));
    }

    /**
     * If the {@linkcode Success.value|value} satisfies a given `typeGuard`
     * returns itself but with the type narrowed down by the `typeGuard`.
     * Otherwise, returns a {@linkcode Failure} with a given `error`.
     *
     * @since v0.10.0
     */
    public override which<U extends T>(typeGuard: TypeGuard<T, U>, error: Value<Error>): Result<U>;

    /**
     * If the {@linkcode Success.value|value} satisfies a given `typeGuard`
     * returns itself but with the type narrowed down by the `typeGuard`.
     * Otherwise, returns a {@linkcode Failure} with an {@linkcode Exception} created with a given `message`
     * and the {@linkcode Success.value} as a message `{{value}}` token and context property.
     *
     * @since v0.10.0
     */
    public override which<U extends T>(typeGuard: TypeGuard<T, U>, message: Value<string>): Result<U>;

    public override which<U extends T>(first: TypeGuard<T, U>, second: Value<Error> | Value<string>): Result<U> {
        if (first(this.value)) {
            // When condition is true, this.value is of type U extends T.
            // Return it as is instead of passing it through success(this.value).
            return this as unknown as Result<U>;
        }
        const error = valueOf(second);
        if (isError(error)) {
            return failure(error);
        }
        return failure(exception(error, {
            value: valueOutput(this.value),
        }, {
            value: this.value,
        }));
    }

    /**
     * If the `condition` is `true`, returns itself.
     * Otherwise, returns a {@linkcode Failure} with a given `error`.
     *
     * @since v0.10.0
     */
    public override when(condition: Proposition, error: Value<Error>): Result<T>;

    /**
     * If the `condition` is `true`, returns itself.
     * Otherwise, returns a {@linkcode Failure} with an {@linkcode Exception} created with a given `message`.
     * The {@linkcode Exception} has no `{{value}}` token, as the `condition` does not depend on the value.
     *
     * @since v0.10.0
     */
    public override when(condition: Proposition, message: Value<string>): Result<T>;

    public override when(first: Proposition, second: Value<Error> | Value<string>): this | Failure<T> {
        if (valueOf(first)) {
            return this;
        }
        const error = valueOf(second);
        if (isError(error)) {
            return failure(error);
        }
        return failure(exception(error));
    }

    /**
     * Ignores a given `recovery` callback and returns itself.
     *
     * @since v0.10.0
     */
    public override otherwise(recovery: Recovery<T>): this;

    public override otherwise(): this {
        return this;
    }

    /**
     * Ignores a given `recovery` callback and returns its own {@linkcode Success.value|value}.
     *
     * @since v0.10.0
     */
    public override or(recovery: Recovery<T>): T;

    public override or(): T {
        return this.value;
    }

    /**
     * Executes a given `valueProcedure` callback with the {@linkcode Success.value}.
     * Ignores a given `errorProcedure` callback.
     *
     * Returns the original {@linkcode Success} object.
     *
     * @since v0.9.0
     */
    public override through(valueProcedure: UnaryVoid<T>, errorProcedure?: UnaryVoid<Error>): this;

    /**
     * Executes the first callback of a given `procedures` pair with the {@linkcode Success.value}.
     * Returns the original {@linkcode Success} object.
     *
     * @since v0.9.0
     */
    public override through(procedures: BiVoidResult<T>): this;

    public override through(first: UnaryVoid<T> | BiVoidResult<T>): this {
        const procedure = Array.isArray(first) ? first[0] : first;
        procedure(this.value);
        return this;
    }
}

/**
 * An instance of the {@linkcode Result} that represents an error value.
 *
 * @final
 *
 * @since v0.9.0
 */
export class Failure<T> extends Result<T> {
    /**
     * Constructs a {@linkcode Failure} instance.
     *
     * @throws {TypeError} If a passed {@linkcode Failure.value|value} is not an instance of an {@linkcode Error}.
     *
     * @since v0.9.0
     */
    public constructor(
        public readonly value: Error,
    ) {
        super();
        if (isError(this.value)) {
            return;
        }

        throw new TypeError('The value of `Failure` must be an instance of an `Error`');
    }

    /**
     * Ignores a given `flatMap` callback and returns itself.
     *
     * @since v0.9.0
     */
    public override onto<U>(flatMap: (value: T) => Result<U>): Failure<U>;

    /**
     * Returns itself.
     *
     * @since v0.9.0
     */
    public override onto<U>(): Result<U> {
        return this as unknown as Failure<U>;
    }

    /**
     * If given a `mapError` callback,
     * applies it to the {@linkcode Failure.value}
     * and returns the result wrapped into a {@linkcode Failure}.
     * Returns itself, if a `mapError` callback is omitted.
     *
     * Always ignores a given `mapValue` callback.
     *
     * @since v0.9.0
     */
    public override to<U>(mapValue: Unary<T, U>, mapError?: Unary<Error, Error>): Failure<U>;

    /**
     * Applies the second callback of a given `maps` pair to the {@linkcode Failure.value}
     * and returns its result wrapped into a {@linkcode Failure}.
     *
     * @since v0.9.0
     */
    public override to<U>(maps: BiMapResult<T, U>): Failure<U>;

    public override to<U>(
        first: Unary<T, U> | BiMapResult<T, U>,
        second?: Unary<Error, Error>,
    ): Failure<U> {
        const mapError = Array.isArray(first) ? first[1] : second;
        if (isDefined(mapError)) {
            return failure(mapError(this.value));
        }
        return this as unknown as Failure<U>;
    }

    /**
     * Applies a given `reduceError` callback to the {@linkcode Failure.value} {@linkcode Error}.
     * Ignores a given `reduceValue` callback.
     *
     * @returns The result of the `reduceError` call.
     *
     * @since v0.9.0
     */
    public override into<U>(reduceValue: Unary<T, U>, reduceError: Unary<Error, U>): U;

    /**
     * Applies the second callback of a given `fold` pair to the {@linkcode Failure.value}
     * and returns the result.
     *
     * @since v0.9.0
     */
    public override into<U>(fold: BiFoldResult<T, U>): U;

    public override into<U>(
        first: Unary<T, U> | BiFoldResult<T, U>,
        second?: Unary<Error, U>,
    ): U {
        const reduceError = Array.isArray(first) ? first[1] : defined(second);
        return reduceError(this.value);
    }

    /**
     * Ignores both arguments and returns itself.
     *
     * @since v0.10.0
     */
    public override that(filter: Predicate<T>, error: Value<Error>): this;

    /**
     * Ignores both arguments and returns itself.
     *
     * @since v0.10.0
     */
    public override that(filter: Predicate<T>, message: Value<string>): this;

    public override that(): this {
        return this;
    }

    /**
     * Ignores both arguments and returns itself.
     *
     * @since v0.10.0
     */
    public override which<U extends T>(typeGuard: TypeGuard<T, U>, error: Value<Error>): Failure<U>;

    /**
     * Ignores both arguments and returns itself.
     *
     * @since v0.10.0
     */
    public override which<U extends T>(typeGuard: TypeGuard<T, U>, message: Value<string>): Failure<U>;

    public override which(): this {
        return this;
    }

    /**
     * Ignores both arguments and returns itself.
     *
     * @since v0.10.0
     */
    public override when(condition: Proposition, error: Value<Error>): this;

    /**
     * Ignores both arguments and returns itself.
     *
     * @since v0.10.0
     */
    public override when(condition: Proposition, message: Value<string>): this;

    public override when(): this {
        return this;
    }

    /**
     * Returns a {@linkcode Success} with the result of a given `recovery` callback
     * applied to the {@linkcode Failure.value}.
     *
     * @since v0.10.0
     */
    public override otherwise(recovery: Recovery<T>): Success<T> {
        return success(recovery(this.value));
    }

    /**
     * Returns the result of a given `recovery` function applied to the {@linkcode Failure.value}.
     *
     * @since v0.10.0
     */
    public override or(recovery: Recovery<T>): T {
        return recovery(this.value);
    }

    /**
     * Executes a given `errorProcedure` callback with the {@linkcode Failure.value}.
     * Ignores a given `valueProcedure` callback.
     *
     * Returns itself.
     *
     * @since v0.9.0
     */
    public override through(valueProcedure: UnaryVoid<T>, errorProcedure: UnaryVoid<Error>): this;

    /**
     * Executes the second callback of a given `procedures` pair with the {@linkcode Failure.value}.
     *
     * Returns the original {@linkcode Failure} object.
     *
     * @since v0.9.0
     */
    public override through(procedures: BiVoidResult<T>): this;

    public override through(
        first: UnaryVoid<T> | BiVoidResult<T>,
        second?: UnaryVoid<Error>,
    ): this {
        // If the first argument is not an array, then the second argument must be present due to the method signature.
        const procedure = Array.isArray(first) ? first[1] : defined(second);
        procedure(this.value);
        return this;
    }
}

/**
 * An object that has the required properties of an {@linkcode Error}, but is not an {@linkcode Error}.
 *
 * TypeScript compares types structurally, so this object can be assigned to an {@linkcode Error}.
 * An {@linkcode Error} cannot be assigned to this type, because it declares the `stack` property as a `string`.
 */
interface ErrorLike {
    readonly name: string;
    readonly message: string;
    readonly stack?: never;
}

/**
 * Excludes the {@linkcode Error} types from a given type `T`.
 *
 * Unlike `Exclude<T, Error>`, keeps the types that can be assigned to an {@linkcode Error},
 * but do not declare the `stack` property (for example, `{ name: string; message: string; }`).
 */
type ExcludeError<T> = T extends Error
    ? 'stack' extends keyof T ? never : T
    : T;

/**
 * Extracts the {@linkcode Error} types from a given type `T`.
 *
 * Unlike `Extract<T, Error>`, omits the types that can be assigned to an {@linkcode Error},
 * but do not declare the `stack` property (for example, `{ name: string; message: string; }`).
 */
type ExtractError<T> = T extends Error
    ? 'stack' extends keyof T ? T : never
    : never;

/**
 * Resolves to a {@linkcode Result} of the non-error types,
 * if a given type `T` is a union that has an {@linkcode Error} type,
 * or is a broad type that can hold any {@linkcode Error} (for example, `unknown` or `object`).
 * Resolves to a {@linkcode Result} of `T`, if `T` has only {@linkcode Error} types.
 * Otherwise, resolves to a {@linkcode Success} of `T`.
 *
 * An object type that has the `name` and `message` properties, but does not declare the `stack` property,
 * is a non-error type.
 *
 * It is the return type of the {@linkcode result} function for a non-error value.
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches `unknown`, `object`, and `{}`
export type ResultFor<T> = [Error | object] extends [T]
    ? Result<ExcludeError<T>>
    : [ExtractError<T>] extends [never]
        ? Success<T>
        : Result<[ExcludeError<T>] extends [never] ? T : ExcludeError<T>>;

/**
 * Creates a {@linkcode Success} from a given object that has the `name` and `message` properties,
 * but is not an {@linkcode Error} (for example, `{ name: 'Error', message: 'Error' }`).
 *
 * If the `value` is an {@linkcode Error} that was assigned to a type without the `stack` property,
 * creates a {@linkcode Failure}, but the return type is still a {@linkcode Success}.
 * Use a union with an {@linkcode Error} as the type of this `value` to get a {@linkcode Result}.
 *
 * @since v0.12.0
 */
export function result<T>(value: ErrorLike & T): ResultFor<T>;

/**
 * Creates a {@linkcode Failure} from a given error value.
 *
 * Use the `success` function if you need to return an {@linkcode Error} as a {@linkcode Success}.
 *
 * @see success()
 *
 * @since v0.9.0
 */
export function result<T>(value: Error): Failure<T>;

/**
 * Creates a {@linkcode Success} from a given non-error value.
 *
 * If the type of a given `value` is a union with an {@linkcode Error} type (for example, `number | Error`),
 * returns a {@linkcode Result} of the non-error types.
 * If the type of a given `value` is `unknown` or `object`, it can hold an {@linkcode Error},
 * so the function also returns a {@linkcode Result}.
 *
 * @since v0.9.0
 */
// eslint-disable-next-line @typescript-eslint/unified-signatures -- `ErrorLike` must be matched before an `Error`
export function result<T>(value: T): ResultFor<T>;

/**
 * Creates a {@linkcode Failure} if the `value` is an {@linkcode Error}
 * or a {@linkcode Success} for non-error values.
 *
 * @since v0.9.0
 */
export function result<T>(value: T | Error): Result<ExcludeError<T>>;

/**
 * Creates a {@linkcode Failure} if the `value` is an {@linkcode Error}
 * or a {@linkcode Success} for non-error values.
 *
 * @since v0.9.0
 */
export function result<T>(value: T | Error): Result<T> {
    if (isNotError<T>(value)) {
        return success<T>(value);
    }
    return failure<T>(value);
}

/**
 * Calls a given `callback` in a try-catch block
 * and passes the returned value to the {@linkcode result} function.
 *
 * If the `callback` returns or throws an {@linkcode Error}, returns it as a {@linkcode Failure}.
 * If the thrown value is not an {@linkcode Error},
 * wraps it into an {@linkcode Exception} with the {@linkcode caughtError} function.
 * Otherwise, returns the result of the `callback` wrapped into a {@linkcode Success}.
 *
 * Use this function to wrap up legacy functions that throw errors into a {@linkcode Result}.
 *
 * @since v0.9.0
 */
export function resultOf<T>(callback: Nullary<T>): Result<ExcludeError<T>> {
    try {
        return result(callback()) as Result<ExcludeError<T>>;
    }
    catch (error: unknown) {
        return failure(caughtError(error));
    }
}

/**
 * Creates a function to transform a `value` with a given `map` callback in a try-catch block
 * and pass the returned value to the {@linkcode result} function.
 *
 * If the `map` callback returns or throws an {@linkcode Error}, returns it as a {@linkcode Failure}.
 * If the thrown value is not an {@linkcode Error},
 * wraps it into an {@linkcode Exception} with the {@linkcode caughtError} function.
 * Otherwise, returns the result of the `map` callback wrapped into a {@linkcode Success}.
 *
 * @since v0.9.0
 */
export function resultFrom<T, U>(map: (value: T) => U): Unary<T, Result<ExcludeError<U>>> {
    return (value: T): Result<ExcludeError<U>> => resultOf(() => map(value));
}

/**
 * Creates a {@linkcode Success} from a given value.
 *
 * @since v0.9.0
 */
export function success<T>(value: T): Success<T> {
    return new Success(value);
}

/**
 * Creates a function to transform a `value` with a given `map` callback
 * and return it as a {@linkcode Success}.
 *
 * @since v0.9.0
 */
export function successFrom<T, U>(map: (value: T) => U): Unary<T, Success<U>> {
    return (value: T): Success<U> => success(map(value));
}

/**
 * Creates a {@linkcode Failure} from a given {@linkcode Error} value.
 *
 * @throws {TypeError} If a non-{@linkcode Error} value passed in runtime.
 *
 * @since v0.9.0
 */
export function failure<T>(error: Error): Failure<T> {
    return new Failure(error);
}

/**
 * Creates a function to transform a `value` with a given `map` callback
 * and return it as a {@linkcode Failure}.
 *
 * The type of the {@linkcode Failure} is `Failure<T>` by default.
 * Use the `U` type parameter when the {@linkcode Failure} is a part of a {@linkcode Result} of another type.
 *
 * @since v0.9.0
 */
export function failureFrom<T, U = T>(map: (value: T) => Error): Unary<T, Failure<U>> {
    return (value: T): Failure<U> => failure(map(value));
}

/**
 * Narrows each type of a union `V` to a {@linkcode Result}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Result},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsResult<V> = (V extends unknown
    ? unknown extends V ? Result<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Success<any> | Failure<any> | Result<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Result<unknown> : never
    : never) extends infer U
    ? U extends Result<unknown> ? U : U & Result<unknown>
    : never;

/**
 * Returns true if a given value is a {@linkcode Result}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.9.0
 */
export function isResult<V>(
    value: V | NoInfer<AsResult<V>>,
): value is AsResult<V> {
    return value instanceof Result;
}

/**
 * Excludes a {@linkcode Result} from each type of a union `V`.
 */
type AsNotResult<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Success<any> | Failure<any> | Result<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Success' | 'Failure'> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Result}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isResult} guard for such a value.
 *
 * @since v0.9.0
 */
export function isNotResult<V>(value: V): value is AsNotResult<V> {
    return !(value instanceof Result);
}

/**
 * Narrows each type of a union `V` to a {@linkcode Success}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Success},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsSuccess<V> = (V extends unknown
    ? unknown extends V ? Success<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Failure<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Success<any>; } ? V
        // `Success` is first, because TSC takes the overloads of its methods before the ones of `Result`.
        : V extends Result<infer T> ? Success<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Success<unknown> : never
    : never) extends infer U
    ? U extends Success<unknown> ? U : U & Success<unknown>
    : never;

/**
 * Returns true if a given value is a {@linkcode Success}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.9.0
 */
export function isSuccess<V>(
    value: V | NoInfer<AsSuccess<V>>,
): value is AsSuccess<V> {
    return value instanceof Success;
}

/**
 * Excludes a {@linkcode Success} from each type of a union `V`.
 */
type AsNotSuccess<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Failure<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Success<any> ? never
        // `Failure` is first, because TSC takes the overloads of its methods before the ones of `Result`.
        : V extends Result<infer T> ? Failure<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Success'> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Success}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isSuccess} guard for such a value.
 *
 * @since v0.9.0
 */
export function isNotSuccess<V>(value: V | NoInfer<AsNotSuccess<V>>): value is AsNotSuccess<V> {
    return !(value instanceof Success);
}

/**
 * Narrows each type of a union `V` to a {@linkcode Failure}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Failure},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsFailure<V> = (V extends unknown
    ? unknown extends V ? Failure<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Failure<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Success<any> ? never
        // `Failure` is first, because TSC takes the overloads of its methods before the ones of `Result`.
        : V extends Result<infer T> ? Failure<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Failure<unknown> : never
    : never) extends infer U
    ? U extends Failure<unknown> ? U : U & Failure<unknown>
    : never;

/**
 * Returns true if a given value is a {@linkcode Failure}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.9.0
 */
export function isFailure<V>(
    value: V | NoInfer<AsFailure<V>>,
): value is AsFailure<V> {
    return value instanceof Failure;
}

/**
 * Excludes a {@linkcode Failure} from each type of a union `V`.
 */
type AsNotFailure<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Failure<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Success<any>; } ? V
        // `Success` is first, because TSC takes the overloads of its methods before the ones of `Result`.
        : V extends Result<infer T> ? Success<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Failure'> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Failure}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isFailure} guard for such a value.
 *
 * @since v0.9.0
 */
export function isNotFailure<V>(value: V | NoInfer<AsNotFailure<V>>): value is AsNotFailure<V> {
    return !(value instanceof Failure);
}
