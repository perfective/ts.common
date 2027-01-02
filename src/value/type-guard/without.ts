/**
 * A key of the property that exists only in the types.
 */
declare const without: unique symbol;

/**
 * Declares the marker property of {@linkcode WithoutMarker} as protected.
 * Thus, a `keyof` and a spread of a marked type do not have the property,
 * and TSC does not need to name its key in a generated declaration.
 *
 * The class is only a type declaration: it does not exist at runtime.
 */
declare abstract class Without<C extends string> {
    protected readonly [without]: Readonly<Record<C, true>>;
}

/**
 * Marks an object type as a type of the values that are not any of the containers `C`.
 * The marker property exists only in the type, not in the value.
 *
 * When a type guard returns `false`, TSC excludes each type that can be assigned to the guarded type.
 * An object type can be assigned to itself, but not to the marked type.
 * Thus, TSC keeps the object type, because its value can still be a container.
 *
 * `C` is the names of the excluded classes, not their types:
 * a {@linkcode Just} can be assigned to a {@linkcode Maybe}, but a value that is not a {@linkcode Just}
 * can still be a {@linkcode Maybe}.
 * A parent class is the union of its child classes (for example, `'Just' | 'Nothing'`).
 *
 * The guards with this marker and their entry points must export it:
 * otherwise, TSC cannot generate a declaration of a function that returns a marked type.
 *
 * @since v0.12.0
 */
export interface WithoutMarker<C extends string> extends Without<C> {}
