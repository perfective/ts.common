// eslint-disable-next-line max-classes-per-file -- Maybe<T>, Just<T>, and Nothing<T> are co-dependent
import { Predicate } from '../../boolean/predicate/predicate';
import { isTrue, Proposition } from '../../boolean/proposition/proposition';
import { Value, valueOf } from '../../function/function/nullary';
import { Unary } from '../../function/function/unary';
import { IsDeclaredKey } from '../../object/property/declared-key';
import { TypeGuard } from '../../value/type-guard/type-guard';
import { WithoutMarker } from '../../value/type-guard/without';
import { isAbsent, isDefined, isNull, isPresent, Present } from '../../value/value';

/**
 * A key of the property that distinguishes a {@linkcode Just} from a {@linkcode Nothing} only in the types.
 */
declare const brand: unique symbol;

/**
 * Type {@linkcode Maybe} contains a defined and non-null value `T`
 * (as an instance of {@linkcode Just})
 * or a `null` or an `undefined` value
 * (as an instance of {@linkcode Nothing}).
 *
 * @see Just
 * @see Nothing
 *
 * @since v0.1.0
 */
export abstract class Maybe<T> {
    /**
     * Either a present value of type `T` or an absent value (null or undefined).
     */
    public abstract readonly value: T | null | undefined;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Just.value},
     * if the instance is a {@linkcode Just}.
     * Returns the result of the `flatMap`.
     *
     * If the instance is a {@linkcode Nothing},
     * ignores the `flatMap` callback and returns itself.
     *
     * @since v0.3.2
     */
    public abstract onto<U>(
        flatMap: (value: T) => Maybe<Present<U>>,
    ): Maybe<Present<U>>;

    /**
     * Applies a given `map` callback to the {@linkcode Just.value},
     * if the instance is a {@linkcode Just}.
     * Returns the result of the `map` wrapped into a {@linkcode Maybe}.
     *
     * If the instance is a {@linkcode Nothing},
     * ignores the `map` callback and returns itself.
     *
     * @since v0.3.2
     */
    public abstract to<U>(
        map: (value: T) => U | null | undefined,
    ): Maybe<U>;

    /**
     * Applies a given `reduce` callback to the {@linkcode Maybe.value}
     * (for both {@linkcode Just} and {@linkcode Nothing}).
     *
     * @returns The result of the `reduce`.
     *
     * @since v0.9.0
     */
    public abstract into<U>(
        reduce: (value: T | null | undefined) => U
    ): U;

    /**
     * If an instance is a {@linkcode Just},
     * returns a value of a given {@linkcode Just.value} `property` wrapped into a {@linkcode Maybe}.
     *
     * If an instance is a {@linkcode Nothing},
     * ignores the `property` argument and returns itself.
     *
     * If the `property` is a function, it is called only for a {@linkcode Just}.
     *
     * @since v0.1.0
     */
    // Using Present<T[K]> to exclude null | undefined from the type.
    public abstract pick<K extends keyof T>(property: Value<K>): Maybe<Present<T[K]>>;

    /**
     * If an instance is a {@linkcode Just},
     * applies a given `filter` callback to the {@linkcode Just.value}.
     * Returns the original {@linkcode Just} when the `filter` returns true,
     * otherwise returns {@linkcode nothing}().
     *
     * If an instance is a {@linkcode Nothing},
     * ignores the `filter` callback and returns itself.
     *
     * @since v0.1.0
     */
    public abstract that(filter: Predicate<T>): Maybe<T>;

    /**
     * If an instance is a {@linkcode Just},
     * applies a given `filter` type guard to the {@linkcode Just.value}.
     * Returns the original {@linkcode Just} with a narrowed down type of the {@linkcode Just.value},
     * when the `filter` returns true,
     * otherwise returns {@linkcode nothing}().
     *
     * If an instance is a {@linkcode Nothing},
     * ignores the `filter` callback and returns itself.
     *
     * @since v0.5.0
     */
    public abstract which<U extends T>(filter: TypeGuard<T, U>): Maybe<U>;

    /**
     * If an instance is a {@linkcode Just},
     * evaluates a given `condition` (a boolean or a nullary function that returns a boolean)
     * regardless of the {@linkcode Just.value}.
     *
     * Returns the original {@linkcode Just} when the `condition` returns true,
     * otherwise returns {@linkcode nothing}().
     *
     * If an instance is a {@linkcode Nothing},
     * ignores the `condition` and returns itself.
     *
     * @since v0.3.0
     */
    public abstract when(condition: Proposition): Maybe<T>;

    /**
     * If an instance is a {@linkcode Nothing}
     * returns a given present `fallback` value as a {@linkcode Just}.
     *
     * If an instance is a {@linkcode Just},
     * ignores the `fallback` and returns itself.
     *
     * If the `fallback` is a function, it is called only for a {@linkcode Nothing}.
     *
     * @since v0.7.0
     */
    public abstract otherwise(fallback: Value<T>): Just<T>;

    /**
     * If an instance is a {@linkcode Nothing}
     * returns a given `fallback` value as a {@linkcode Maybe}.
     *
     * If an instance is a {@linkcode Just},
     * ignores the `fallback` and returns itself.
     *
     * If the `fallback` is a function, it is called only for a {@linkcode Nothing}.
     *
     * @since v0.1.0
     */
    public abstract otherwise(fallback: Value<T | null | undefined>): Maybe<T>;

    /**
     * If an instance is a {@linkcode Nothing}
     * returns a given present `fallback` value.
     *
     * If an instance is a {@linkcode Just},
     * ignores the `fallback` and returns {@linkcode Just.value}.
     *
     * If the `fallback` is a function, it is called only for a {@linkcode Nothing}.
     *
     * @since v0.1.5
     */
    public abstract or(fallback: Value<T>): T;

    /**
     * If an instance is a {@linkcode Nothing}
     * returns a given nullable `fallback` value.
     *
     * If an instance is a {@linkcode Just},
     * ignores the `fallback` and returns {@linkcode Just.value} as a nullable type.
     *
     * If the `fallback` is a function, it is called only for a {@linkcode Nothing}.
     *
     * @since v0.1.5
     */
    public abstract or(fallback: Value<T | null>): T | null;

    /**
     * If an instance is a {@linkcode Nothing}
     * returns a given optional `fallback` value.
     *
     * If an instance is a {@linkcode Just},
     * ignores the `fallback` and returns {@linkcode Just.value} as an optional type.
     *
     * If the `fallback` is a function, it is called only for a {@linkcode Nothing}.
     *
     * @since v0.1.5
     */
    public abstract or(fallback: Value<T | undefined>): T | undefined;

    /**
     * If an instance is a {@linkcode Nothing}
     * returns a given optional and nullable `fallback` value.
     *
     * If an instance is a {@linkcode Just},
     * ignores the `fallback` and returns {@linkcode Just.value} as an optional and nullable type.
     *
     * If the `fallback` is a function, it is called only for a {@linkcode Nothing}.
     *
     * @since v0.1.5
     */
    public abstract or(fallback: Value<T | null | undefined>): T | null | undefined;

    /**
     * If an instance is a {@linkcode Just},
     * runs a given `procedure` with the {@linkcode Just.value}.
     * Ignores the `procedure` result and returns the original {@linkcode Just}.
     *
     * If an instance is a {@linkcode Nothing},
     * ignores the `procedure` and returns itself.
     *
     * @since v0.9.0
     */
    public abstract through(procedure: (value: T) => void): Maybe<T>;
}

/**
 * Type {@linkcode Just} represents a defined non-null value of type `T`.
 *
 * @final
 *
 * @since v0.3.0
 */
export class Just<T> extends Maybe<T> {
    /**
     * Distinguishes a {@linkcode Just} from a {@linkcode Nothing} for TSC.
     *
     * TSC compares types structurally, so without this property
     * it can assign a `Nothing<any>` to a `Just<any>`.
     * The property is only a type declaration: it does not exist at runtime.
     *
     * The key is a symbol, because an object type of a consumer can have a property with any name.
     * For example, TSC reduces an intersection with a `{ type: 'circle' }` to `never`,
     * when the class has a `type` property of a different literal type.
     */
    protected declare readonly [brand]: 'Just';

    /**
     * Creates an instance of {@linkcode Just} from a given defined non-null `value`.
     *
     * @throws {TypeError} If the given `value` is null or undefined in runtime.
     */
    public constructor(
        public readonly value: Present<T>,
    ) {
        super();
        // Catches an error when the given argument passes the type definition, but is null or undefined in runtime.
        if (isNull(this.value)) {
            throw new TypeError('The value of `Just` must not be `null`');
        }
        if (isDefined(this.value)) {
            return;
        }

        throw new TypeError('The value of `Just` must not be `undefined`');
    }

    /**
     * Applies a given `flatMap` callback to the {@linkcode Just.value}.
     *
     * @returns The {@linkcode Just} result of the `flatMap`.
     *
     * @since v0.3.2
     */
    public onto<U>(flatMap: (value: T) => Just<Present<U>>): Just<Present<U>>;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Just.value}.
     *
     * @returns The {@linkcode Nothing} result of the `flatMap`.
     *
     * @since v0.3.2
     */
    public onto<U>(flatMap: (value: T) => Nothing<Present<U>>): Nothing<Present<U>>;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Just.value}.
     *
     * @returns The result of the `flatMap`.
     *
     * @since v0.3.2
     */
    public onto<U>(flatMap: (value: T) => Maybe<Present<U>>): Maybe<Present<U>>;

    /**
     * Applies a given `flatMap` callback to the {@linkcode Just.value}.
     *
     * @returns The result of the `flatMap`.
     *
     * @since v0.3.2
     */
    public onto<U>(
        flatMap: (value: T) => Maybe<Present<U>>,
    ): Maybe<Present<U>> {
        return flatMap(this.value);
    }

    /**
     * Applies a given `map` callback to the {@linkcode Just.value}.
     *
     * @returns The present result of the `map` wrapped into a {@linkcode Just}.
     *
     * @since v0.3.2
     */
    // Return type has to be Present<U> to exclude null or undefined from the type U
    public to<U>(map: (value: T) => Present<U>): Just<U>;

    /**
     * Applies a given `map` callback to the {@linkcode Just.value}.
     *
     * @returns The absent result of the `map` wrapped into a {@linkcode Nothing}.
     *
     * @since v0.3.2
     */
    public to<U>(map: (value: T) => null | undefined): Nothing<U>;

    /**
     * Applies a given `map` callback to the {@linkcode Just.value}.
     *
     * @returns The result of the `map` wrapped into a {@linkcode Maybe}.
     *
     * @since v0.3.2
     */
    public to<U>(map: (value: T) => U | null | undefined): Maybe<U>;

    /**
     * Applies a given `map` callback to the {@linkcode Just.value}.
     *
     * @returns The result of the `map` wrapped into a {@linkcode Maybe}.
     *
     * @since v0.3.2
     */
    public to<U>(map: (value: T) => U | null | undefined): Maybe<U> {
        return maybe<U>(map(this.value));
    }

    /**
     * Applies a given `reduce` callback to the {@linkcode Just.value}.
     *
     * @returns The result of the `reduce`.
     *
     * @since v0.9.0
     */
    public into<U>(reduce: (value: T) => U): U {
        return reduce(this.value);
    }

    /**
     * Returns a value of a given {@linkcode Just.value} `property` wrapped into a {@linkcode Maybe}.
     * When the `property` is declared in the type `T` and is required (cannot be absent), returns a {@linkcode Just}.
     *
     * An array index or a dictionary key that is allowed only by an index signature can be missing,
     * so the return type is {@linkcode Maybe}, even when the type of the elements excludes `null` and `undefined`.
     *
     * @since v0.1.0
     */
    public pick<K extends keyof T>(property: Value<K>): JustPicked<T, K>;

    /**
     * Returns a value of a given {@linkcode Just.value} `property` wrapped into a {@linkcode Maybe}.
     *
     * @since v0.1.0
     */
    public pick<K extends keyof T>(property: Value<K>): Just<T[K]> | Maybe<Present<T[K]>> {
        return this.to(value => value[valueOf(property)]) as unknown as Maybe<Present<T[K]>>;
    }

    /**
     * Applies a given `filter` callback to the {@linkcode Just.value}.
     *
     * @returns The original {@linkcode Just} when the `filter` returns true,
     * otherwise returns {@linkcode nothing}().
     *
     * @since v0.1.0
     */
    public that(filter: Predicate<T>): Maybe<T> {
        if (filter(this.value)) {
            return this;
        }
        return nothing<T>() as Maybe<T>;
    }

    /**
     * Applies a given `filter` type guard to the {@linkcode Just.value}.
     *
     * @returns The original {@linkcode Just} with a narrowed down type of the {@linkcode Just.value},
     * when the `filter` returns true.
     * Otherwise, returns {@linkcode nothing}().
     *
     * @since v0.5.0
     */
    public which<U extends T>(filter: TypeGuard<T, U>): Maybe<U> {
        if (filter(this.value)) {
            // When condition is true, this.value is of type U extends T.
            // Return it as is instead of passing it through just(this.value).
            return this as unknown as Just<U>;
        }
        return nothing<U>() as Maybe<U>;
    }

    /**
     * Evaluates a given `condition` (a boolean or a nullary function that returns a boolean)
     * regardless of the {@linkcode Just.value}.
     *
     * @returns The original {@linkcode Just} when the `condition` returns true,
     * otherwise returns {@linkcode nothing}().
     *
     * @since v0.3.0
     */
    public when(condition: Proposition): Maybe<T> {
        if (isTrue(condition)) {
            return this;
        }
        return nothing() as Maybe<T>;
    }

    /**
     * Ignores a given `fallback` value and returns itself.
     *
     * @since v0.1.0
     */
    public otherwise(fallback: Value<T | null | undefined>): Just<T>;
    public otherwise(): this {
        return this;
    }

    /**
     * Ignores a given `fallback` value and returns own {@linkcode Just.value}.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<T | null | undefined>): T;
    public or(): T {
        return this.value;
    }

    /**
     * Runs a given `procedure` with the {@linkcode Just.value} as an argument.
     *
     * Ignores the `procedure` result and returns the original {@linkcode Just}.
     *
     * @since v0.9.0
     */
    public through(procedure: (value: T) => void): this {
        procedure(this.value);
        return this;
    }
}

/**
 * The result of {@linkcode Just.pick} for a property `K` of type `T`.
 *
 * Resolves to {@linkcode Just} when `T` declares the property and the property cannot be absent.
 * Otherwise, resolves to {@linkcode Maybe}.
 *
 * Use it as the return type of a generic function that calls {@linkcode Just.pick}.
 *
 * @since v0.12.0
 */
export type JustPicked<T, K extends keyof T> = T[K] extends Present<T[K]>
    ? IsDeclaredKey<T, K> extends true ? Just<T[K]> : Maybe<Present<T[K]>>
    : Maybe<Present<T[K]>>;

/**
 * Type {@linkcode Nothing} represents an undefined or a null value of type `T`.
 *
 * @final
 *
 * @since v0.3.0
 */
export class Nothing<T> extends Maybe<T> {
    /**
     * Creates an instance of {@linkcode Nothing} from a given undefined or null `value`.
     *
     * @throws {TypeError} If the given `value` is defined and non-null in runtime.
     */
    public constructor(
        public readonly value: null | undefined,
    ) {
        super();
        if (isAbsent(this.value)) {
            return;
        }

        throw new TypeError('Nothing value must be absent');
    }

    /**
     * Ignores a given `flatMap` callback and returns itself.
     *
     * @since v0.3.2
     */
    public onto<U>(
        flatMap: (value: T) => Maybe<Present<U>>,
    ): Nothing<Present<U>>;
    public onto<U>(): Nothing<U> {
        return this as unknown as Nothing<U>;
    }

    /**
     * Ignores a given `map` callback and returns itself.
     *
     * @since v0.3.2
     */
    public to<U>(map: (value: T) => U | null | undefined): Nothing<U>;
    public to<U>(): Nothing<U> {
        return this as unknown as Nothing<U>;
    }

    /**
     * Applies a given `reduce` callback to the {@linkcode Nothing.value}.
     *
     * @returns The result of the `reduce`.
     *
     * @since v0.9.0
     */
    public into<U>(reduce: (value: null | undefined) => U): U {
        return reduce(this.value);
    }

    /**
     * Ignores a given `property` and returns itself.
     *
     * @since v0.1.0
     */
    public pick<K extends keyof T>(property: Value<K>): Nothing<Present<T[K]>>;
    public pick<K extends keyof T>(): Nothing<Present<T[K]>> {
        return this as unknown as Nothing<Present<T[K]>>;
    }

    /**
     * Ignores a given `filter` callback and returns itself.
     *
     * @since v0.1.0
     */
    public that(filter: Predicate<T>): Nothing<T>;
    public that(): this {
        return this;
    }

    /**
     * Ignores a given `filter` callback and returns itself
     * with a narrowed down type of the {@linkcode Maybe.value}.
     *
     * @since v0.5.0
     */
    public which<U extends T>(filter: TypeGuard<T, U>): Nothing<U>;
    public which<U extends T>(): Nothing<U> {
        return this as unknown as Nothing<U>;
    }

    /**
     * Ignores a given `condition` and returns itself.
     *
     * @since v0.3.0
     */
    public when(condition: Proposition): Nothing<T>;
    public when(): this {
        return this;
    }

    /**
     * Returns a given null or undefined `fallback` value as a {@linkcode Nothing}.
     *
     * @since v0.1.0
     */
    public otherwise(fallback: Value<null | undefined>): Nothing<T>;

    /**
     * Returns a given present `fallback` value as a {@linkcode Just}.
     *
     * @since v0.1.0
     */
    public otherwise(fallback: Value<T>): Just<T>;

    /**
     * Returns a given `fallback` value as a {@linkcode Maybe}.
     *
     * @since v0.1.0
     */
    public otherwise(fallback: Value<T | null | undefined>): Maybe<T>;

    public otherwise(fallback: Value<T | null | undefined>): Maybe<T> {
        return maybe(valueOf(fallback));
    }

    /**
     * Returns a given null `fallback` value.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<null>): null;

    /**
     * Returns a given undefined `fallback` value.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<undefined>): undefined;

    /**
     * Returns a given present `fallback` value.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<T>): T;

    /**
     * Returns a given nullable `fallback` value.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<T | null>): T | null;

    /**
     * Returns a given optional `fallback` value.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<T | undefined>): T | undefined;

    /**
     * Returns a given `fallback` value.
     *
     * @since v0.1.5
     */
    public or(fallback: Value<T | null | undefined>): T | null | undefined;

    public or(
        fallback: Value<T | null | undefined> | Value<T | null> | Value<T | undefined> | Value<T>,
    ): T | null | undefined {
        return valueOf(fallback);
    }

    /**
     * Ignores a given `procedure` callback and returns itself.
     *
     * @since v0.9.0
     */
    public through(procedure: (value: T) => void): Nothing<T>;
    public through(): this {
        return this;
    }
}

/**
 * Creates an instance of {@linkcode Just} with the present `value`.
 *
 * @since v0.1.0
 */
export function maybe<T>(value: Present<T>): Just<T>;

/**
 * Returns a memoized instance of {@linkcode Nothing}
 * with either `null` or `undefined` value.
 *
 * @since v0.1.0
 */
export function maybe<T>(value: null | undefined): Nothing<T>;

/**
 * Creates an instance of {@linkcode Just} when the `value` is present
 * or returns a memoized instance of {@linkcode Nothing}
 * with either `null` or `undefined` value.
 *
 * @since v0.1.0
 */
export function maybe<T>(value: T | null | undefined): Maybe<T>;

export function maybe<T>(value: T | null | undefined): Maybe<T> {
    if (isPresent(value)) {
        return just(value);
    }
    if (isNull(value)) {
        return nil() as Maybe<T>;
    }
    return nothing() as Maybe<T>;
}

/**
 * Creates a function that applies a given `map` to a `value`
 * and returns the present result wrapped into a {@linkcode Just}.
 *
 * @since v0.9.0
 */
export function maybeFrom<T, U>(
    map: (value: T | null | undefined) => Present<U>,
): Unary<T | null | undefined, Just<Present<U>>>;

/**
 * Creates a function that applies a given `map` to a present `value`
 * and returns the defined and non-null result wrapped into a {@linkcode Just}.
 *
 * @since v0.9.0
 */
export function maybeFrom<T, U>(
    map: (value: Present<T>) => Present<U>,
): Unary<Present<T>, Just<Present<U>>>;

/**
 * Creates a function that applies a given `map` to a `value`
 * and returns the null or undefined result wrapped into a {@linkcode Nothing}.
 *
 * @since v0.9.0
 */
export function maybeFrom<T, U>(
    map: (value: T | null | undefined) => null | undefined,
): Unary<T | null | undefined, Nothing<U>>;

/**
 * Creates a function that applies a given `map` to a `value`
 * and returns the result wrapped into a {@linkcode Maybe}.
 *
 * @since v0.9.0
 */
export function maybeFrom<T, U>(
    map: (value: T | null | undefined) => U | null | undefined,
): Unary<T | null | undefined, Maybe<U>>;

/**
 * Creates a function that applies a given `map` to a present `value`
 * and returns the null or undefined result wrapped into a {@linkcode Nothing}.
 *
 * @since v0.12.0
 */
export function maybeFrom<T, U>(
    map: (value: Present<T>) => null | undefined,
): Unary<Present<T>, Nothing<U>>;

/**
 * Creates a function that applies a given `map` to a present `value`
 * and returns the result wrapped into a {@linkcode Maybe}.
 *
 * @since v0.12.0
 */
export function maybeFrom<T, U>(
    map: (value: Present<T>) => U | null | undefined,
): Unary<Present<T>, Maybe<U>>;

export function maybeFrom<T, U>(
    map: (value: T | null | undefined) => U | null | undefined,
): Unary<T | null | undefined, Maybe<U>> {
    return (value: T | null | undefined): Maybe<U> | Just<U> | Nothing<U> => maybe(map(value));
}

/**
 * Creates an instance of {@linkcode Just} with a given defined non-null `value`.
 *
 * A unit (return) function for the {@linkcode Maybe} monad.
 *
 * @throws {TypeError} If the given `value` is null or undefined in runtime.
 *
 * @since v0.1.0
 */
export function just<T>(value: Present<T>): Just<T> {
    return new Just<T>(value);
}

/**
 * Creates a function that applies a given `map` to a `value`
 * and returns the result wrapped into a {@linkcode Just}.
 *
 * The created function throws a `TypeError` if the result is null or undefined in runtime.
 *
 * @since v0.9.0
 */
export function justFrom<T, U>(
    map: (value: T | null | undefined) => Present<U>,
): Unary<T | null | undefined, Just<U>>;

/**
 * Creates a function that applies a given `map` to a present `value`
 * and returns the result wrapped into a {@linkcode Just}.
 *
 * The created function throws a `TypeError` if the result is null or undefined in runtime.
 *
 * @since v0.12.0
 */
export function justFrom<T, U>(
    map: (value: Present<T>) => Present<U>,
): Unary<Present<T>, Just<U>>;

export function justFrom<T, U>(
    map: (value: T | null | undefined) => Present<U>,
): Unary<T | null | undefined, Just<U>> {
    return (value: T | null | undefined): Just<U> => just(map(value));
}

interface Memo {
    nothing: Nothing<unknown>;
    nil: Nothing<unknown>;
}

const memo: Memo = {
    nothing: new Nothing(undefined),
    nil: new Nothing(null),
};

/**
 * Returns a memoized instance of {@linkcode Nothing} with an `undefined` value.
 *
 * @since v0.1.0
 */
export function nothing<T>(): Nothing<Present<T>> {
    return memo.nothing as Nothing<Present<T>>;
}

/**
 * Returns a memoized instance of {@linkcode Nothing} with a `null` value.
 *
 * @since v0.10.0
 */
export function nil<T>(): Nothing<Present<T>> {
    return memo.nil as Nothing<Present<T>>;
}

/**
 * Narrows each type of a union `V` to a {@linkcode Maybe}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Maybe},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsMaybe<V> = (V extends unknown
    ? unknown extends V ? Maybe<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Just<any> | Nothing<any> | Maybe<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Maybe<unknown> : never
    : never) extends infer U
    ? U extends Pick<Maybe<unknown>, 'value' | 'onto' | 'to' | 'into' | 'or'>
        ? U
        : U & Pick<Maybe<unknown>, 'value' | 'onto' | 'to' | 'into' | 'or'>
    : never;

/**
 * Returns true if a given value is a {@linkcode Maybe}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.9.0
 */
export function isMaybe<V>(
    value: V | NoInfer<AsMaybe<V>>,
): value is AsMaybe<V> {
    return value instanceof Maybe;
}

/**
 * Excludes a {@linkcode Maybe} from each type of a union `V`.
 */
type AsNotMaybe<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Just<any> | Nothing<any> | Maybe<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Just' | 'Nothing'> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Maybe}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isMaybe} guard for such a value.
 *
 * @since v0.9.0
 */
export function isNotMaybe<V>(value: V): value is AsNotMaybe<V> {
    return !(value instanceof Maybe);
}

/**
 * Narrows each type of a union `V` to a {@linkcode Just}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Just},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsJust<V> = (V extends unknown
    ? unknown extends V ? Just<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Nothing<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Just<any>; } ? V
        // `Just` is first, because TSC takes the overloads of its methods before the ones of `Maybe`.
        : V extends Maybe<infer T> ? Just<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Just<unknown> : never
    : never) extends infer U
    ? U extends Pick<Just<unknown>, 'value' | 'onto' | 'to' | 'into' | 'or'>
        ? U
        : U & Pick<Just<unknown>, 'value' | 'onto' | 'to' | 'into' | 'or'>
    : never;

/**
 * Returns true if a given value is a {@linkcode Just}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.9.0
 */
export function isJust<V>(
    value: V | NoInfer<AsJust<V>>,
): value is AsJust<V> {
    return value instanceof Just;
}

/**
 * Excludes a {@linkcode Just} from each type of a union `V`.
 */
type AsNotJust<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Nothing<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Just<any> ? never
        // `Nothing` is first, because TSC takes the overloads of its methods before the ones of `Maybe`.
        : V extends Maybe<infer T> ? Nothing<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Just'> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Just}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isJust} guard for such a value.
 *
 * @since v0.9.0
 */
export function isNotJust<V>(value: V | NoInfer<AsNotJust<V>>): value is AsNotJust<V> {
    return !(value instanceof Just);
}

/**
 * Narrows each type of a union `V` to a {@linkcode Nothing}.
 *
 * Keeps the content type only for the types that declare it.
 * An object type or a type parameter can also hold a {@linkcode Nothing},
 * and then the content type is `unknown`.
 *
 * The last condition does not change the type of a known input.
 * It gives access to the members of the container when `V` is a type parameter.
 */
type AsNothing<V> = (V extends unknown
    ? unknown extends V ? Nothing<unknown>
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Nothing<any>; } ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Just<any> ? never
        // `Nothing` is first, because TSC takes the overloads of its methods before the ones of `Maybe`.
        : V extends Maybe<infer T> ? Nothing<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & Nothing<unknown> : never
    : never) extends infer U
    ? U extends Pick<Nothing<unknown>, 'value' | 'onto' | 'to' | 'into' | 'or'>
        ? U
        : U & Pick<Nothing<unknown>, 'value' | 'onto' | 'to' | 'into' | 'or'>
    : never;

/**
 * Returns true if a given value is a {@linkcode Nothing}.
 *
 * The content type is inferred from the type of a given value and is not checked:
 * for an `unknown` value, the content type is `unknown`.
 *
 * @since v0.9.0
 */
export function isNothing<V>(
    value: V | NoInfer<AsNothing<V>>,
): value is AsNothing<V> {
    return value instanceof Nothing;
}

/**
 * Excludes a {@linkcode Nothing} from each type of a union `V`.
 */
type AsNotNothing<V> = V extends unknown
    ? unknown extends V ? V
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : V extends Nothing<any> ? never
        // eslint-disable-next-line @typescript-eslint/no-explicit-any -- matches any content type
        : { type: V; } extends { type: Just<any>; } ? V
        // `Just` is first, because TSC takes the overloads of its methods before the ones of `Maybe`.
        : V extends Maybe<infer T> ? Just<T> & V
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- matches any object type
        : V extends object ? V & WithoutMarker<'Nothing'> : V
    : never;

/**
 * Returns true if a given value is not a {@linkcode Nothing}.
 *
 * For an `unknown` or `any` value, TSC narrows the type to `never` when the guard returns `false`.
 * Use the {@linkcode isNothing} guard for such a value.
 *
 * @since v0.9.0
 */
export function isNotNothing<V>(value: V | NoInfer<AsNotNothing<V>>): value is AsNotNothing<V> {
    return !(value instanceof Nothing);
}
