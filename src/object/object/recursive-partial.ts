/**
 * A generic type that recursively marks all properties of a given type `T` as optional.
 *
 * Recurses through the object members of a union property type (for example, an optional or a nullable property),
 * and keeps the `null` and `undefined` members.
 *
 * @see Partial
 * @see {@link https://stackoverflow.com/questions/41980195/recursive-partialt-in-typescript}
 *
 * @since v0.3.0
 */
export type RecursivePartial<T> = {
    [P in keyof T]?: RecursivePartialValue<T[P]>;
};

/**
 * A generic type that applies {@link RecursivePartial} to each object member of a given type `T`.
 *
 * Distributes over a union type `T`, so the `null`, `undefined`, and other primitive members stay as they are.
 */
// eslint-disable-next-line @stylistic/no-extra-parens -- `infer` in an array type requires the parentheses
type RecursivePartialValue<T> = T extends (infer U)[]
    ? RecursivePartial<U>[]
    // eslint-disable-next-line @typescript-eslint/no-restricted-types -- object for correct type determination
    : T extends object ? RecursivePartial<T> : T;
