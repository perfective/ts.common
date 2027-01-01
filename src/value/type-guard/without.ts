/**
 * A key of the property that exists only in the types.
 */
declare const without: unique symbol;

/**
 * Marks an object type as a type of the values that are not a `C`.
 * The marker property exists only in the type, not in the value.
 *
 * When a type guard returns `false`, TSC excludes each type that can be assigned to the guarded type.
 * An object type can be assigned to itself, but not to the marked type.
 * Thus, TSC keeps the object type, because its value can still be a `C`.
 *
 * The guards with this marker and their entry points must export it:
 * otherwise, TSC cannot generate a declaration of a function that returns a marked type.
 *
 * @since v0.12.0
 */
export interface WithoutMarker<C> {
    readonly [without]: C;
}
