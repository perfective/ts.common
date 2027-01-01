/**
 * A type of the values that are not an object or a function.
 *
 * @protected
 */
export type Primitive = string | number | bigint | boolean | symbol | null | undefined;

/**
 * A key of the property that exists only in the types.
 */
declare const without: unique symbol;

/**
 * Marks an object type `V` as a type of the values that are not a `C`.
 * A primitive type stays the same.
 *
 * When a type guard returns `false`, TSC excludes each type that can be assigned to the guarded type.
 * An object type can be assigned to itself, but not to the marked type.
 * Thus, TSC keeps the object type, because its value can still be a `C`.
 *
 * @protected
 */
export type Without<V, C> = V extends Primitive ? V : V & { readonly [without]: C; };
