/**
 * A generic type that recursively marks all properties of a given type `T` as optional.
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
        // eslint-disable-next-line @typescript-eslint/no-restricted-types -- object for correct type determination
        : T[P] extends object ? RecursivePartial<T[P]> : T[P];
};
