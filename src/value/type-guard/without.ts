/**
 * The key of the type-only marker property.
 */
declare const without: unique symbol;

/**
 * Declares the marker property of {@linkcode WithoutMarker} as protected.
 * Thus, a `keyof` and a spread of a marked type do not have it,
 * and TSC does not need to name its key in a generated declaration.
 */
declare abstract class Without<C extends string> {
    protected readonly [without]: Readonly<Record<C, true>>;
}

/**
 * Marks an object type that excludes the containers `C`.
 * The marker exists only in the type, not in the value.
 *
 * Without the marker, TSC excludes the object type when an `isNot*()` guard returns `false`,
 * but its value can still be a container.
 *
 * `C` is the names of the classes, because a value that is not a {@linkcode Just} can still be a {@linkcode Maybe}.
 * For a parent class, it is the names of the child classes (for example, `'Just' | 'Nothing'`).
 *
 * Each entry point with these guards must export it:
 * otherwise, TSC cannot generate a declaration of a function that returns a marked type.
 *
 * @since v0.12.0
 */
export interface WithoutMarker<C extends string> extends Without<C> {}
