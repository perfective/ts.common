/**
 * A type of objects that have the `name` property (functions, classes, errors, etc).
 *
 * @since v0.12.0
 */
export interface Name {
    /**
     * The name of the object (for example, of a function, a class, or an error).
     */
    readonly name: string;
}

/**
 * Returns the {@linkcode Name.name|name} property of a given `value`.
 *
 * The name of an anonymous function is an empty string.
 *
 * @since v0.12.0
 */
export function name(value: Name): string {
    return value.name;
}

/**
 * Returns a predicate that checks if the input value has a given `name`.
 *
 * @since v0.12.0
 */
export function hasName(name: string): (value: Name) => boolean {
    return (value: Name): boolean => value.name === name;
}
