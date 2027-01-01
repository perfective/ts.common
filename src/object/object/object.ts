import { isAbsent, isPresent } from '../../value/value';

import { isObject, isObjectPrototype, isRecord } from './predicate';
import { ownEnumerableKeys } from './record';

/**
 * Creates a shallow copy of the given value.
 *
 * Copies an array, a `Date`, a `Map`, a `Set`, and a record.
 * The copy of an instance of an `Array`, `Date`, `Map`, or `Set` subclass is an instance of the base class,
 * without the additional properties.
 * Returns any other value as it is, not a copy
 * (for example, an instance of any other class, a `Date`, a `Map`, or a `Set` from another realm,
 * or a null-prototype object that is not an array).
 *
 * @since v0.3.0
 * @deprecated Since v0.12.0. Use {@link shallowCopy} instead.
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copy<T>(value: T): T {
    if (Array.isArray(value)) {
        return Array.from(value) as unknown as T;
    }
    if (value instanceof Date) {
        return new Date(value) as unknown as T;
    }
    if (value instanceof Map) {
        return new Map(value) as unknown as T;
    }
    if (value instanceof Set) {
        return new Set(value) as unknown as T;
    }
    if (isRecord(value)) {
        return { ...value };
    }
    return value;
}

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
 * The holes and the non-enumerable elements of an array become `undefined` elements,
 * so the copy of a sparse array has an element for each index and can use much more memory than the array.
 * Does not copy non-enumerable properties, private (`#`) fields, and other internal data of an instance of a class,
 * so the methods that use them throw on the copy.
 *
 * Returns any other value as it is, not a copy:
 * a primitive, a function, a `Proxy` of a `Date`, a `Map`, or a `Set`, and any other built-in object
 * (for example, an `Error`, a `RegExp`, a typed array, `Math`, a module namespace, or the `arguments` of a function).
 * These objects are also returned as they are:
 * an instance of a class with a custom `Symbol.toStringTag`
 * (unless the class extends `Array`, `Date`, `Map`, or `Set`),
 * an object with a prototype that is not the prototype of a class (for example, from `Object.create()`),
 * a null-prototype object with a non-enumerable `Symbol.toStringTag` (as a module namespace has),
 * a record with a non-enumerable, read-only, and configurable `Symbol.toStringTag` (as `Math` has),
 * a sealed or frozen record with a non-enumerable and read-only `Symbol.toStringTag`
 * and a non-enumerable property with a string key (as a frozen `Math` has),
 * and a record with a `Symbol.toStringTag` and the non-enumerable `callee`, `length`, and `Symbol.iterator`
 * (as the `arguments` of a function have).
 * A `Proxy` of a record with a `Symbol.toStringTag` can also be returned as it is,
 * when it throws for `Object.isExtensible()` or for a check of its properties.
 * Some built-in prototypes (for example, `Date.prototype`) are copied as records.
 * Some other built-in objects (for example, a typed array) are copied as ordinary objects, without their data,
 * when their prototype is replaced with `null`, the `Object.prototype`, or the prototype of a class.
 *
 * @see {@link fastShallowCopy} for a faster copy of the values that do not have rare properties.
 *
 * @since v0.12.0
 */
export function shallowCopy<T>(value: T): T {
    return shallowCopyOf(value, {});
}

/**
 * The checks for the rare properties of a value that make each shallow copy slower.
 *
 * A check is off only when its option is `false`.
 *
 * @since v0.12.0
 */
export interface ShallowCopyOptions {
    /**
     * Copies the own properties of an array that are not its elements.
     *
     * When `false`, copies only the elements of an array with the `Array.prototype` (of any realm),
     * up to the `length` that the array has at the start of the copy.
     * Does not use a custom iterator of the array, but reads the inherited and the non-enumerable elements.
     * An array with any other prototype (for example, an instance of an `Array` subclass) keeps its properties.
     */
    readonly arrayProperties?: boolean;

    /**
     * Copies the entries of a `Map` and the elements of a `Set` when their prototype is replaced
     * with `null`, the `Object.prototype`, or the prototype of a class.
     *
     * When `false`, copies such a `Map` or a `Set` as an ordinary object, without the entries or the elements.
     * Always copies the entries or the elements of a `Map` or a `Set` that has the prototype of a class
     * and a `Symbol.toStringTag`, or an own `Symbol.toStringTag` as a built-in namespace has (see `shallowCopy()`).
     */
    readonly replacedPrototypes?: boolean;
}

/**
 * The type of a shallow copy of a value of type `T` with given `Options`.
 *
 * When the `arrayProperties` option can be `false`, an array type with additional properties
 * (for example, `RegExpExecArray` or a subclass of `Array`) becomes the type of an array of its elements.
 *
 * @since v0.12.0
 */
export type ShallowCopy<T, Options extends ShallowCopyOptions> = Options extends unknown
    ? false extends Options[keyof Options & 'arrayProperties'] ? ArrayCopy<T> : T
    : never;

/**
 * The type of an array without its additional properties, or `T` when it is not an array.
 *
 * @protected
 *
 * @since v0.12.0
 */
export type ArrayCopy<T> = T extends readonly (infer Element)[]
    ? T extends readonly [...infer Elements]
        ? Elements extends T ? T : Element[]
        : Element[]
    : T;

/**
 * Creates a shallow copy of a given `value` as {@link shallowCopy} does, but with given `options`.
 *
 * @since v0.12.0
 */
export function shallowCopyOf<T, Options extends ShallowCopyOptions>(
    value: T,
    options: Options,
): ShallowCopy<T, Options> {
    const output: T = isObject(value) ? copyOfKind(value, copyKind(value, options), options) : value;
    return output as ShallowCopy<T, Options>;
}

/**
 * Creates a function that creates a shallow copy of its argument with given `options`.
 *
 * @see {@link shallowCopyOf}
 *
 * @since v0.12.0
 */
export function shallowCopyWith<Options extends ShallowCopyOptions>(
    options: Options,
): <T>(value: T) => ShallowCopy<T, Options> {
    return <T>(value: T): ShallowCopy<T, Options> => shallowCopyOf(value, options);
}

/**
 * Creates a shallow copy of a given `value` as {@link shallowCopy} does, but without the checks for rare properties.
 *
 * Does not copy the additional properties of an array with the `Array.prototype`,
 * and the data of most `Map` and `Set` objects with a replaced prototype.
 * Does not replace the inherited and the non-enumerable elements of such an array with `undefined` elements.
 * The `ShallowCopyOptions` describe the exact rules.
 *
 * In a generic function, the result is not assignable to a type parameter `T`,
 * as `T` can be an array type with additional properties: use {@link shallowCopy} there.
 *
 * @see {@link ShallowCopyOptions}
 *
 * @since v0.12.0
 */
export function fastShallowCopy<T>(value: T): ShallowCopy<T, { arrayProperties: false; }> {
    return shallowCopyOf(value, { arrayProperties: false, replacedPrototypes: false });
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
 * Creates a shallow copy of a given `value` of a given `kind` with given `options`.
 * Returns a `value` of the `other` kind as it is.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copyOfKind<T>(value: NonNullable<T>, kind: CopyKind, options: ShallowCopyOptions): T {
    if (kind === 'array') {
        return copyOfArray(value, options);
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
export function copyKind(value: object, options: ShallowCopyOptions): CopyKind {
    if (Array.isArray(value)) {
        return 'array';
    }
    if (options.replacedPrototypes === false && isOrdinaryObject(value)) {
        return 'object';
    }
    // Checks `instanceof` only to try the most probable kind first, as a failed try is slow.
    if (value instanceof Date && isDateData(value)) {
        return 'date';
    }
    if (value instanceof Set && isSetData(value)) {
        return 'set';
    }
    if (isMapData(value)) {
        return 'map';
    }
    if (isSetData(value)) {
        return 'set';
    }
    if (isOrdinaryObject(value)) {
        return 'object';
    }
    return isDateData(value) ? 'date' : 'other';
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
 * Returns false for an instance of a class with a `Symbol.toStringTag`,
 * and for an object with the `Symbol.toStringTag` of a built-in namespace (see {@link hasNamespaceTag}).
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
    if (!isRecordPrototype && !isClassPrototype(prototype)) {
        return false;
    }
    return hasTag(value)
        ? (isRecordPrototype && !hasNamespaceTag(value) && !isTaggedBuiltIn(value))
        : hasObjectTag(value);
}

/**
 * Returns true when a given `value` has an own or inherited `Symbol.toStringTag`.
 *
 * When a `Proxy` throws for the check, looks for the tag in the prototype and the own keys.
 * Does not read the tag, as it can be a getter.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function hasTag(value: object): boolean {
    try {
        return Reflect.has(value, Symbol.toStringTag);
    }
    catch {
        return hasInheritedTag(value) || Reflect.ownKeys(value).includes(Symbol.toStringTag);
    }
}

/**
 * Returns true when the prototype of a given `value` has an own or inherited `Symbol.toStringTag`.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function hasInheritedTag(value: object): boolean {
    const prototype: unknown = Object.getPrototypeOf(value);
    return isObject(prototype) && hasTag(prototype);
}

/**
 * Returns true when `Object.prototype.toString()` does not show that a given `value` is a built-in object.
 *
 * Also returns true for a `Proxy` that throws for an absent property,
 * as `toString()` does not show the type of a `Proxy` target.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function hasObjectTag(value: object): boolean {
    try {
        return Object.prototype.toString.call(value) === '[object Object]';
    }
    catch {
        return true;
    }
}

/**
 * Returns true when a given `value` with a `Symbol.toStringTag` is a `Date` or the `arguments` of a function.
 *
 * The `arguments` do not have internal data to check.
 * Thus, finds them by the non-enumerable properties that each `arguments` object has.
 * Checks only the own keys, as a `Proxy` can throw for an absent property.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function isTaggedBuiltIn(value: object): boolean {
    const keys: (string | symbol)[] = Reflect.ownKeys(value);
    const required: (string | symbol)[] = ['callee', 'length', Symbol.iterator];
    return required.every((key: string | symbol): boolean => keys.includes(key) && isHiddenKey(value, key))
        || isDateData(value);
}

/**
 * Returns true when a given `value` has a non-enumerable own property with a given `key`.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function isHiddenKey(value: object, key: string | symbol): boolean {
    return Object.getOwnPropertyDescriptor(value, key)?.enumerable === false;
}

/**
 * Returns true when a given `value` has an own `Symbol.toStringTag` with the attributes
 * that only the built-in namespaces have by default:
 * a non-enumerable one on a null-prototype object (a module namespace),
 * or a non-enumerable, read-only, and configurable one on any other object (for example, `Math`).
 * The tag of a sealed (or frozen) namespace is not configurable.
 *
 * Also returns true for a `Proxy` that throws for the check of its properties, as it is not possible to copy them.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function hasNamespaceTag(value: object): boolean {
    try {
        return isNamespaceTag(value, Object.getOwnPropertyDescriptor(value, Symbol.toStringTag));
    }
    catch {
        return true;
    }
}

/**
 * Returns true when a given own `tag` of a given `value` has the attributes of the tag of a built-in namespace.
 *
 * @protected
 *
 * @see {@link hasNamespaceTag}
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types, complexity -- exhaustive check of any object
export function isNamespaceTag(value: object, tag: PropertyDescriptor | undefined): boolean {
    if (tag?.enumerable !== false) {
        return false;
    }
    return Object.getPrototypeOf(value) === null
        || (tag.writable === false && (tag.configurable === true || isSealedNamespace(value)));
}

/**
 * Returns true when a given `value` with the tag of a namespace is a sealed (or frozen) built-in namespace.
 *
 * A namespace has non-enumerable properties with string keys (its methods), and a sealed one has no configurable ones.
 * These properties also show a namespace when a `Proxy` throws for `Object.isExtensible()`,
 * but an extensible record with the same properties is not different then.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function isSealedNamespace(value: object): boolean {
    return !isExtensible(value) && hasSealedMethods(Object.getOwnPropertyDescriptors(value));
}

/**
 * Returns true when given `properties` are not configurable,
 * and some of the properties with string keys are not enumerable.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function hasSealedMethods(properties: PropertyDescriptorMap): boolean {
    const symbols: PropertyDescriptor[] = Object.getOwnPropertySymbols(properties)
        .map((key: symbol): PropertyDescriptor => Reflect.get(properties, key));
    const named: PropertyDescriptor[] = Object.values(properties);
    return [...named, ...symbols].every((property: PropertyDescriptor): boolean => property.configurable === false)
        && named.some((property: PropertyDescriptor): boolean => property.enumerable === false);
}

/**
 * Returns true when a given `value` is extensible.
 * Returns false for a `Proxy` that throws when it is checked.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function isExtensible(value: object): boolean {
    try {
        return Object.isExtensible(value);
    }
    catch {
        return false;
    }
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
    const constructor: unknown = classOf(prototype);
    if (constructor === undefined || isNativeFunction(constructor)) {
        return false;
    }
    const parent: unknown = Object.getPrototypeOf(prototype);
    return parent === null || isObjectPrototype(parent) || isClassPrototype(parent);
}

/**
 * Returns the class (the constructor function) with a given `prototype`,
 * or `undefined` when the `prototype` is not the prototype of a class.
 *
 * Does not call a getter of the `constructor`.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function classOf(prototype: unknown): unknown {
    const constructor: unknown = Object.getOwnPropertyDescriptor(prototype, 'constructor')?.value;
    if (typeof constructor !== 'function') {
        return undefined;
    }
    const isClass: boolean = Object.getOwnPropertyDescriptor(constructor, 'prototype')?.value === prototype;
    return isClass ? constructor : undefined;
}

/**
 * Returns true when a given `value` is a function without a source code in JavaScript.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isNativeFunction(value: unknown): boolean {
    return typeof value === 'function'
        && (/^function [\w$]*\(\)\s*\{\s*\[native code\]\s*\}$/u).test(Function.prototype.toString.call(value));
}

/**
 * Creates a shallow copy of a given array with given `options`.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function copyOfArray<T>(array: NonNullable<T>, options: ShallowCopyOptions): T {
    const source: readonly unknown[] = array as unknown as readonly unknown[];
    if (options.arrayProperties === false && isArrayPrototype(Object.getPrototypeOf(source))) {
        return withPrototypeOf(array, storedElements(source));
    }
    return isDenseArray(source)
        ? withPrototypeOf(array, copyOfElements(source))
        : withPropertiesOf(array, Array.from({ length: source.length }));
}

/**
 * Returns a new array with each element of a given `array`.
 *
 * Reads the `length` of the `array` only once, before the elements, as a getter of an element can change it.
 * Does not read the `Symbol.iterator` of the `array`:
 * a custom iterator can skip elements, and a getter or a `Proxy` can return a different iterator each time.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function storedElements(array: readonly unknown[]): unknown[] {
    // `Array.from()` replaces the holes, as `map()` skips them. A mapping function of `Array.from()` is much slower.
    // eslint-disable-next-line unicorn/no-new-array -- creates an array of a given length
    const output: unknown[] = Array.from(new Array<unknown>(array.length));
    // eslint-disable-next-line security/detect-object-injection -- reads only the elements
    return output.map((_: unknown, index: number): unknown => array[index]);
}

/**
 * Returns true when a given `prototype` is the `Array.prototype` (of any realm).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isArrayPrototype(prototype: unknown): boolean {
    return prototype === Array.prototype
        || (Array.isArray(prototype) && isNativeFunction(classOf(prototype)));
}

/**
 * Returns true when a given `array` has no holes and no additional properties
 * (also non-enumerable, as a getter of an element can make them enumerable).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isDenseArray(array: readonly unknown[]): boolean {
    const keys: string[] = Object.getOwnPropertyNames(array);
    // The last key is the `length`.
    return keys.length === array.length + 1
        && Object.getOwnPropertySymbols(array).length === 0
        // Checks each key, as a `Proxy` can return the keys in any order.
        && keys.every((key: string, index: number): boolean => index === array.length || key === String(index));
}

/**
 * Creates an array of the elements of a given dense `array`.
 * A non-enumerable element becomes `undefined`.
 *
 * Reads each element only once, and after the elements before it,
 * as a getter of an element can hide another element.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function copyOfElements(array: readonly unknown[]): unknown[] {
    // Creates own elements, as an assignment to an index can call an inherited setter.
    return Array.from({ length: array.length }, (_: unknown, index: number): unknown => {
        const isEnumerable: boolean = Object.prototype.propertyIsEnumerable.call(array, index);
        return isEnumerable ? Reflect.get(array, index) : undefined;
    });
}

/**
 * Creates a shallow copy of a given object that has all its data in its properties.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function copyOfObject<T>(value: NonNullable<T>): T {
    if (Object.getPrototypeOf(value) === Object.prototype && !hasInheritedKey(value)) {
        return { ...value };
    }
    return withPropertiesOf(value, {});
}

/**
 * Returns true when a given `value` has an own key that the `Object.prototype` also has.
 * Also checks the non-enumerable keys, as a getter can make them enumerable during the copy.
 *
 * The spread operator compiles to an assignment, which fails for an inherited read-only property,
 * and calls an inherited setter (for example, of `__proto__`).
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function hasInheritedKey(value: object): boolean {
    // Two calls are faster than `Reflect.ownKeys()`.
    return Object.getOwnPropertyNames(value).some((key: string): boolean => Reflect.has(Object.prototype, key))
        || Object.getOwnPropertySymbols(value).some((key: symbol): boolean => Reflect.has(Object.prototype, key));
}

/**
 * Gives a `target` the prototype and the own enumerable properties of a given `source`.
 * Returns the same `target`, not a copy.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types -- accepts an object of any class
export function withPropertiesOf<T>(source: NonNullable<T>, target: object): T {
    if (Reflect.ownKeys(source).length === 0) {
        return withPrototypeOf(source, target);
    }
    // Without a prototype, an assignment cannot call an inherited setter or fail for an inherited read-only property.
    Object.setPrototypeOf(target, null);
    return withPrototypeOf(source, Object.assign(target, source));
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
    const prototype = Object.getPrototypeOf(source) as Record<PropertyKey, unknown> | null;
    // A change of the prototype is slow, also to the same one.
    return (Object.getPrototypeOf(target) === prototype ? target : Object.setPrototypeOf(target, prototype)) as T;
}

/**
 * Creates a clone (deep copy) of a given `value`.
 *
 * Copies the `value` as {@link shallowCopy} does, and recursively clones the values of its properties,
 * the elements of an array or a `Set`, and the keys and the values of a `Map`.
 * Thus, an object key of the original `Map` does not find an entry in the clone,
 * unless `shallowCopy()` returns the key as it is.
 *
 * Clones each object only once,
 * so circular references and several references to one object stay the same in the clone.
 *
 * The values that `shallowCopy()` returns as they are (for example, a function, an `Error`, or a typed array)
 * are shared between the `value` and the clone.
 *
 * @see {@link shallowCopy}
 *
 * @since v0.3.0
 */
export function clone<T>(value: T): T {
    const clones: Map<unknown, Clone> = new Map();
    const output: T = cloneOnce(value, clones);
    // Visits also the clones that are added during the iteration, so a deep value does not overflow the stack.
    clones.forEach((clone: Clone) => {
        cloneContent(clone, clones);
    });
    return output;
}

/**
 * A shallow copy of an object, with the {@link CopyKind} of the object,
 * as it is slow to find the kind of the copy again.
 *
 * @protected
 *
 * @since v0.12.0
 */
export interface Clone {
    readonly copy: unknown;
    readonly kind: CopyKind;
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
export function cloneOnce<T>(value: T, clones: Map<unknown, Clone>): T {
    if (!isObject(value)) {
        return value;
    }
    const known: Clone | undefined = clones.get(value);
    if (known !== undefined) {
        return known.copy as T;
    }
    const kind: CopyKind = copyKind(value, {});
    const copy: T = copyOfKind<T>(value, kind, {});
    clones.set(value, { copy, kind });
    return copy;
}

/**
 * Replaces the content of a shallow copy from a given `clone` with its clones:
 * the own enumerable properties (and the elements of an array),
 * the entries of a `Map`, and the elements of a `Set`.
 *
 * Does not change an object of the `other` kind, as it is not a copy.
 *
 * @protected
 *
 * @since v0.12.0
 */
// eslint-disable-next-line complexity -- exhaustive check
export function cloneContent({ copy, kind }: Clone, clones: Map<unknown, Clone>): void {
    if (kind === 'other') {
        return;
    }
    const target = copy as Record<PropertyKey, unknown>;
    ownEnumerableKeys(target).forEach((key: string | symbol) => {
        Reflect.set(target, key, cloneOnce(Reflect.get(target, key), clones));
    });
    if (kind === 'map') {
        cloneEntries(copy as Map<unknown, unknown>, clones);
    }
    if (kind !== 'set') {
        return;
    }

    cloneElements(copy as Set<unknown>, clones);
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
export function cloneEntries(map: Map<unknown, unknown>, clones: Map<unknown, Clone>): void {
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
export function cloneElements(set: Set<unknown>, clones: Map<unknown, Clone>): void {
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
