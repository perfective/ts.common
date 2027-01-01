/**
 * Resolves to `true` if a type `V` can be assigned to a type `C`.
 * Otherwise, resolves to `false`.
 *
 * Use it instead of `V extends C ? V : never`, when `C` has an `any` type argument:
 * there, TSC narrows `V` to `V & C`, so the `any` gets into the result.
 * An `infer` instead of the `any` can exceed the maximum call stack size of TSC.
 *
 * @protected
 */
export type IsAssignable<V, C> = [V] extends [C] ? true : false;
