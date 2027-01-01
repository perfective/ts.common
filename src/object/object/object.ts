import { isAbsent, isPresent } from '../../value/value';

import { isRecord } from './predicate';
import { copyOf, Entry, ownEnumerableKeys, toRecordFromEntries } from './record';

/**
 * Creates a shallow copy of a given `value`.
 *
 * Copies an array, a `Date`, a `Map`, a `Set`, a record, a null-prototype object, and an instance of a class.
 * The copy has the same prototype as the `value`, but the constructor of its class is not called.
 *
 * Copies the own enumerable string and symbol keys, like the spread operator:
 * an accessor property becomes a data property, and the copy of a frozen object is not frozen.
 * Does not copy non-enumerable properties and private (`#`) fields,
 * so the methods that use private fields throw on the copy.
 * The holes of a sparse array become `undefined` elements.
 *
 * Returns any other value as it is, not a copy:
 * a primitive, a function, and any other built-in object
 * (for example, an `Error`, a `RegExp`, a typed array, `Math`, or the `arguments` of a function).
 * A record or an instance of a class with a custom `Symbol.toStringTag` is also returned as it is.
 * A built-in prototype without a `Symbol.toStringTag` (for example, `Date.prototype`) is copied as a record.
 *
 * @since v0.3.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copy<T>(value: T): T {
    if (Array.isArray(value)) {
        return withPropertiesOf(value, Array.from(value));
    }
    if (value instanceof Date) {
        return withPropertiesOf(value, new Date(value));
    }
    if (value instanceof Map) {
        return withPropertiesOf(value, new Map(value));
    }
    if (value instanceof Set) {
        return withPropertiesOf(value, new Set(value));
    }
    if (isUntaggedObject(value)) {
        return withPropertiesOf(value as NonNullable<T>, {});
    }
    return value;
}

/**
 * Gives a `target` the prototype and the own enumerable properties of a given `source`.
 * Keeps the own properties that the `target` already has (for example, the elements of a copied array).
 * Returns the same `target`, not a copy.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function withPropertiesOf<T>(source: NonNullable<T>, target: object): T {
    // Defines own properties, as an assignment calls the inherited setters and changes the prototype for `__proto__`.
    const keys: (string | symbol)[] = ownEnumerableKeys(source)
        .filter((key: string | symbol) => !Object.prototype.hasOwnProperty.call(target, key));
    const properties: Record<PropertyKey, unknown> = copyOf(source, keys);
    Object.setPrototypeOf(target, Object.getPrototypeOf(source) as Record<PropertyKey, unknown> | null);
    return Object.defineProperties(target, Object.getOwnPropertyDescriptors(properties)) as T;
}

/**
 * Returns true when the value is an object without a built-in or a custom `Symbol.toStringTag`:
 * a record, a null-prototype object, or an instance of a class.
 * Returns true for the built-in prototypes without a `Symbol.toStringTag` (for example, `Date.prototype`).
 * Returns false for an array, a function, and the other built-in objects (for example, a `RegExp` or `Math`).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isUntaggedObject(value: unknown): boolean {
    return Object.prototype.toString.call(value) === '[object Object]';
}

/**
 * Creates a clone (deep copy) of the given value.
 *
 * Do not use: this function may not work as intended and needs to be re-written thoroughly.
 * TODO(https://github.com/perfective/ts.common/issues/39): Reimplement the function.
 *
 * @since v0.3.0
 */
export function clone<T>(value: T): T {
    if (Array.isArray(value)) {
        return value.map(clone) as unknown as T;
    }
    if (isRecord(value)) {
        return Object.entries(value)
            .map(([key, value]: Entry): Entry => [key, clone(value)])
            .reduce(toRecordFromEntries, {}) as unknown as T;
    }
    return copy(value);
}

/* eslint-disable @typescript-eslint/no-explicit-any -- check if method is defined */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- check if method is defined */

/**
 * Returns true if a given `value` implements a given `method`.
 * Otherwise returns false.
 *
 * @since v0.9.0
 */
export function hasMethod(value: unknown, method: string): boolean {
    // eslint-disable-next-line security/detect-object-injection -- only reading the property
    return isPresent(value) && typeof (value as any)[method] === 'function';
}

/**
 * Returns true if a given `value` does not implement a given `method`.
 * Otherwise returns false.
 *
 * @since v0.9.0
 */
export function hasNoMethod(value: unknown, method: string): boolean {
    // eslint-disable-next-line security/detect-object-injection -- only reading the property
    return isAbsent(value) || typeof (value as any)[method] !== 'function';
}

/* eslint-enable @typescript-eslint/no-explicit-any */
/* eslint-enable @typescript-eslint/no-unsafe-member-access */
