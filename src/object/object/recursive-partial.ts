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
    // eslint-disable-next-line @stylistic/no-extra-parens -- `infer` in an array type requires the parentheses
    [P in keyof T]?: T[P] extends (infer U)[]
        ? RecursivePartial<U>[]
        : RecursivePartialMember<T[P]>;
};

/**
 * A generic type that applies {@link RecursivePartial} to each object member of a given type `T`.
 *
 * Distributes over a union type `T`, so the `null`, `undefined`, and other primitive members stay as they are.
 * A tuple member (also a tuple with a rest element) stays as it is, so it keeps its length and its element types.
 */
// eslint-disable-next-line @stylistic/no-extra-parens -- `infer` in an array type requires the parentheses
type RecursivePartialMember<T> = T extends readonly (infer U)[]
    ? U[] extends T ? RecursivePartialArray<T> : T
    // eslint-disable-next-line @typescript-eslint/no-restricted-types -- object for correct type determination
    : T extends object ? RecursivePartial<T> : T;

/**
 * A generic type that applies {@link RecursivePartial} to the elements of a given array type `T`.
 */
// eslint-disable-next-line @stylistic/no-extra-parens -- `infer` in an array type requires the parentheses
type RecursivePartialArray<T> = T extends (infer U)[] ? RecursivePartial<U>[] : RecursivePartial<T>;
