/**
 * Excludes the keys of index signatures (`string`, `number`, `symbol`, and template literal patterns) from `K`.
 *
 * `Partial` makes a literal key optional, but it does not change an index signature.
 */
type LiteralKey<K> = K extends PropertyKey
    ? Partial<Record<K, unknown>> extends Record<K, unknown> ? never : K
    : never;

/**
 * Keys that the type `T` declares by name, without the keys allowed only by an index signature.
 *
 * The mapped type keeps the named keys that `keyof T` merges into the key of an index signature.
 * The outer {@linkcode LiteralKey} is necessary for a `string`, as mapped types return primitive types unchanged.
 */
type NamedKey<T> = LiteralKey<keyof { [K in keyof T as LiteralKey<K>]: T[K] }>;

/**
 * Same as {@linkcode NamedKey}, and allows the positions of a tuple as numbers (`0` for `'0'`).
 */
type DeclaredKey<T> = NamedKey<T> | (NamedKey<T> extends infer K
    ? K extends `${infer N extends number}` ? N : never
    : never);

/**
 * Resolves to `true` if a given type `T` declares each key of `K` by name (or as a tuple position).
 * Resolves to `false` if an index signature (of an array, a dictionary, or a string) is the only source of a key,
 * as the property can be missing.
 *
 * Check this type instead of `K` in a conditional return type.
 * A direct check narrows `K` in the result, and then the result for a generic `T` is not assignable to its base type.
 *
 * @protected
 *
 * @since v0.12.0
 */
export type IsDeclaredKey<T, K> = [K] extends [DeclaredKey<T>] ? true : false;
