/**
 * An object with a property for each combination of the optional and nullable modifiers.
 */
export interface TypeGuardCheck<T = number> {
    readonly required: T;
    readonly optional?: T;
    readonly option: T | undefined;
    readonly nullable: T | null;
    readonly maybe: T | null | undefined;
    readonly possible?: T | null | undefined;
}

/**
 * An input to test the property type guards.
 */
export const typeGuardCheck: TypeGuardCheck = {
    required: Math.PI,
    option: undefined,
    nullable: 0,
    maybe: 2.71,
    possible: null,
};
