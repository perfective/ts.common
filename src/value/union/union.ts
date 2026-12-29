/**
 * Resolves to `true` if a given type `T` is a union type.
 * Otherwise, resolves to `false`.
 *
 * The `boolean` type is a union of `true` and `false`, so it resolves to `true`.
 * The `never` type resolves to `never`.
 *
 * @since v0.12.0
 */
export type IsUnion<T, C = T> = T extends C ? [C] extends [T] ? false : true : never;
