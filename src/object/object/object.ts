import { isAbsent, isPresent } from '../../value/value';

import { isObject, isRecord } from './predicate';
import { Entry, ownEnumerableKeys, toRecordFromEntries } from './record';

/**
 * Creates a shallow copy of a given `value`.
 *
 * Copies an array, a `Date`, a `Map`, a `Set`, a record, a null-prototype object, and an instance of a class.
 * The copy has the same prototype as the `value`, but the constructor of its class is not called.
 * Copies the stored elements of an array, a `Map`, or a `Set`, also when a subclass overrides the iterator.
 *
 * Copies the own enumerable string and symbol keys, like the spread operator:
 * an accessor property becomes a data property, and the copy of a frozen object is not frozen.
 * Does not copy non-enumerable properties and private (`#`) fields,
 * so the methods that use private fields throw on the copy.
 * The holes of a sparse array become `undefined` elements.
 *
 * Returns any other value as it is, not a copy:
 * a primitive, a function, a `Proxy` of a `Date`, a `Map`, or a `Set`, and any other built-in object
 * (for example, an `Error`, a `RegExp`, a typed array, `Math`, or the `arguments` of a function).
 * A record or an instance of a class with a custom `Symbol.toStringTag` is also returned as it is,
 * unless it is an instance of an `Array`, a `Date`, a `Map`, or a `Set` subclass.
 * A built-in prototype without a `Symbol.toStringTag` (for example, `Date.prototype`) is copied as a record.
 *
 * @since v0.3.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copy<T>(value: T): T {
    if (!isObject(value)) {
        return value;
    }
    if (Array.isArray(value)) {
        return withPropertiesOf(value, storedElements(value));
    }
    if (value instanceof Date || hasTag(value, 'Date')) {
        return copyWithData(value, () => new Date(Date.prototype.getTime.call(value)));
    }
    if (value instanceof Map || hasTag(value, 'Map')) {
        return copyWithData(value, () => new Map(Map.prototype.entries.call(value)));
    }
    if (value instanceof Set || hasTag(value, 'Set')) {
        return copyWithData(value, () => new Set(Set.prototype.values.call(value)));
    }
    if (isOrdinaryObject(value) || Object.getPrototypeOf(value) === null) {
        return withPropertiesOf(value, {});
    }
    return value;
}

/**
 * Returns an array of the elements of a given `array` by their indexes.
 * Does not use the iterator of the `array`, as a subclass can override it.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function storedElements(array: readonly unknown[]): unknown[] {
    return Array.from({ length: array.length }, (_: unknown, index: number): unknown => Reflect.get(array, index));
}

/**
 * Creates a copy of a given built-in `value` from an object with its internal `data`.
 *
 * Returns the `value` as it is when `data` throws,
 * as a `Proxy` or an object that only imitates the built-in class does not have the internal data.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function copyWithData<T>(value: NonNullable<T>, data: () => object): T {
    const target = dataOrNull(data);
    return target === null ? value : withPropertiesOf(value, target);
}

/**
 * Returns the result of a given `data` function, or null when the function throws.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function dataOrNull<T>(data: () => T): T | null {
    try {
        return data();
    }
    catch {
        return null;
    }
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
    Object.setPrototypeOf(target, Object.getPrototypeOf(source) as Record<PropertyKey, unknown> | null);
    ownEnumerableKeys(source)
        .filter((key: string | symbol) => !Object.prototype.hasOwnProperty.call(target, key))
        .forEach((key: string | symbol) => {
            // Checks the key again, as a getter of an earlier key can delete it.
            if (!Object.prototype.propertyIsEnumerable.call(source, key)) {
                return;
            }

            // Defines an own property, as an assignment calls an inherited setter (for example, of `__proto__`).
            Object.defineProperty(target, key, {
                value: Reflect.get(source, key),
                writable: true,
                enumerable: true,
                configurable: true,
            });
        });
    return target as T;
}

/**
 * Returns true when the value is a record, an instance of a class, or a built-in prototype,
 * and does not have a `Symbol.toStringTag`.
 *
 * Returns false for an `Error` and a `RegExp`, also for their `Proxy`, which has the default `Object` tag.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function isOrdinaryObject(value: object): boolean {
    return hasTag(value, 'Object')
        && !Reflect.has(value, Symbol.toStringTag)
        && [Error, RegExp].every(type => !(value instanceof type));
}

/**
 * Returns true when `Object.prototype.toString()` gives a given `tag` for a given `value`.
 *
 * The `Object` tag is the default tag:
 * a record, an instance of a class, and a built-in prototype (for example, `Date.prototype`) have it,
 * unless they have a `Symbol.toStringTag`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function hasTag(value: unknown, tag: string): boolean {
    return Object.prototype.toString.call(value) === `[object ${tag}]`;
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
