/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- tests of assignments that TS rejects */
import { beforeEach, describe, expect, it } from '@jest/globals';

import { panic } from '../../error/panic/panic';
import { constant } from '../../function/function/nullary';
import { Unary } from '../../function/function/unary';
import { hasPresentProperty, ObjectWithPresent } from '../../object/property/property';

import {
    AsNothing,
    AsNotNothing,
    isNothing,
    isNotMaybe,
    isNotNothing,
    Just,
    just,
    Maybe,
    maybeFrom,
    nil,
    Nothing,
    nothing,
} from './maybe';
import {
    Boxed,
    justDecimalOutput,
    maybeDecimalOutput,
    nilDecimalOutput,
    safeDecimalOutput,
    strictDecimalOutput,
    unsafe,
    unsafeNumber,
} from './maybe.mock';
import { TypeGuardCheck } from './type-guard-check.mock';

// eslint-disable-next-line @typescript-eslint/no-restricted-types -- any object can be a container
function onlyJust(input: object): unknown {
    if (isNotNothing(input) && !isNotMaybe(input)) {
        // @ts-expect-error -- TS2322: the input can be a `Just`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TSC can assign an `any` content to each type
function nothingOfAny(input: Just<any> | Nothing<any>): Nothing<unknown> | null {
    if (isNotNothing(input)) {
        return null;
    }
    // @ts-expect-error -- TS2322: the input can be a `Nothing`.
    const unreachable: never = input;
    return unreachable;
}

describe(nothing, () => {
    it('can be assigned to Maybe<T>', () => {
        const output: Maybe<number> = nothing();

        expect(output).toBe(nothing());
    });

    it('cannot be assigned to Just<T>', () => {
        // @ts-expect-error -- TS2322: Type 'Nothing<number>' is not assignable to type 'Just<number>'.
        const output: Just<number> = nothing();

        expect(output).toBe(nothing());
    });
});

describe(nil, () => {
    it('can be assigned to Maybe<T>', () => {
        const output: Maybe<number> = nil();

        expect(output).toBe(nil());
    });

    it('cannot be assigned to Just<T>', () => {
        // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
        const output: Just<number> = nil();

        expect(output).toBe(nil());
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isNothing} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringNothing<T>(input: Maybe<string> | T): Nothing<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isNothing(input) ? input : null;
}

/**
 * TSC must not exceed the maximum call stack size for a mapped type with a type parameter.
 */
function isPartialNothing<T>(input: Partial<Just<T>>): boolean {
    return isNothing(input);
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isNothing} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedNothing(input: Maybe<string> | Tagged): Nothing<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNothing(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isNothing} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfNothing<T>(input: Maybe<string> | T): unknown {
    return isNothing(input) ? input.value : null;
}

function textIsNothing(input: Maybe<number>): Nothing<string> | null {
    return isNothing(input) ? input.to(String) : null;
}

function unknownNothing(input: unknown): Nothing<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isNothing(input) ? input : null;
}

function otherThanNothing(input: Nothing<number> | string): string | null {
    return isNothing(input) ? null : input;
}

function eitherOfNothing<T, U>(input: Nothing<T> | Nothing<U>): Nothing<T> | Nothing<U> | null {
    return isNothing(input) ? input : null;
}

function genericNothing<T>(input: Just<T> | Nothing<T>): Nothing<T> | null {
    return isNothing(input) ? input : null;
}

describe(isNothing, () => {
    describe('when the input is a union of a `Just` and a `Nothing` of a type parameter', () => {
        it('narrows the input to a `Nothing`', () => {
            const input = nothing();

            expect(genericNothing(input)).toBe(input);
            expect(genericNothing(just(1))).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = nothing();

            expect(unknownNothing(input)).toBe(input);
            expect(unknownNothing('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Nothing` and a primitive', () => {
        it('excludes the `Nothing` from the type when it returns `false`', () => {
            expect(otherThanNothing('other')).toBe('other');
            expect(otherThanNothing(nothing())).toBeNull();
        });
    });

    describe('when the input is a union of `Nothing` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = nothing();

            expect(eitherOfNothing(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Nothing`', () => {
            expect(textIsNothing(nothing())).toStrictEqual(nothing());
            expect(textIsNothing(just(1))).toBeNull();
        });
    });

    describe('when given a `Just`', () => {
        it('returns false', () => {
            expect(isNothing(just(0))).toBe(false);
        });
    });

    describe('when given a `Nothing`', () => {
        it('returns true', () => {
            expect(isNothing(nothing())).toBe(true);

            expect(isNothing(nil())).toBe(true);
        });
    });

    describe('when given not a `Maybe`', () => {
        it('returns false', () => {
            expect(isNothing(0)).toBe(false);
            expect(isNothing(null)).toBe(false);
            expect(isNothing(undefined)).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Maybe` and keeps its content type', () => {
            const input: Maybe<number>[] = [nothing<number>(), just(0)];
            const output: Nothing<number>[] = input.filter(isNothing);

            expect(output).toStrictEqual([nothing<number>()]);
        });

        it('does not claim the same content type for a union of `Maybe` types', () => {
            const input: (Maybe<number> | Maybe<string>)[] = [nothing<number>(), nothing<string>(), just(0)];
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const output: Nothing<number>[] = input.filter(value => isNothing(value));

            expect(output).toStrictEqual([nothing<number>(), nothing<string>()]);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = nothing<number>();

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isNothing<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = nothing<number>();

            expect(stringNothing(input)).toBe(input);
            expect(stringNothing(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Maybe<string> | object)[] = [nothing<number>()];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Nothing<string>[] = input.filter(value => isNothing(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Nothing<number> | Nothing<string> | boolean)[] = [
                nothing<number>(),
                nothing<string>(),
                true,
            ];
            const output: (Nothing<number> | Nothing<string>)[] = input.filter(value => isNothing(value));

            expect(output).toStrictEqual([nothing<number>(), nothing<string>()]);
        });
    });

    describe('when given a mapped type of a `Just`', () => {
        it('compiles for a generic content type', () => {
            expect(isPartialNothing(just(0))).toBe(false);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(new Nothing<number>(null), { tag: 'id' });

            expect(taggedNothing(input)).toBe(input);
            expect(taggedNothing({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfNothing(nothing<number>())).toBeUndefined();
            expect(contentOfNothing('other')).toBeNull();
        });
    });
});

/**
 * Uses a given `input` after the {@linkcode isNotNothing} check, so TSC must not narrow it to `never`.
 */
function incrementedNothing(input: Maybe<number>): Maybe<number> | null {
    if (isNotNothing(input)) {
        return null;
    }
    return input.to(number => number + 1);
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotNothing} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotNothing(input: Maybe<string> | Tagged): Maybe<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotNothing(input) ? null : input;
}

function textIsNotNothing(input: Maybe<number>): Just<string> | null {
    return isNotNothing(input) ? input.to(String) : null;
}

function neverUnlessNotNothing(input: unknown): null {
    if (isNotNothing(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Nothing`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotNothing(input: Nothing<number> | string): string | null {
    return isNotNothing(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotNothing<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotNothing(input) ? input : null;
}

function tagOfNotNothing(input: Nothing<number> | Tagged): string | null {
    return isNotNothing(input) ? input.tag : null;
}

function otherThanNotNothing<T, U>(input: Nothing<T> | Nothing<U>): Nothing<T> | Nothing<U> | null {
    return isNotNothing(input) ? null : input;
}

function genericJust<T>(input: Just<T> | Nothing<T>): Just<T> | null {
    return isNotNothing(input) ? input : null;
}

describe(isNotNothing, () => {
    describe('when the input is a union of a `Just` and a `Nothing` of a type parameter', () => {
        it('narrows the input to a `Just`', () => {
            const input = just(1);

            expect(genericJust(input)).toBe(input);
            expect(genericJust(nothing())).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` when it returns `true`', () => {
            expect(neverUnlessNotNothing('other')).toBe('other');
            expect(neverUnlessNotNothing(nothing())).toBeNull();
        });
    });

    describe('when the input is a union of a `Nothing` and another type', () => {
        it('excludes only the `Nothing` from the type', () => {
            expect(primitiveNotNothing('other')).toBe('other');
            expect(primitiveNotNothing(nothing())).toBeNull();
            expect(tagOfNotNothing({ tag: 'a' })).toBe('a');
            expect(tagOfNotNothing(nothing())).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotNothing(1)).toBe(1);
            expect(genericNotNothing(nothing())).toBeNull();
        });
    });

    describe('when the input is a union of `Nothing` types with different type parameters', () => {
        it('keeps each type when it returns `false`', () => {
            const input = nothing();

            expect(otherThanNotNothing(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Just`', () => {
            expect(textIsNotNothing(just(1))).toStrictEqual(just('1'));
            expect(textIsNotNothing(nothing())).toBeNull();
        });
    });

    describe('when the content type of the input is `any`', () => {
        it('keeps the `Nothing` in the type when it returns `false`', () => {
            const input = nothing();

            expect(nothingOfAny(input)).toBe(input);
            expect(nothingOfAny(just(0))).toBeNull();
        });
    });

    describe('when the input can still be a `Maybe`', () => {
        it('does not narrow the input to `never`', () => {
            const input = just(0);

            expect(onlyJust(input)).toBe(input);
        });
    });

    describe('when given a `Just`', () => {
        it('returns true', () => {
            expect(isNotNothing(just(0))).toBe(true);
        });
    });

    describe('when given a `Nothing`', () => {
        it('returns false', () => {
            expect(isNotNothing(nothing())).toBe(false);
            expect(isNotNothing(nil())).toBe(false);
        });
    });

    describe('when given not a `Maybe`', () => {
        it('returns true', () => {
            expect(isNotNothing(0)).toBe(true);
            expect(isNotNothing(null)).toBe(true);
            expect(isNotNothing(undefined)).toBe(true);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Maybe` to a `Just` and keeps its content type', () => {
            const input: Maybe<number>[] = [nothing<number>(), just(0)];
            const output: Just<number>[] = input.filter(isNotNothing);

            expect(output).toStrictEqual([just(0)]);
        });

        it('does not exclude a `Nothing` from a `Maybe` when returns false', () => {
            expect(incrementedNothing(nothing<number>())).toStrictEqual(nothing<number>().to(number => number + 1));
            expect(incrementedNothing(just(0))).toBeNull();
        });

        it('excludes only a `Nothing` from a union with other types', () => {
            const input: (Nothing<number> | string)[] = [nothing<number>(), '0'];
            const output: string[] = input.filter(value => isNotNothing(value));

            expect(output).toStrictEqual(['0']);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type when returns false', () => {
            const input = Object.assign(new Nothing<number>(null), { tag: 'id' });

            expect(taggedUnlessNotNothing(input)).toBe(input);
            expect(taggedUnlessNotNothing({ tag: 'id' })).toBeNull();
        });
    });
});

describe(Nothing, () => {
    describe('when instantiated with a present value', () => {
        it('throws an error', () => {
            // @ts-expect-error -- TS2345:
            //  Argument of type '3.14' is not assignable to parameter of type 'null | undefined'.
            expect(() => new Nothing(Math.PI)).toThrow('Nothing value must be absent');
        });
    });

    describe('value', () => {
        it('can be undefined and cannot be assigned to the value type', () => {
            // @ts-expect-error -- TS2322: Type 'null | undefined' is not assignable to type 'number'.
            const value: number = nothing().value;

            // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
            expect(value).toBeUndefined();
        });

        it('can be null and cannot be assigned to the value type', () => {
            // @ts-expect-error -- TS2322: Type 'null | undefined' is not assignable to type 'number'.
            const value: number = nil().value;

            // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
            expect(value).toBeNull();
        });
    });

    describe('onto', () => {
        describe('when the "flatMap" function returns Maybe', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = nothing<number>().onto(maybeDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = nothing<number>().onto(maybeDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<string> = nothing<number>().onto(maybeDecimalOutput);

                expect(output).toBe(nothing());
            });
        });

        describe('when the "flatMap" function returns Just', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = nothing<number>().onto(justDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = nothing<number>().onto(justDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<string> = nothing<number>().onto(justDecimalOutput);

                expect(output).toBe(nothing());
            });
        });

        describe('when the "flatMap" function returns Nothing', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = nil<number>().onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = nil<number>().onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<string> = nil<number>().onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });
        });
    });

    describe('to', () => {
        describe('when the "map" function returns a present value', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = nothing<number>().to(strictDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing<string>' is not assignable to type 'Just<string>'.
                const output: Just<string> = nothing<number>().to(strictDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<string> = nothing<number>().to(strictDecimalOutput);

                expect(output).toBe(nothing());
            });
        });

        describe('when the "map" function returns null', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = nothing().to(constant<string | null>(null));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = nothing().to(constant<string | null>(null));

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<string> = nothing().to(constant<string | null>(null));

                expect(output).toBe(nothing());
            });
        });

        describe('when the "map" function returns undefined', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = nil().to(constant<string | undefined>(undefined));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = nil().to(constant<string | undefined>(undefined));

                expect(output).toBe(nil());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<string> = nil().to(constant<string | undefined>(undefined));

                expect(output).toBe(nil());
            });
        });
    });

    describe('into', () => {
        it('does not accept a `reduce` callback with a non-nullable and non-optional value argument', () => {
            // @ts-expect-error -- TS2345:
            //  Argument of type '(input: number) => string'
            //  is not assignable to parameter of type '(value: null | undefined) => string'.
            expect(() => nothing<number>().into(strictDecimalOutput))
                .toThrow('Cannot read properties of undefined (reading \'toString\')');
        });

        it('returns the result of the given `reduce` callback applied to the value of Nothing', () => {
            expect(nothing().into(safeDecimalOutput)).toBe('undefined');
            expect(nil().into(safeDecimalOutput)).toBe('null');
        });

        it('can be used to return Maybe', () => {
            const output: Maybe<string> = nil().into(maybeFrom(safeDecimalOutput));

            expect(output).toStrictEqual(just('null'));
        });
    });

    describe('pick', () => {
        it('is a shortcut of the to() method', () => {
            const input: Nothing<TypeGuardCheck<Boxed<number>>> = nothing<TypeGuardCheck<Boxed<number>>>();

            expect(input.pick('required').pick('value'))
                .toStrictEqual(input.to(i => i.required).to(i => i.value));
        });

        describe('when the property is required', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<TypeGuardCheck>().pick('required');

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<TypeGuardCheck>().pick('required');

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nothing<TypeGuardCheck>().pick('required');

                expect(output).toBe(nothing());
            });
        });

        describe('when the property can be absent', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<TypeGuardCheck>().pick('possible');

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<TypeGuardCheck>().pick('possible');

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nothing<TypeGuardCheck>().pick('possible');

                expect(output).toBe(nothing());
            });
        });

        describe('when the property is nullable', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<TypeGuardCheck>().pick('nullable');

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<TypeGuardCheck>().pick('nullable');

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nothing<TypeGuardCheck>().pick('nullable');

                expect(output).toBe(nothing());
            });
        });

        describe('when the property is optional', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nil<TypeGuardCheck>().pick('optional');

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nil<TypeGuardCheck>().pick('optional');

                expect(output).toBe(nil());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nil<TypeGuardCheck>().pick('optional');

                expect(output).toBe(nil());
            });
        });
    });

    describe('that', () => {
        describe('when the "filter" condition is true', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().that(constant(true));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<number>().that(constant(true));

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nothing<number>().that(constant(true));

                expect(output).toBe(nothing());
            });
        });

        describe('when the "filter" condition is false', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nil<number>().that(constant(false));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nil<number>().that(constant(false));

                expect(output).toBe(nil());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nil<number>().that(constant(false));

                expect(output).toBe(nil());
            });
        });
    });

    describe('which', () => {
        describe('when the "filter" type guard is true', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().which(hasPresentProperty('toPrecision'));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Nothing<ObjectWithPresent<number, "toPrecision">>' is not assignable to type 'Just<number>'.
                const output: Just<number> = nothing<number>().which(hasPresentProperty('toPrecision'));

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nothing<number>().which(hasPresentProperty('toPrecision'));

                expect(output).toBe(nothing());
            });
        });

        describe('when the "filter" type guard is false', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<ObjectWithPresent<TypeGuardCheck, 'maybe'>> = nil<TypeGuardCheck>()
                    .which(hasPresentProperty('maybe'));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Nothing<ObjectWithPresent<TypeGuardCheck<number>, "optional">>'
                //  is not assignable to type 'Just<ObjectWithPresent<TypeGuardCheck<number>, "optional">>'.
                const output: Just<ObjectWithPresent<TypeGuardCheck, 'optional'>> = nil<TypeGuardCheck>()
                    .which(hasPresentProperty('optional'));

                expect(output).toBe(nil());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<ObjectWithPresent<TypeGuardCheck, 'maybe'>> = nil<TypeGuardCheck>()
                    .which(hasPresentProperty('maybe'));

                expect(output).toBe(nil());
            });
        });
    });

    describe('when', () => {
        describe('when the "condition" is true', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().when(constant(true));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<number>().when(constant(true));

                expect(output).toBe(nothing());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nothing<number>().when(constant(true));

                expect(output).toBe(nothing());
            });
        });

        describe('when the "condition" is false', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nil<number>().when(constant(false));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nil<number>().when(constant(false));

                expect(output).toBe(nil());
            });

            it('returns Nothing (self)', () => {
                const output: Nothing<number> = nil<number>().when(constant(false));

                expect(output).toBe(nil());
            });
        });
    });

    describe('otherwise', () => {
        it('allows to throw an error', () => {
            expect(() => nothing<number>().otherwise(panic('Value is absent')))
                .toThrow('Value is absent');
            expect(() => nil<number>().otherwise(panic('Value is absent')))
                .toThrow('Value is absent');
        });

        describe('when the value type is a function', () => {
            it('returns a "fallback" function that is wrapped with constant()', () => {
                const fallback: Unary<number, string> = strictDecimalOutput;
                const output: Just<Unary<number, string>> = nothing<Unary<number, string>>()
                    .otherwise(constant(fallback));

                expect(output.value).toBe(fallback);
            });
        });

        describe('when the "fallback" is a present value', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().otherwise(0);

                expect(output).toStrictEqual(just(0));
            });

            it('returns Just with the fallback value', () => {
                const output: Just<number> = nothing<number>().otherwise(0);

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just<number>' is not assignable to type 'Nothing<number>'.
                const output: Nothing<number> = nothing<number>().otherwise(0);

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" returns a present value', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nil<number>().otherwise(constant(0));

                expect(output).toStrictEqual(just(0));
            });

            it('returns Just with the fallback value', () => {
                const output: Just<number> = nil<number>().otherwise(constant(0));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = nil<number>().otherwise(constant(0));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" may be an absent value', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().otherwise(unsafe(0));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = nothing<number>().otherwise(unsafe(0));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Nothing<number>'.
                const output: Nothing<number> = nothing<number>().otherwise(unsafe(0));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" may return an absent value', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = nil<number>().otherwise(constant(unsafe(0)));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = nil<number>().otherwise(constant(unsafe(0)));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Nothing<number>'.
                const output: Nothing<number> = nil<number>().otherwise(constant(unsafe(0)));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" is null', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().otherwise(null);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<number>().otherwise(null);

                expect(output).toBe(nil());
            });

            it('returns nil as Nothing', () => {
                const output: Nothing<number> = nothing<number>().otherwise(null);

                expect(output).toBe(nil());
            });
        });

        describe('when the "fallback" returns null', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nothing<number>().otherwise(constant(null));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nothing<number>().otherwise(constant(null));

                expect(output).toBe(nil());
            });

            it('returns nil as Nothing', () => {
                const output: Nothing<number> = nothing<number>().otherwise(constant(null));

                expect(output).toBe(nil());
            });
        });

        describe('when the "fallback" is undefined', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nil<number>().otherwise(undefined);

                expect(output).toStrictEqual(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nil<number>().otherwise(undefined);

                expect(output).toStrictEqual(nothing());
            });

            it('returns nothing as Nothing', () => {
                const output: Nothing<number> = nil<number>().otherwise(undefined);

                expect(output).toStrictEqual(nothing());
            });
        });

        describe('when the "fallback" returns undefined', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = nil<number>().otherwise(constant(undefined));

                expect(output).toStrictEqual(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<number> = nil<number>().otherwise(constant(undefined));

                expect(output).toStrictEqual(nothing());
            });

            it('returns nothing as Nothing', () => {
                const output: Nothing<number> = nil<number>().otherwise(constant(undefined));

                expect(output).toStrictEqual(nothing());
            });
        });
    });

    describe('or', () => {
        it('is a shortcut for Maybe.otherwise().value', () => {
            expect(nothing<number>().or(0))
                .toStrictEqual(nothing<number>().otherwise(0).value);
            expect(nil<number>().or(0))
                .toStrictEqual(nil<number>().otherwise(0).value);
        });

        it('allows to throw an error', () => {
            expect(() => nothing<number>().or(panic('Value is absent')))
                .toThrow('Value is absent');
            expect(() => nil<number>().or(panic('Value is absent')))
                .toThrow('Value is absent');
        });

        describe('when the value type is a function', () => {
            it('returns a "fallback" function that is wrapped with constant()', () => {
                const fallback: Unary<number, string> = strictDecimalOutput;
                const output: Unary<number, string> = nothing<Unary<number, string>>().or(constant(fallback));

                expect(output).toBe(fallback);
            });
        });

        describe('when the "fallback" is present', () => {
            it('returns the given fallback value', () => {
                const output: number = nothing<number>().or(0);

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" returns a present value', () => {
            it('returns the result of the fallback', () => {
                const output: number = nil<number>().or(constant(0));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" may return an absent value', () => {
            it('must be assigned to the fallback return type', () => {
                const output: number | null | undefined = nothing<number>().or(unsafeNumber(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null | undefined' is not assignable to type 'number'.
                const output: number = nothing<number>().or(unsafeNumber(0));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" is null', () => {
            it('returns null', () => {
                const output: null = nothing<string>().or(null);

                expect(output).toBeNull();
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'null' is not assignable to type 'string'.
                const output: string = nothing<string>().or(null);

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeNull();
            });
        });

        describe('when the "fallback" returns null', () => {
            it('returns null', () => {
                const output: null = nothing<string>().or(constant(null));

                expect(output).toBeNull();
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'null' is not assignable to type 'string'.
                const output: string = nothing<string>().or(constant(null));

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeNull();
            });
        });

        describe('when the "fallback" may return null', () => {
            it('must be assigned to the fallback return type', () => {
                const output: number | null = nothing<number>().or(constant<number | null>(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number'.
                const output: number = nothing<number>().or(constant<number | null>(0));

                expect(output).toBe(0);
            });
        });

        /* eslint-disable @typescript-eslint/no-confusing-void-expression -- testing the method signature */
        describe('when the "fallback" is undefined', () => {
            it('returns undefined', () => {
                const output: undefined = nil<string>().or(undefined);

                expect(output).toBeUndefined();
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'undefined' is not assignable to type 'string'.
                const output: string = nil<string>().or(undefined);

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeUndefined();
            });
        });

        describe('when the "fallback" returns undefined', () => {
            it('returns undefined', () => {
                const output: undefined = nil<string>().or(constant(undefined));

                expect(output).toBeUndefined();
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'undefined' is not assignable to type 'string'.
                const output: string = nil<string>().or(constant(undefined));

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeUndefined();
            });
        });
        /* eslint-enable @typescript-eslint/no-confusing-void-expression */

        describe('when the "fallback" may return undefined', () => {
            it('must be assigned to the fallback return type', () => {
                const output: number | undefined = nil<number>().or(constant<number | undefined>(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number'.
                const output: number = nil<number>().or(constant<number | undefined>(0));

                expect(output).toBe(0);
            });
        });
    });

    describe('through', () => {
        let value: number;

        function assignOne(): void {
            value = 1;
        }

        beforeEach(() => {
            value = 0;
        });

        it('does not run the given procedure', () => {
            expect(value).toBe(0);
            expect(nothing<number>().through(assignOne)).toBe(nothing());
            expect(value).toBe(0);
        });

        it('can be assigned to Maybe', () => {
            const output: Maybe<number> = nothing<number>().through(assignOne);

            expect(output).toBe(nothing());
        });

        it('cannot be assigned to Just', () => {
            // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
            const output: Just<number> = nothing<number>().through(assignOne);

            expect(output).toBe(nothing());
        });

        it('returns Nothing', () => {
            const output: Nothing<number> = nothing<number>().through(assignOne);

            expect(output).toBe(nothing());
        });
    });
});
/* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */

/**
 * A return type that a consumer declares with the exported {@linkcode AsNothing} type.
 */
function declaredNothing(input: Nothing<number> | string): AsNothing<Nothing<number> | string> | null {
    return isNothing(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotNothing} type.
 */
function declaredNotNothing(input: Nothing<number> | string): AsNotNothing<Nothing<number> | string> | null {
    return isNotNothing(input) ? input : null;
}

describe('type AsNothing', () => {
    it('is the type of a value that passes the `isNothing()` guard', () => {
        const value: Nothing<number> = nothing<number>();
        const output: Nothing<number> | null = declaredNothing(value);

        expect(output).toBe(value);
        expect(declaredNothing('a')).toBeNull();
    });
});

describe('type AsNotNothing', () => {
    it('is the type of a value that passes the `isNotNothing()` guard', () => {
        const output: string | null = declaredNotNothing('a');

        expect(output).toBe('a');
        expect(declaredNotNothing(nothing<number>())).toBeNull();
    });
});
