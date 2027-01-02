/**
 * A generic type that recursively marks all properties of a given type `T` as optional.
 *
 * Recurses through the object members of a union property type (for example, an optional or a nullable property),
 * and keeps the `null` and `undefined` members.
 * A function, a class (constructor), or a `Date` stays as it is.
 * A tuple (also a tuple with a rest element) stays as it is, so it keeps its length and its element types.
 * The same rules apply to the elements of an array.
 *
 * @see {@linkcode Partial}
 * @see {@link https://stackoverflow.com/questions/41980195/recursive-partialt-in-typescript}
 *
 * @since v0.3.0
 */
export type RecursivePartial<T> = {
    [P in keyof T]?: [TupleMember<T[P]>] extends [never]
        ? T[P] extends (infer U)[] ? RecursivePartialMember<U>[] : RecursivePartialMember<T[P]>
        : RecursivePartialMember<T[P]>;
};

/**
 * A tuple member (also a tuple with a rest element) of a given type `T`.
 * When a given type `T` does not have tuple members (for example, an array type), it is `never`.
 *
 * Distributes over a union type `T`.
 * An array of the elements is assignable to an array type, but not to a tuple type.
 */
type TupleMember<T> = T extends readonly (infer U)[]
    ? U[] extends T ? never : T
    : never;

/**
 * A generic type that applies {@linkcode RecursivePartial} to each object member of a given type `T`.
 *
 * Distributes over a union type `T`, so the `null`, `undefined`, and other primitive members stay as they are.
 * A tuple member (also a tuple with a rest element) stays as it is, so it keeps its length and its element types.
 * A function member stays as it is, because a mapped type does not keep the call signature.
 * A `Date` member stays as it is, because a `Date` without some of its methods is not a date.
 *
 * @since v0.12.0
 */
// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- includes functions and constructors
export type RecursivePartialMember<T> = T extends Date | Function
    ? T
    : T extends readonly (infer U)[]
        ? U[] extends T ? RecursivePartialArray<T> : T
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- object for correct type determination
        : T extends object ? RecursivePartial<T> : T;

/**
 * A generic type that applies {@linkcode RecursivePartial} to the elements of a given array type `T`.
 * Keeps a readonly array readonly.
 */
type RecursivePartialArray<T> = T extends (infer U)[]
    ? RecursivePartialMember<U>[]
    : T extends readonly (infer U)[] ? readonly RecursivePartialMember<U>[] : never;
