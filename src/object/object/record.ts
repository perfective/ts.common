import { Predicate } from '../../boolean/predicate/predicate';
import { Unary } from '../../function/function/unary';

/**
 * Creates an object from a given array with the array values as keys and their indexes as values.
 * For a repeated value, keeps its last index.
 *
 * @since v0.2.0
 */
export function recordFromArray(array: string[]): Record<string, number> {
    return array.reduce<Record<string, number>>(indexByValue, {});
}

/**
 * A reducer to build a record with the array values as keys and their indexes as values.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function indexByValue(record: Record<string, number>, value: string, index: number): Record<string, number> {
    return toRecordFromEntries(record, [value, index]) as Record<string, number>;
}

/**
 * A key-value pair (array).
 *
 * @since v0.3.0
 */
export type Entry<K = string, V = unknown> = [K, V];

/**
 * Creates an object from a given array of entries. An inverse for `Object.entries()`.
 *
 * @see Object.entries()
 *
 * @since v0.3.0
 */
export function recordFromEntries(entries: Entry[]): Record<string, unknown> {
    return entries.reduce(toRecordFromEntries, {});
}

/**
 * A reducer to build a record from entries.
 * Adds a given entry to a given `record` and returns the same `record`, not a copy.
 *
 * @since v0.3.0
 */
export function toRecordFromEntries(record: Record<string, unknown>, value: Entry): Record<string, unknown> {
    // Defines an own property, as an assignment to `__proto__` changes the prototype of the record.
    Object.defineProperty(record, value[0], {
        value: value[1],
        writable: true,
        enumerable: true,
        configurable: true,
    });
    return record;
}

/**
 * Creates a copy of a given `record` only with given `properties`.
 *
 * Copies the own enumerable string, number, and symbol keys, like the spread operator.
 * Does not copy inherited and non-enumerable properties (for example, the methods of a class instance),
 * but the return type can still have them.
 *
 * @see Pick
 *
 * @since v0.3.0
 */
export function pick<T, K extends keyof T>(record: NonNullable<T>, ...properties: readonly K[]): Pick<T, K> {
    const keys: Set<PropertyKey> = new Set(properties.map(ownPropertyKey));
    return copyOf(record, ownEnumerableKeys(record).filter((key: string | symbol) => keys.has(key))) as Pick<T, K>;
}

/**
 * Creates a function to `pick` given `properties` from its argument.
 *
 * @see pick()
 *
 * @since v0.3.0
 */
export function recordWithPicked<T, K extends keyof T>(...properties: readonly K[]): Unary<NonNullable<T>, Pick<T, K>> {
    return (value: NonNullable<T>): Pick<T, K> => pick<T, K>(value, ...properties);
}

/**
 * Creates a copy of a given `record` without given `properties`.
 *
 * Copies the other own enumerable string, number, and symbol keys, like the spread operator.
 * Does not copy inherited and non-enumerable properties (for example, the methods of a class instance),
 * but the return type can still have them.
 *
 * @see Omit
 *
 * @since v0.3.0
 */
export function omit<T, K extends keyof T>(record: NonNullable<T>, ...properties: readonly K[]): Omit<T, K> {
    const keys: Set<PropertyKey> = new Set(properties.map(ownPropertyKey));
    return copyOf(record, ownEnumerableKeys(record).filter((key: string | symbol) => !keys.has(key))) as Omit<T, K>;
}

/**
 * Creates a function to `omit` given `properties` from its argument.
 *
 * @see omit()
 *
 * @since v0.3.0
 */
export function recordWithOmitted<T, K extends keyof T>(
    ...properties: readonly K[]
): Unary<NonNullable<T>, Omit<T, K>> {
    return (value: NonNullable<T>): Omit<T, K> => omit<T, K>(value, ...properties);
}

/**
 * Returns the own enumerable string and symbol keys of a given `record`.
 * The spread operator copies the same keys.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function ownEnumerableKeys<T>(record: NonNullable<T>): (string | symbol)[] {
    const symbols: symbol[] = Object.getOwnPropertySymbols(record)
        .filter((symbol: symbol) => Object.prototype.propertyIsEnumerable.call(record, symbol));
    return [...Object.keys(record), ...symbols];
}

/**
 * Returns a given `property` as an own property key: converts a number to a string.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function ownPropertyKey(property: PropertyKey): string | symbol {
    return typeof property === 'number' ? String(property) : property;
}

/**
 * Creates a copy of a given `record` only with given own `keys`.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function copyOf<T>(record: NonNullable<T>, keys: readonly (string | symbol)[]): Record<PropertyKey, unknown> {
    // Boxes a primitive (for example, a string), as `Reflect.get()` throws for a primitive.
    // For an object, `new Object()` returns the same object.
    const source: Record<PropertyKey, unknown> = new Object(record) as Record<PropertyKey, unknown>;
    return keys.reduce<Record<PropertyKey, unknown>>((copy: Record<PropertyKey, unknown>, key: string | symbol) => {
        // Defines an own property, as an assignment to `__proto__` changes the prototype of the copy.
        Object.defineProperty(copy, key, {
            value: Reflect.get(source, key),
            writable: true,
            enumerable: true,
            configurable: true,
        });
        return copy;
    }, {});
}

/**
 * The value type of each string-keyed or number-keyed property of each member of a given type `T`.
 *
 * Distributes over a union `T`,
 * so it includes the value types of the properties that only some members of the union have.
 *
 * @since v0.12.0
 */
export type FilteredValue<T> = T extends unknown ? T[Exclude<keyof T, symbol>] : never;

/**
 * Creates a copy of a given `record` only with properties that satisfy a given `condition`.
 *
 * Calls the `condition` for each own enumerable string-keyed property (as `Object.entries()` returns them),
 * so the `condition` must accept the value of each of these properties.
 *
 * @since v0.3.0
 */
export function filter<T>(record: NonNullable<T>, condition: Predicate<FilteredValue<T>>): Partial<T> {
    return Object.entries(record)
        .filter(([, value]: Entry) => condition(value as FilteredValue<T>))
        .reduce(toRecordFromEntries, {}) as Partial<T>;
}

/**
 * Creates a function to `filter` properties that satisfy a given `condition` from its argument.
 *
 * @see filter()
 *
 * @since v0.3.0
 */
export function recordFiltered<T>(condition: Predicate<FilteredValue<T>>): Unary<NonNullable<T>, Partial<T>> {
    return (record: NonNullable<T>): Partial<T> => filter(record, condition);
}

/**
 * Creates a {@linkcode Record} from a given `value` with properties overridden by the `overrides`.
 *
 * @see Object.assign()
 *
 * @since v0.3.0
 */
export function assigned<T, V = Partial<T>>(value: T, ...overrides: (V | Partial<T>)[]): T & V {
    return overrides.reduce<T & V>(
        (result: T & V, current: V | Partial<T>) => ({
            ...result,
            ...current,
        }),

        value as T & V,
    );
}

/**
 * Creates a function to assign given `overrides` to its argument.
 *
 * @see assigned
 *
 * @since v0.3.0
 */
export function recordWithAssigned<T, V = Partial<T>>(...overrides: (V | Partial<T>)[]): (value: T) => T & V {
    return (value: T): T & V => assigned(value, ...overrides);
}
