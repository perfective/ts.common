import { Compare } from '../../array/array/lift';
import { Predicate } from '../../boolean/predicate/predicate';
import { isFunction } from '../../function/function/function';
import { Unary } from '../../function/function/unary';
import {
    Absent,
    Defined,
    isAbsent,
    isDefined,
    isNotNull,
    isNull,
    isPresent,
    isUndefined,
    NotNull,
    Present,
} from '../../value/value';

/**
 * An object of type `T` with a defined value of property `K`.
 *
 * @since v0.1.0
 */
export type ObjectWithDefined<T, K extends keyof T> = T & {
    [P in K]-?: Defined<T[P]>;
};

/**
 * An object of type `T` with an `undefined` value of property `K`.
 *
 * @since v0.1.0
 */
export type ObjectWithUndefined<T, K extends keyof T> = T & Partial<Record<K, undefined>>;

/**
 * An object of type `T` with a non-null value of property `K`.
 *
 * @since v0.1.0
 */
export type ObjectWithNotNull<T, K extends keyof T> = T & {
    [P in K]: NotNull<T[P]>;
};

/**
 * An object of type `T` with a `null` value of property `K`.
 *
 * @since v0.1.0
 */
export type ObjectWithNull<T, K extends keyof T> = T & Record<K, null>;

/**
 * An object of type `T` with a present value of property `K`.
 *
 * @since v0.1.0
 */
export type ObjectWithPresent<T, K extends keyof T> = T & {
    [P in K]-?: Present<T[P]>;
};

/**
 * An object of type `T` with an absent value of property `K`.
 *
 * @since v0.1.0
 */
export type ObjectWithAbsent<T, K extends keyof T> = T & {
    [P in K]: Absent<T[P]>;
};

/**
 * A condition that a property type guard checks for each of its properties.
 *
 * @since v0.12.0
 */
export type PropertyCondition = 'defined' | 'undefined' | 'notNull' | 'null' | 'present' | 'absent';

/**
 * Types of an object `T` with property `K` that satisfies each {@linkcode PropertyCondition}.
 */
interface ObjectWithCondition<T, K extends keyof T> {
    readonly defined: ObjectWithDefined<T, K>;
    readonly undefined: ObjectWithUndefined<T, K>;
    readonly notNull: ObjectWithNotNull<T, K>;
    readonly null: ObjectWithNull<T, K>;
    readonly present: ObjectWithPresent<T, K>;
    readonly absent: ObjectWithAbsent<T, K>;
}

/**
 * An object of type `T` with property `K` that satisfies a given `Condition`.
 * When `K` is a union, the result is a union, because a guard checks only one key of `K`.
 */
type ObjectWithPropertyThat<T, K extends keyof T, Condition extends PropertyCondition> = K extends unknown
    ? ObjectWithCondition<T, K>[Condition]
    : never;

/**
 * An object of type `T` with each property of a `Keys` tuple that satisfies a given `Condition`.
 * A key with a union type narrows only to one of the keys of the union, not to all of them.
 *
 * @since v0.12.0
 */
export type ObjectWithPropertiesThat<
    T,
    Keys extends readonly (keyof T)[],
    Condition extends PropertyCondition,
> = Keys extends readonly [infer Head extends keyof T, ...infer Tail extends readonly (keyof T)[]]
    ? ObjectWithPropertyThat<T, Head, Condition> & ObjectWithPropertiesThat<T, Tail, Condition>
    : unknown;

/**
 * Creates a function that for a given value returns the value of a given `property`.
 *
 * @since v0.2.0
 */
export function property<T, K extends keyof T>(property: K): Unary<T, T[K]>;

/**
 * Creates a predicate that for a given value returns `true`
 * if a given `property` satisfies a given `condition`.
 *
 * @since v0.2.0
 */
export function property<T, K extends keyof T>(property: K, condition: Predicate<T[K]>): Predicate<T>;

export function property<T, K extends keyof T>(
    property: K,
    condition?: Predicate<T[K]>,
): Unary<T, T[K]> | Predicate<T> {
    if (isFunction(condition)) {
        // eslint-disable-next-line security/detect-object-injection -- property checked statically
        return (value: T): boolean => condition(value[property]);
    }
    // eslint-disable-next-line security/detect-object-injection -- property checked statically
    return (value: T): T[K] => value[property];
}

/**
 * Returns a function to compare two objects by their `property` with a given `order` callback.
 *
 * @since v0.2.0
 */
export function by<T, K extends keyof T>(property: K, order: Compare<T[K]>): Compare<T> {
    // eslint-disable-next-line security/detect-object-injection -- property checked statically
    return (a: T, b: T): number => order(a[property], b[property]);
}

/**
 * Returns a type guard that returns `true` if its argument has a defined value of each given property.
 * A property with a union type narrows only to one of the keys of the union.
 *
 * @since v0.2.3
 */
export function hasDefinedProperty<T, const Keys extends readonly [keyof T, ...(keyof T)[]]>(
    ...properties: Keys
): (value: T) => value is T & ObjectWithPropertiesThat<T, Keys, 'defined'> {
    return (value: T): value is T & ObjectWithPropertiesThat<T, Keys, 'defined'> => hasPropertiesThat(
        isDefined,
        value,
        properties,
    );
}

/**
 * Returns a type guard that returns `true` if its argument has an `undefined` value of each given property.
 * A property with a union type narrows only to one of the keys of the union.
 *
 * @since v0.2.3
 */
export function hasUndefinedProperty<T, const Keys extends readonly [keyof T, ...(keyof T)[]]>(
    ...properties: Keys
): (value: T) => value is T & ObjectWithPropertiesThat<T, Keys, 'undefined'> {
    return (value: T): value is T & ObjectWithPropertiesThat<T, Keys, 'undefined'> => hasPropertiesThat(
        isUndefined,
        value,
        properties,
    );
}

/**
 * Returns a type guard that returns `true` if its argument has a non-null value of each given property.
 * A property with a union type narrows only to one of the keys of the union.
 *
 * @since v0.2.3
 */
export function hasNotNullProperty<T, const Keys extends readonly [keyof T, ...(keyof T)[]]>(
    ...properties: Keys
): (value: T) => value is T & ObjectWithPropertiesThat<T, Keys, 'notNull'> {
    return (value: T): value is T & ObjectWithPropertiesThat<T, Keys, 'notNull'> => hasPropertiesThat(
        isNotNull,
        value,
        properties,
    );
}

/**
 * Returns a type guard that returns `true` if its argument has a `null` value of each given property.
 * A property with a union type narrows only to one of the keys of the union.
 *
 * @since v0.2.3
 */
export function hasNullProperty<T, const Keys extends readonly [keyof T, ...(keyof T)[]]>(
    ...properties: Keys
): (value: T) => value is T & ObjectWithPropertiesThat<T, Keys, 'null'> {
    return (value: T): value is T & ObjectWithPropertiesThat<T, Keys, 'null'> => hasPropertiesThat(
        isNull,
        value,
        properties,
    );
}

/**
 * Returns a type guard that returns `true` if its argument has a present value of each given property.
 * A property with a union type narrows only to one of the keys of the union.
 *
 * @since v0.2.3
 */
export function hasPresentProperty<T, const Keys extends readonly [keyof T, ...(keyof T)[]]>(
    ...properties: Keys
): (value: T) => value is T & ObjectWithPropertiesThat<T, Keys, 'present'> {
    return (value: T): value is T & ObjectWithPropertiesThat<T, Keys, 'present'> => hasPropertiesThat(
        isPresent,
        value,
        properties,
    );
}

/**
 * Returns a type guard that returns `true` if its argument has an absent value of each given property.
 * A property with a union type narrows only to one of the keys of the union.
 *
 * @since v0.2.3
 */
export function hasAbsentProperty<T, const Keys extends readonly [keyof T, ...(keyof T)[]]>(
    ...properties: Keys
): (value: T) => value is T & ObjectWithPropertiesThat<T, Keys, 'absent'> {
    return (value: T): value is T & ObjectWithPropertiesThat<T, Keys, 'absent'> => hasPropertiesThat(
        isAbsent,
        value,
        properties,
    );
}

/**
 * Returns `true` if a given `value` has all its `properties` satisfy a given `condition`.
 *
 * @protected
 */
export function hasPropertiesThat<T, K extends keyof T>(
    condition: Predicate<T[K]>,
    value: T,
    properties: readonly K[],
): boolean {
    return properties
        // eslint-disable-next-line security/detect-object-injection -- property checked statically
        .map(property => value[property])
        .map(condition)
        .filter(Boolean)
        .length === properties.length;
}
