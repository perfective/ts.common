import { isFalsy } from '../../boolean/predicate/predicate';

/**
 * Returns true when the value is not null and is not a primitive (or a function).
 *
 * The type guard excludes the function members of a union type `T`,
 * so they stay in the type of the value when isObject() returns false.
 *
 * @since v0.3.0
 */
// eslint-disable-next-line @typescript-eslint/no-restricted-types, @typescript-eslint/no-unsafe-function-type -- guard
export function isObject<T>(value: T | null): value is Exclude<T, Function> & object {
    return value !== null
        && typeof value === 'object';
}

/**
 * Returns true when the value is an object created from the Object class (not an Array, Date, etc.).
 *
 * Checks the prototype of the value, not its `constructor` property,
 * so an own `constructor` property does not change the result,
 * and an object from another realm is a record.
 * A null-prototype object (`Object.create(null)`) is not a record.
 *
 * At the moment, the type guard does not narrow down the object types.
 *  - when isRecord() returns true, it is possible to assign the checked value to non-Object value (e.g. Date);
 *  - when isRecord() returns false, it is possible to assign the value to a Record value.
 *
 * @since v0.3.0
 */
export function isRecord<T>(value: T): value is T & Record<string, unknown> {
    return isObject(value)
        && isObjectPrototype(Object.getPrototypeOf(value));
}

/**
 * Returns true when the value is falsy, an empty array or a {@linkcode Record} without properties.
 *
 * Checks only the own enumerable string keys of a record (as `Object.keys()` returns them),
 * so a record that has only symbol keys or non-enumerable keys is empty.
 * Returns false for any object that is not an array or a record (see {@link isRecord}),
 * also for an empty `Map`, an empty `Set`, and a null-prototype object without properties.
 *
 * @see isFalsy
 *
 * @since v0.3.0
 */
export function isEmpty(value: unknown): boolean {
    return isFalsy(value)
        || isEmptyArray(value)
        || isEmptyRecord(value);
}

/**
 * Returns true when the value is an array without elements.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isEmptyArray(value: unknown): boolean {
    return Array.isArray(value)
        && value.length === 0;
}

/**
 * Returns true when the value is a {@linkcode Record} without own enumerable string keys.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isEmptyRecord(value: unknown): boolean {
    return isRecord(value)
        && Object.keys(value).length === 0;
}

/**
 * Returns true when the prototype is the `Object.prototype` of any realm,
 * that is, an object without a prototype.
 * Returns false when the value is not an object (for example, null or undefined).
 *
 * @protected
 *
 * @since v0.12.0
 */
export function isObjectPrototype(prototype: unknown): boolean {
    return isObject(prototype)
        && Object.getPrototypeOf(prototype) === null;
}
