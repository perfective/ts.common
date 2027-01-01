import { isAbsent, isPresent } from '../../value/value';

import { isObject, isObjectPrototype } from './predicate';
import { ownEnumerableKeys } from './record';

/**
 * Creates a shallow copy of a given `value`.
 *
 * Copies an array, a `Date`, a `Map`, a `Set`, a record, a null-prototype object, and an instance of a class.
 * The copy has the same prototype as the `value`, but the constructor of its class is not called.
 * Copies the time of a `Date` and the stored elements of an array, a `Map`, or a `Set`,
 * also when a subclass overrides the iterator or has a custom `Symbol.toStringTag`.
 *
 * Copies the own enumerable string and symbol keys, like the spread operator:
 * an accessor property becomes a data property, and the copy of a frozen object is not frozen.
 * The holes and the non-enumerable elements of an array become `undefined` elements.
 * Does not copy non-enumerable properties, private (`#`) fields, and other internal data of an instance of a class,
 * so the methods that use them throw on the copy.
 *
 * Returns any other value as it is, not a copy:
 * a primitive, a function, a `Proxy` of a `Date`, a `Map`, or a `Set`, and any other built-in object
 * (for example, an `Error`, a `RegExp`, a typed array, `Math`, a module namespace, or the `arguments` of a function).
 * An instance of a class with a custom `Symbol.toStringTag`
 * (unless the class extends `Array`, `Date`, `Map`, or `Set`),
 * and an object with a prototype that is not the prototype of a class (for example, from `Object.create()`),
 * are also returned as they are.
 * Some built-in prototypes (for example, `Date.prototype`) are copied as records.
 *
 * @since v0.3.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copy<T>(value: T): T {
    if (!isObject(value)) {
        return value;
    }
    const kind: CopyKind = copyKind(value);
    if (kind === 'array') {
        return copyOfArray(value);
    }
    if (kind === 'date') {
        return withPropertiesOf(value, new Date(Date.prototype.getTime.call(value)));
    }
    if (kind === 'map') {
        return withPropertiesOf(value, new Map(Map.prototype.entries.call(value)));
    }
    if (kind === 'set') {
        return withPropertiesOf(value, new Set(Set.prototype.values.call(value)));
    }
    return kind === 'object' ? copyOfObject(value) : value;
}

/**
 * The kind of an object that defines how to copy it.
 * An object of the `other` kind cannot be copied.
 *
 * @protected
 *
 * @since v0.12.0
 */
export type CopyKind = 'array' | 'date' | 'map' | 'object' | 'other' | 'set';

/**
 * Returns the {@link CopyKind} of a given `value`.
 *
 * Checks the internal data of the built-in objects, as `instanceof` is false for an object from another realm
 * and true for a `Proxy`, and any object can have a custom `Symbol.toStringTag`.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types, complexity -- exhaustive check of any object
export function copyKind(value: object): CopyKind {
    if (Array.isArray(value)) {
        return 'array';
    }
    if (isOrdinaryObject(value)) {
        return 'object';
    }
    // Checks `instanceof` only to try the most probable kind first, as a failed try is slow.
    if (value instanceof Map && isMapData(value)) {
        return 'map';
    }
    if (value instanceof Set && isSetData(value)) {
        return 'set';
    }
    if (isDateData(value)) {
        return 'date';
    }
    if (isMapData(value)) {
        return 'map';
    }
    return isSetData(value) ? 'set' : 'other';
}

/**
 * Returns true when a given `value` has the internal data of a `Date` (of any realm).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isDateData(value: unknown): boolean {
    return isCompleted(() => Date.prototype.getTime.call(value));
}

/**
 * Returns true when a given `value` has the internal data of a `Map` (of any realm).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isMapData(value: unknown): boolean {
    return isCompleted(() => Map.prototype.has.call(value, undefined));
}

/**
 * Returns true when a given `value` has the internal data of a `Set` (of any realm).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isSetData(value: unknown): boolean {
    return isCompleted(() => Set.prototype.has.call(value, undefined));
}

/**
 * Returns true when a given `callback` does not throw.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isCompleted(callback: () => unknown): boolean {
    try {
        callback();
        return true;
    }
    catch {
        return false;
    }
}

/**
 * Returns true when a given `value` has all its data in its properties:
 * a null-prototype object, a record, or an instance of a class that does not extend a built-in class.
 *
 * Returns false for a `value` with a `Symbol.toStringTag`,
 * unless it is an own enumerable property of a record or of a null-prototype object
 * (the built-in objects, for example, a module namespace, have a non-enumerable one).
 * Does not read the `Symbol.toStringTag`, as it can be a getter.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types, complexity -- exhaustive check of any object
export function isOrdinaryObject(value: object): boolean {
    const prototype: unknown = Object.getPrototypeOf(value);
    const isRecordPrototype: boolean = prototype === null || isObjectPrototype(prototype);
    if (Reflect.has(value, Symbol.toStringTag)) {
        return isRecordPrototype && Object.prototype.propertyIsEnumerable.call(value, Symbol.toStringTag);
    }
    return prototype === null
        || (Object.prototype.toString.call(value) === '[object Object]'
            && (isRecordPrototype || isClassPrototype(prototype)));
}

/**
 * Returns true when a given `prototype` and all its prototypes (except the `Object.prototype`)
 * are prototypes of classes that are not built-in.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function isClassPrototype(prototype: unknown): boolean {
    const constructor: unknown = Object.getOwnPropertyDescriptor(prototype, 'constructor')?.value;
    if (typeof constructor !== 'function' || isNativeFunction(constructor)) {
        return false;
    }
    const parent: unknown = Object.getPrototypeOf(prototype);
    return parent === null || isObjectPrototype(parent) || isClassPrototype(parent);
}

/**
 * Returns true when a given `value` is a function without a source code in JavaScript.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isNativeFunction(value: unknown): boolean {
    return (/^function [\w$]*\(\)\s*\{\s*\[native code\]\s*\}$/u).test(Function.prototype.toString.call(value));
}

/**
 * Creates a shallow copy of a given array.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function copyOfArray<T>(array: NonNullable<T>): T {
    const source: readonly unknown[] = array as unknown as readonly unknown[];
    if (!isDenseArray(source)) {
        return withPropertiesOf(array, ownElements(source));
    }
    // An array without additional properties and with this prototype cannot override the iterator.
    return Object.getPrototypeOf(source) === Array.prototype
        ? Array.from(source) as T
        : withPrototypeOf(array, Array.from(Array.prototype.values.call(source)));
}

/**
 * Returns true when a given `array` has no holes, no non-enumerable elements, and no additional properties.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function isDenseArray(array: readonly unknown[]): boolean {
    // The keys have the indexes first, in the ascending order.
    const keys: string[] = Object.keys(array);
    return keys.length === array.length
        && (keys.length === 0 || keys[keys.length - 1] === String(array.length - 1))
        && Object.getOwnPropertySymbols(array).length === 0;
}

/**
 * Returns the own enumerable elements of a given `array` by their indexes.
 * The other elements are `undefined`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function ownElements(array: readonly unknown[]): unknown[] {
    return Array.from({ length: array.length }, (_: unknown, index: number): unknown => {
        const isOwn: boolean = Object.prototype.propertyIsEnumerable.call(array, index);
        return isOwn ? Reflect.get(array, index) : undefined;
    });
}

/**
 * Creates a shallow copy of a given object that has all its data in its properties.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copyOfObject<T>(value: NonNullable<T>): T {
    const prototype: unknown = Object.getPrototypeOf(value);
    if (prototype === null) {
        return Object.assign(Object.create(null) as NonNullable<T>, value);
    }
    // An assignment is faster than a definition, but it changes the prototype for an own `__proto__` property.
    if (prototype === Object.prototype && !Object.prototype.hasOwnProperty.call(value, '__proto__')) {
        return { ...value };
    }
    return withPropertiesOf(value, {});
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
    Reflect.ownKeys(source)
        .filter((key: string | symbol) => !Object.prototype.hasOwnProperty.call(target, key))
        .forEach((key: string | symbol) => {
            // Checks the key just before it is read, as a getter of an earlier key can hide, show, or delete it.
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
    return withPrototypeOf(source, target);
}

/**
 * Gives a `target` the prototype of a given `source`.
 * Returns the same `target`, not a copy.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function withPrototypeOf<T>(source: NonNullable<T>, target: object): T {
    return Object.setPrototypeOf(target, Object.getPrototypeOf(source) as Record<PropertyKey, unknown> | null) as T;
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
    const clones: Map<unknown, unknown> = new Map();
    const output: T = cloneOnce(value, clones);
    // Visits also the clones that are added during the iteration, so a deep value does not overflow the stack.
    clones.forEach((copy: unknown, original: unknown) => {
        if (copy === original) {
            return;
        }

        cloneContent(copy as Record<PropertyKey, unknown>, clones);
    });
    return output;
}

/**
 * Returns the clone of a given `value` from given `clones`.
 * If there is none, adds a shallow copy of the `value` to the `clones`.
 * Then `clone()` replaces the content of the copy.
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
        clones.set(value, copy<T>(value));
    }
    return clones.get(value) as T;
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
    const kind: CopyKind = copyKind(copy);
    if (kind === 'map') {
        cloneEntries(copy as unknown as Map<unknown, unknown>, clones);
    }
    if (kind !== 'set') {
        return;
    }

    cloneElements(copy as unknown as Set<unknown>, clones);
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
