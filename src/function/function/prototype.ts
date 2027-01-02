/**
 * A type of objects that have the `prototype` property (classes and constructor functions).
 *
 * @since v0.12.0
 */
export interface Prototype<T = unknown> {
    /**
     * The prototype of the instances that the constructor creates.
     */
    readonly prototype: T;
}

/**
 * Returns the {@linkcode Prototype.prototype|prototype} property of a given `value`.
 *
 * Arrow functions, methods, async functions, and bound functions do not have the `prototype` property.
 * TypeScript accepts them, as it declares `Function.prototype` as `any`, and the function returns `undefined`.
 *
 * The function does not return the prototype of an object.
 * Use {@linkcode Object.getPrototypeOf} to get it.
 *
 * @since v0.12.0
 */
export function prototype<T>(value: Prototype<T>): T {
    return value.prototype;
}

/**
 * Returns a predicate that checks if the `prototype` property of the input value is a given `prototype`.
 *
 * The predicate compares the prototypes by reference and does not check the prototype chain.
 *
 * @since v0.12.0
 */
export function hasPrototype(prototype: unknown): (value: Prototype) => boolean {
    return (value: Prototype): boolean => value.prototype === prototype;
}
