import { isAbsent, isPresent } from '../../value/value';

import { isObject } from './predicate';
import { copyOf, ownEnumerableKeys } from './record';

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
 * Creates a clone (deep copy) of a given `value`.
 *
 * Copies the `value` as {@link copy} does, and recursively clones the values of its properties,
 * the elements of an array or a `Set`, and the keys and the values of a `Map`.
 * Thus, an object key of the original `Map` does not find an entry in the clone,
 * unless `copy()` returns the key as it is.
 *
 * Clones each object only once,
 * so circular references and several references to one object stay the same in the clone.
 *
 * The values that `copy()` returns as they are (for example, a function, an `Error`, or a typed array)
 * are shared between the `value` and the clone.
 *
 * @see copy()
 *
 * @since v0.3.0
 */
export function clone<T>(value: T): T {
    return cloneOnce(value, new Map());
}

/**
 * Returns the clone of a given `value` from given `clones`.
 * If there is none, creates the clone and adds it to the `clones`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function cloneOnce<T>(value: T, clones: Map<unknown, unknown>): T {
    if (!isObject(value)) {
        return value;
    }
    if (!clones.has(value)) {
        addClone(value, clones);
    }
    return clones.get(value) as T;
}

/**
 * Creates the clone of a given `value` and adds it to given `clones`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function addClone<T>(value: NonNullable<T>, clones: Map<unknown, unknown>): void {
    const output: NonNullable<T> = copy(value);
    // Adds the output before its content is cloned, as the content can have a reference to the value.
    clones.set(value, output);
    if (output === value) {
        return;
    }

    cloneContent(output, clones);
}

/**
 * Replaces the content of a given shallow `copy` with its clones:
 * the own enumerable properties (and the elements of an array),
 * the entries of a `Map`, and the elements of a `Set`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function cloneContent<T>(copy: NonNullable<T>, clones: Map<unknown, unknown>): void {
    ownEnumerableKeys(copy).forEach((key: string | symbol) => {
        Reflect.set(copy, key, cloneOnce(Reflect.get(copy, key), clones));
    });
    if (copy instanceof Map) {
        cloneEntries(copy, clones);
    }
    if (!(copy instanceof Set)) {
        return;
    }

    cloneElements(copy, clones);
}

/**
 * Replaces the keys and the values of a given `map` with their clones.
 *
 * Calls the methods of `Map.prototype`, as a subclass can override them.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function cloneEntries(map: Map<unknown, unknown>, clones: Map<unknown, unknown>): void {
    const entries: [unknown, unknown][] = Array.from(Map.prototype.entries.call(map));
    Map.prototype.clear.call(map);
    entries.forEach(([key, value]: [unknown, unknown]) => {
        Map.prototype.set.call(map, cloneOnce(key, clones), cloneOnce(value, clones));
    });
}

/**
 * Replaces the elements of a given `set` with their clones.
 *
 * Calls the methods of `Set.prototype`, as a subclass can override them.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function cloneElements(set: Set<unknown>, clones: Map<unknown, unknown>): void {
    const elements: unknown[] = Array.from(Set.prototype.values.call(set));
    Set.prototype.clear.call(set);
    elements.forEach((element: unknown) => {
        Set.prototype.add.call(set, cloneOnce(element, clones));
    });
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
