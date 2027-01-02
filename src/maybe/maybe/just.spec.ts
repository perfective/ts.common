/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- tests of assignments that TS rejects */
import { beforeEach, describe, expect, it } from '@jest/globals';

import { panic } from '../../error/panic/panic';
import { constant } from '../../function/function/nullary';
import { Unary } from '../../function/function/unary';
import { decimal } from '../../number/number/base';
import { isGreaterThan, isLessThan } from '../../number/number/order';
import {
    hasAbsentProperty,
    hasDefinedProperty,
    hasNotNullProperty,
    hasNullProperty,
    hasPresentProperty,
    hasUndefinedProperty,
    ObjectWithPresent,
} from '../../object/property/property';
import { isPresent, Present } from '../../value/value';

import {
    AsJust,
    AsNotJust,
    isJust,
    isNotJust,
    isNotMaybe,
    Just,
    just,
    justFrom,
    JustPicked,
    Maybe,
    nil,
    Nothing,
    nothing,
} from './maybe';
import {
    absentNumber,
    Boxed,
    justDecimalOutput,
    maybeDecimalOutput,
    nilDecimalOutput,
    nothingDecimalOutput,
    strictDecimalOutput,
    unsafe,
    unsafeDecimalOutput,
} from './maybe.mock';
import { TypeGuardCheck, typeGuardCheck } from './type-guard-check.mock';

interface IdentifiedScores {
    [name: string]: number;
    id: number;
}

function maybeId<T extends { id: number; }>(input: Just<T>): Maybe<Present<T['id']>> {
    return input.pick('id');
}

function pickedId<T extends { id?: unknown; }>(input: Just<T>): JustPicked<T, 'id'> {
    return input.pick('id');
}

function picked<T, K extends keyof T>(input: Just<T>, property: K): JustPicked<T, K> {
    return input.pick(property);
}

// eslint-disable-next-line @typescript-eslint/no-restricted-types -- any object can be a container
function onlyNothing(input: object): unknown {
    if (isNotJust(input) && !isNotMaybe(input)) {
        // @ts-expect-error -- TS2322: the input can be a `Nothing`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- TSC can assign an `any` content to each type
function nothingOfAny(input: Just<any> | Nothing<any>): Nothing<unknown> | null {
    if (isJust(input)) {
        return null;
    }
    // @ts-expect-error -- TS2322: the input can be a `Nothing`.
    const unreachable: never = input;
    return unreachable;
}

describe(just, () => {
    it('can be assigned to Maybe<T>', () => {
        const output: Maybe<number> = just(0);

        expect(output).toStrictEqual(just(0));
    });

    it('cannot be assigned to Nothing<T>', () => {
        // @ts-expect-error -- TS2322: Type 'Just<number>' is not assignable to type 'Nothing<number>'.
        const output: Nothing<number> = just(0);

        expect(output).toStrictEqual(just(0));
    });

    describe('when instantiated with null', () => {
        it('throws an error', () => {
            // @ts-expect-error -- TS2345: Argument of type 'null' is not assignable to parameter of type 'never'.
            expect(() => just(null)).toThrow(new TypeError('The value of `Just` must not be `null`'));
        });
    });

    describe('when instantiated with undefined', () => {
        it('throws an error', () => {
            // @ts-expect-error -- TS2345: Argument of type 'undefined' is not assignable to parameter of type 'never'.
            expect(() => just(undefined)).toThrow(new TypeError('The value of `Just` must not be `undefined`'));
        });
    });
});

describe(justFrom, () => {
    describe('justFrom(map)', () => {
        it('creates a function to pass a `value` into a given `map` callback and return the result as a `Just`', () => {
            const justIsPresent = justFrom(isPresent);
            const output: Just<boolean> = justIsPresent(null);

            expect(output).toStrictEqual(just(false));
            expect(justIsPresent(0)).toStrictEqual(just(true));
        });

        describe('when the `map` returns an absent value in runtime', () => {
            it('creates a function that throws an error', () => {
                // @ts-expect-error -- TS2769: No overload matches this call.
                const output = justFrom(absentNumber);

                expect(() => output(null)).toThrow(new TypeError('The value of `Just` must not be `null`'));
                expect(() => output(undefined)).toThrow(new TypeError('The value of `Just` must not be `undefined`'));
            });
        });

        describe('when the `map` requires present input', () => {
            it('returns an unary function that requires present input and returns Just', () => {
                const output: Unary<number, Just<string>> = justFrom(strictDecimalOutput);

                expect(output(0)).toStrictEqual(just('0'));
                // @ts-expect-error -- TS2345: Argument of type 'null' is not assignable to parameter of type 'number'.
                expect(() => output(null)).toThrow(TypeError);
            });
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isJust} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringJust<T>(input: Maybe<string> | T): Just<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isJust(input) ? input : null;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isJust} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedJust(input: Maybe<string> | Tagged): Just<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isJust(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isJust} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfJust<T>(input: Maybe<string> | T): unknown {
    return isJust(input) ? input.value : null;
}

/**
 * TSC must not assume that the content type is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function textOfJust<T>(input: Maybe<string> | T): string | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isJust(input) ? input.value : null;
}

interface Circle {
    readonly type: 'circle';
}

/**
 * TSC must not exclude a {@linkcode Circle}, because its `type` is a literal.
 */
function circleJust(input: Circle | Maybe<string>): Just<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Circle` value is unknown.
    return isJust(input) ? input : null;
}

function textIsJust(input: Maybe<number>): Just<string> | null {
    return isJust(input) ? input.to(String) : null;
}

function unknownJust(input: unknown): Just<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isJust(input) ? input : null;
}

function otherThanJust(input: Just<number> | string): string | null {
    return isJust(input) ? null : input;
}

function eitherOfJust<T, U>(input: Just<T> | Just<U>): Just<T> | Just<U> | null {
    return isJust(input) ? input : null;
}

function genericJust<T>(input: Just<T> | Nothing<T>): Just<T> | null {
    return isJust(input) ? input : null;
}

describe(isJust, () => {
    describe('when the input is a union of a `Just` and a `Nothing` of a type parameter', () => {
        it('narrows the input to a `Just`', () => {
            const input = just(1);

            expect(genericJust(input)).toBe(input);
            expect(genericJust(nothing())).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = just(1);

            expect(unknownJust(input)).toBe(input);
            expect(unknownJust('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Just` and a primitive', () => {
        it('excludes the `Just` from the type in the false branch', () => {
            expect(otherThanJust('other')).toBe('other');
            expect(otherThanJust(just(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Just` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = just(1);

            expect(eitherOfJust(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Just`', () => {
            expect(textIsJust(just(1))).toStrictEqual(just('1'));
            expect(textIsJust(nothing())).toBeNull();
        });
    });

    describe('when an object type of the input has a literal `type` property', () => {
        it('keeps the object type', () => {
            const input = Object.assign(just(1), { type: 'circle' as const });

            expect(circleJust(input)).toBe(input);
            expect(circleJust({ type: 'circle' })).toBeNull();
        });
    });

    describe('when the content type of the input is `any`', () => {
        it('keeps the `Nothing` in the type in the false branch', () => {
            const input = nothing();

            expect(nothingOfAny(input)).toBe(input);
            expect(nothingOfAny(just(0))).toBeNull();
        });
    });

    describe('when given a `Just`', () => {
        it('returns true', () => {
            expect(isJust(just(0))).toBe(true);
        });
    });

    describe('when given a `Nothing`', () => {
        it('returns false', () => {
            expect(isJust(nothing())).toBe(false);
            expect(isJust(nil())).toBe(false);
        });
    });

    describe('when given not a `Maybe`', () => {
        it('returns false', () => {
            expect(isJust(0)).toBe(false);
            expect(isJust(null)).toBe(false);
            expect(isJust(undefined)).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Maybe` and keeps its content type', () => {
            const input: Maybe<number>[] = [just(0), nothing<number>()];
            const output: Just<number>[] = input.filter(isJust);

            expect(output).toStrictEqual([just(0)]);
        });

        it('does not claim the same content type for a union of `Maybe` types', () => {
            const input: (Maybe<number> | Maybe<string>)[] = [just(0), just('0'), nothing<number>()];
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const output: Just<number>[] = input.filter(value => isJust(value));

            expect(output).toStrictEqual([just(0), just('0')]);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = just(0);

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isJust<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = just(0);

            expect(stringJust(input)).toBe(input);
            expect(stringJust(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Maybe<string> | object)[] = [just(0)];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Just<string>[] = input.filter(value => isJust(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Just<number> | Just<string> | boolean)[] = [
                just(0),
                just('0'),
                true,
            ];
            const output: (Just<number> | Just<string>)[] = input.filter(value => isJust(value));

            expect(output).toStrictEqual([just(0), just('0')]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(just(0), { tag: 'id' });

            expect(taggedJust(input)).toBe(input);
            expect(taggedJust({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfJust(just(0))).toBe(0);
            expect(contentOfJust('other')).toBeNull();
            expect(textOfJust(just(0))).toBe(0);
        });
    });
});

/**
 * Uses a given `input` after the {@linkcode isNotJust} check, so TSC must not narrow it to `never`.
 */
function incrementedJust(input: Maybe<number>): Maybe<number> | null {
    if (isNotJust(input)) {
        return null;
    }
    return input.to(number => number + 1);
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotJust} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotJust(input: Maybe<string> | Tagged): Maybe<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotJust(input) ? null : input;
}

function textIsNotJust(input: Maybe<number>): Nothing<string> | null {
    return isNotJust(input) ? input.to(String) : null;
}

function neverUnlessNotJust(input: unknown): null {
    if (isNotJust(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Just`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotJust(input: Just<number> | string): string | null {
    return isNotJust(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotJust<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotJust(input) ? input : null;
}

function tagOfNotJust(input: Just<number> | Tagged): string | null {
    return isNotJust(input) ? input.tag : null;
}

function otherThanNotJust<T, U>(input: Just<T> | Just<U>): Just<T> | Just<U> | null {
    return isNotJust(input) ? null : input;
}

function genericNothing<T>(input: Just<T> | Nothing<T>): Nothing<T> | null {
    return isNotJust(input) ? input : null;
}

describe(isNotJust, () => {
    describe('when the input is a union of a `Just` and a `Nothing` of a type parameter', () => {
        it('narrows the input to a `Nothing`', () => {
            const input = nothing();

            expect(genericNothing(input)).toBe(input);
            expect(genericNothing(just(1))).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotJust('other')).toBe('other');
            expect(neverUnlessNotJust(just(1))).toBeNull();
        });
    });

    describe('when the input is a union of a `Just` and another type', () => {
        it('excludes only the `Just` from the type', () => {
            expect(primitiveNotJust('other')).toBe('other');
            expect(primitiveNotJust(just(1))).toBeNull();
            expect(tagOfNotJust({ tag: 'a' })).toBe('a');
            expect(tagOfNotJust(just(1))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotJust(1)).toBe(1);
            expect(genericNotJust(just(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Just` types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input = just(1);

            expect(otherThanNotJust(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Nothing`', () => {
            expect(textIsNotJust(nothing())).toStrictEqual(nothing());
            expect(textIsNotJust(just(1))).toBeNull();
        });
    });

    describe('when the input can still be a `Maybe`', () => {
        it('does not narrow the input to `never`', () => {
            const input = nothing();

            expect(onlyNothing(input)).toBe(input);
        });
    });

    describe('when given a `Just`', () => {
        it('returns false', () => {
            expect(isNotJust(just(0))).toBe(false);
        });
    });

    describe('when given a `Nothing`', () => {
        it('returns true', () => {
            expect(isNotJust(nothing())).toBe(true);
            expect(isNotJust(nil())).toBe(true);
        });
    });

    describe('when given not a `Maybe`', () => {
        it('returns true', () => {
            expect(isNotJust(0)).toBe(true);
            expect(isNotJust(null)).toBe(true);
            expect(isNotJust(undefined)).toBe(true);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Maybe` to a `Nothing` and keeps its content type', () => {
            const input: Maybe<number>[] = [just(0), nothing<number>()];
            const output: Nothing<number>[] = input.filter(isNotJust);

            expect(output).toStrictEqual([nothing<number>()]);
        });

        it('does not exclude a `Just` from a `Maybe` in the false branch', () => {
            expect(incrementedJust(just(0))).toStrictEqual(just(0).to(number => number + 1));
            expect(incrementedJust(nothing<number>())).toBeNull();
        });

        it('excludes only a `Just` from a union with other types', () => {
            const input: (Just<number> | string)[] = [just(0), '0'];
            const output: string[] = input.filter(value => isNotJust(value));

            expect(output).toStrictEqual(['0']);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = Object.assign(just(0), { tag: 'id' });

            expect(taggedUnlessNotJust(input)).toBe(input);
            expect(taggedUnlessNotJust({ tag: 'id' })).toBeNull();
        });
    });
});

describe(Just, () => {
    describe('value', () => {
        it('is a required property and can be assigned to the value type', () => {
            const value: number = just(0).value;

            expect(value).toBe(0);
        });
    });

    describe('onto', () => {
        describe('when the "flatMap" function returns Maybe', () => {
            it('returns the next value as Maybe', () => {
                const output: Maybe<string> = just(0).onto(maybeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<string>' is not assignable to type 'Just<string>'.
                const output: Just<string> = just(0).onto(maybeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<string>' is not assignable to type 'Nothing<string>'.
                const output: Nothing<string> = just(0).onto(maybeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "flatMap" function returns Just', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).onto(justDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('returns the next value as Just', () => {
                const output: Just<string> = just(0).onto(justDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just<string>' is not assignable to type 'Nothing<string>'.
                const output: Nothing<string> = just(0).onto(justDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "flatMap" function returns Nothing(null)', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing<string>' is not assignable to type 'Just<string>'.
                const output: Just<string> = just(0).onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });

            it('returns nil as Nothing', () => {
                const output: Nothing<string> = just(0).onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });
        });

        describe('when the "flatMap" function returns Nothing(undefined)', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).onto(nothingDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = just(0).onto(nothingDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('returns nothing as Nothing', () => {
                const output: Nothing<string> = just(0).onto(nothingDecimalOutput);

                expect(output).toBe(nothing());
            });
        });
    });

    describe('to', () => {
        describe('when the "map" function returns an unknown value', () => {
            it('must be assigned to Maybe<unknown>', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<unknown>' is not assignable to type 'Just<unknown>'.
                const output: Just<unknown> = just(0).to((): unknown => null);

                expect(output).toBe(nil());
            });
        });

        describe('when the "map" function may return a present or absent value', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).to(unsafeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = just(0).to(unsafeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = just(0).to(unsafeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "map" function returns a present value', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).to(strictDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('returns the next value as Just', () => {
                const output: Just<string> = just(0).to(strictDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<string> = just(0).to(strictDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "map" function returns null', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).to<string>(constant(null));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = just(0).to<string>(constant(null));

                expect(output).toBe(nil());
            });

            it('returns nil as Nothing', () => {
                const output: Nothing<string> = just(0).to<string>(constant(null));

                expect(output).toBe(nil());
            });
        });

        describe('when the "map" function returns undefined', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<string> = just(0).to<string>(constant(undefined));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Nothing' is not assignable to type 'Just'.
                const output: Just<string> = just(0).to<string>(constant(undefined));

                expect(output).toBe(nothing());
            });

            it('returns nothing as Nothing', () => {
                const output: Nothing<string> = just(0).to<string>(constant(undefined));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('into', () => {
        it('accepts a `reduce` function with a non-nullable and non-optional value argument', () => {
            const output: string = just(0).into(strictDecimalOutput);

            expect(output).toBe('0');
        });

        it('returns the result of the given `reduce` callback applied to the value of Just', () => {
            expect(just(0).into(strictDecimalOutput)).toBe('0');
        });

        it('can be used to return Maybe', () => {
            const output: Just<string> = just(0).into(justDecimalOutput);

            expect(output).toStrictEqual(just('0'));
        });
    });

    describe('pick', () => {
        it('is a shortcut of the Just.to()', () => {
            const input: Just<Boxed<TypeGuardCheck>> = just<Boxed<TypeGuardCheck>>({ value: typeGuardCheck });

            expect(input.pick('value').pick('required'))
                .toStrictEqual(input.to(i => i.value).to(i => i.required));
        });

        describe('when the type of the property is unknown', () => {
            it('must be assigned to Maybe<T>', () => {
                const input = just<{ value: unknown; }>({ value: null });
                // @ts-expect-error -- TS2322: Type 'Maybe<{}>' is not assignable to type 'Just<unknown>'.
                const output: Just<unknown> = input.pick('value');

                expect(output).toBe(nil());
            });
        });

        describe('when the property is required', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(typeGuardCheck).pick('required');

                expect(output).toStrictEqual(just(Math.PI));
            });

            it('returns the value of the property as Just', () => {
                const output: Just<number> = just(typeGuardCheck).pick('required');

                expect(output).toStrictEqual(just(Math.PI));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(typeGuardCheck).pick('required');

                expect(output).toStrictEqual(just(Math.PI));
            });
        });

        describe('when the property can be absent', () => {
            it('returns Maybe the value of the property', () => {
                const output: Maybe<number> = just(typeGuardCheck).pick('possible');

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = just(typeGuardCheck).pick('possible');

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Nothing<number>'.
                const output: Nothing<number> = just(typeGuardCheck).pick('possible');

                expect(output).toBe(nil());
            });
        });

        describe('when the array index is missing', () => {
            it('returns Maybe the value', () => {
                const input: Just<number[]> = just<number[]>([1]);
                const output: Maybe<number> = input.pick(3);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                const input: Just<number[]> = just<number[]>([1]);
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick(3);

                expect(output).toBe(nothing());
            });
        });

        describe('when the array index is present', () => {
            it('returns Maybe the value', () => {
                const input: Just<number[]> = just<number[]>([1]);
                const output: Maybe<number> = input.pick(0);

                expect(output).toStrictEqual(just(1));
            });

            it('cannot be assigned to Just', () => {
                const input: Just<number[]> = just<number[]>([1]);
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick(0);

                expect(output).toStrictEqual(just(1));
            });
        });

        describe('when the dictionary key is missing', () => {
            it('returns Maybe the value', () => {
                const input: Just<Record<string, number>> = just<Record<string, number>>({});
                const output: Maybe<number> = input.pick('absent');

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                const input: Just<Record<string, number>> = just<Record<string, number>>({});
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick('absent');

                expect(output).toBe(nothing());
            });
        });

        describe('when the dictionary key is present', () => {
            it('returns Maybe the value', () => {
                const input: Just<Record<string, number>> = just<Record<string, number>>({ present: 1 });
                const output: Maybe<number> = input.pick('present');

                expect(output).toStrictEqual(just(1));
            });

            it('cannot be assigned to Just', () => {
                const input: Just<Record<string, number>> = just<Record<string, number>>({ present: 1 });
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick('present');

                expect(output).toStrictEqual(just(1));
            });
        });

        describe('when the template literal key is missing', () => {
            it('returns Maybe the value', () => {
                const input: Just<Record<`data-${string}`, number>> = just<Record<`data-${string}`, number>>({});
                const output: Maybe<number> = input.pick('data-id');

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                const input: Just<Record<`data-${string}`, number>> = just<Record<`data-${string}`, number>>({});
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick('data-id');

                expect(output).toBe(nothing());
            });
        });

        describe('when the string index is missing', () => {
            it('returns Maybe the value', () => {
                const input: Just<string> = just<string>('abc');
                const output: Maybe<string> = input.pick(3);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                const input: Just<string> = just<string>('abc');
                // @ts-expect-error -- TS2322: Type 'Maybe<string>' is not assignable to type 'Just<string>'.
                const output: Just<string> = input.pick(3);

                expect(output).toBe(nothing());
            });
        });

        describe('when the array property is declared', () => {
            it('returns the value as Just', () => {
                const input: Just<number[]> = just<number[]>([1]);
                const output: Just<number> = input.pick('length');

                expect(output).toStrictEqual(just(1));
            });
        });

        describe('when the tuple position is declared', () => {
            it('returns the value as Just', () => {
                const input: Just<[number, string]> = just<[number, string]>([1, 'a']);
                const output: Just<number> = input.pick(0);

                expect(output).toStrictEqual(just(1));
            });
        });

        describe('when the tuple position is a rest element', () => {
            it('returns Maybe the value', () => {
                const input: Just<[number, ...number[]]> = just<[number, ...number[]]>([1]);
                const output: Maybe<number> = input.pick(1);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                const input: Just<[number, ...number[]]> = just<[number, ...number[]]>([1]);
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick(1);

                expect(output).toBe(nothing());
            });
        });

        describe('when the required property is declared next to an index signature', () => {
            it('returns the value as Just', () => {
                const input: Just<IdentifiedScores> = just<IdentifiedScores>({ id: 1 });
                const output: Just<number> = input.pick('id');

                expect(output).toStrictEqual(just(1));
            });
        });

        describe('when the key is allowed only by the index signature next to a required property', () => {
            it('returns Maybe the value', () => {
                const input: Just<IdentifiedScores> = just<IdentifiedScores>({ id: 1 });
                const output: Maybe<number> = input.pick('absent');

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                const input: Just<IdentifiedScores> = just<IdentifiedScores>({ id: 1 });
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = input.pick('absent');

                expect(output).toBe(nothing());
            });
        });

        describe('when the type of the value is generic', () => {
            it('can be assigned to Maybe', () => {
                expect(maybeId(just({ id: 1 }))).toStrictEqual(just(1));
            });
        });

        describe('when a generic function returns JustPicked', () => {
            it('returns Just for a required property', () => {
                const output: Just<number> = pickedId(just({ id: 1 }));

                expect(output).toStrictEqual(just(1));
            });

            it('returns Maybe for an optional property', () => {
                const output: Maybe<number> = pickedId(just<{ id?: number; }>({}));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just for an optional property', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = pickedId(just<{ id?: number; }>({}));

                expect(output).toBe(nothing());
            });

            it('returns Just for a declared key', () => {
                const output: Just<number> = picked(just([1]), 'length');

                expect(output).toStrictEqual(just(1));
            });

            it('returns Maybe for a key of an index signature', () => {
                const output: Maybe<number> = picked(just([1]), 3);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just for a key of an index signature', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
                const output: Just<number> = picked(just([1]), 3);

                expect(output).toBe(nothing());
            });
        });
    });

    describe('that', () => {
        describe('when the "filter" returns true', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).that(isLessThan(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = just(0).that(isLessThan(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).that(isLessThan(2.71));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "filter" returns false', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).that(isGreaterThan(2.71));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = just(0).that(isGreaterThan(2.71));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).that(isGreaterThan(2.71));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('which', () => {
        const input: Just<TypeGuardCheck> = just(typeGuardCheck);

        it('combines checked properties', () => {
            const intermediate: Maybe<ObjectWithPresent<TypeGuardCheck, 'maybe'>> = input
                .which(hasPresentProperty('maybe'));
            const output: Maybe<ObjectWithPresent<TypeGuardCheck, 'maybe' | 'nullable'>> = intermediate
                .which(hasNotNullProperty('nullable'));

            expect(
                output.to(v => `${decimal(v.maybe)}:${decimal(v.nullable)}`),
            ).toStrictEqual(
                input
                    .which(hasPresentProperty('maybe', 'nullable'))
                    .to(v => `${decimal(v.maybe)}:${decimal(v.nullable)}`),
            );
        });

        describe('when the "filter" type guard is true', () => {
            it('returns Just', () => {
                /* eslint-disable jest/max-expects -- check all test properties */
                expect(input.which(hasDefinedProperty('required'))).toStrictEqual(input);
                expect(input.which(hasUndefinedProperty('optional'))).toStrictEqual(input);
                expect(input.which(hasNotNullProperty('nullable'))).toStrictEqual(input);
                expect(input.which(hasNullProperty('possible'))).toStrictEqual(input);
                expect(input.which(hasPresentProperty('maybe'))).toStrictEqual(input);
                expect(input.which(hasAbsentProperty('option'))).toStrictEqual(input);
                /* eslint-enable jest/max-expects */
            });

            it('must be assigned to Maybe', () => {
                const output: Maybe<ObjectWithPresent<TypeGuardCheck, 'maybe'>> = input
                    .which(hasPresentProperty('maybe'));

                expect(output).toStrictEqual(input);
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithPresent<TypeGuardCheck<number>, "required">>'
                //  is not assignable to type 'Just<ObjectWithPresent<TypeGuardCheck<number>, "required">>'.
                const output: Just<ObjectWithPresent<TypeGuardCheck, 'required'>> = input
                    .which(hasPresentProperty('required'));

                expect(output).toStrictEqual(input);
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithPresent<TypeGuardCheck<number>, "nullable">>'
                //  is not assignable to type 'Nothing<ObjectWithPresent<TypeGuardCheck<number>, "nullable">>'.
                const output: Nothing<ObjectWithPresent<TypeGuardCheck, 'nullable'>> = input
                    .which(hasPresentProperty('nullable'));

                expect(output).toStrictEqual(input);
            });
        });

        describe('when the "filter" type guard is false', () => {
            it('returns Nothing', () => {
                /* eslint-disable jest/max-expects -- check all test properties */
                expect(input.which(hasUndefinedProperty('required'))).toBe(nothing());
                expect(input.which(hasDefinedProperty('optional'))).toBe(nothing());
                expect(input.which(hasNullProperty('nullable'))).toBe(nothing());
                expect(input.which(hasNotNullProperty('possible'))).toBe(nothing());
                expect(input.which(hasAbsentProperty('maybe'))).toBe(nothing());
                expect(input.which(hasPresentProperty('option'))).toBe(nothing());
                /* eslint-enable jest/max-expects */
            });

            it('must be assigned to Maybe', () => {
                const output: Maybe<ObjectWithPresent<TypeGuardCheck, 'optional'>> = input
                    .which(hasPresentProperty('optional'));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithPresent<TypeGuardCheck<number>, "option">>'
                //  is not assignable to type 'Just<ObjectWithPresent<TypeGuardCheck<number>, "option">>'.
                const output: Just<ObjectWithPresent<TypeGuardCheck, 'option'>> = input
                    .which(hasPresentProperty('option'));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithPresent<TypeGuardCheck<number>, "possible">>'
                //  is not assignable to type 'Nothing<ObjectWithPresent<TypeGuardCheck<number>, "possible">>'.
                const output: Nothing<ObjectWithPresent<TypeGuardCheck, 'possible'>> = input
                    .which(hasPresentProperty('possible'));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('when', () => {
        describe('when the "condition" is true', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).when(constant(true));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = just(0).when(constant(true));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).when(constant(true));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "condition" is false', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).when(constant(false));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = just(0).when(constant(false));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).when(constant(false));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('otherwise', () => {
        describe('when the "fallback" may be an absent value', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(unsafe(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(unsafe(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(unsafe(2.71));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" is a present value', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(2.71);

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(2.71);

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(2.71);

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" returns a present value', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(constant(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(constant(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(constant(2.71));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" is null', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(null);

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(null);

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(null);

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" returns null', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(constant(null));

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(constant(null));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(constant(null));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" is undefined', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(undefined);

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(undefined);

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(undefined);

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" returns undefined', () => {
            it('returns Just (itself)', () => {
                const output: Just<number> = just(0).otherwise(constant(undefined));

                expect(output).toStrictEqual(just(0));
            });

            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = just(0).otherwise(constant(undefined));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = just(0).otherwise(constant(undefined));

                expect(output).toStrictEqual(just(0));
            });
        });

        it('does not throw an error', () => {
            expect(() => just(0).otherwise(panic('Value is absent')))
                .not.toThrow('Value is absent');
        });
    });

    describe('or', () => {
        it('is a shortcut of Maybe.otherwise().value', () => {
            expect(just(0).or(2.71))
                .toStrictEqual(just(0).otherwise(2.71).value);
            expect(just(0).or(constant(2.71)))
                .toStrictEqual(just(0).otherwise(constant(2.71)).value);
        });

        it('does not throw an error', () => {
            expect(() => just(0).or(panic('Value is not present')))
                .not.toThrow('Value is not present');
        });

        describe('when the "fallback" is a present value', () => {
            it('returns the original value', () => {
                const output: number = just(0).or(2.71);

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" returns a present value', () => {
            it('returns the original value', () => {
                const output: number = just(0).or(constant(2.71));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" is null', () => {
            it('returns the original value', () => {
                const output: number = just(0).or(null);

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" returns null', () => {
            it('returns the original value', () => {
                const output: number = just(0).or(constant(null));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" is undefined', () => {
            it('returns the original value', () => {
                const output: number = just(0).or(undefined);

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" returns undefined', () => {
            it('returns the original value', () => {
                const output: number = just(0).or(constant(undefined));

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

        it('runs the given procedure and keeps original value', () => {
            expect(value).toBe(0);
            expect(just(value).through(assignOne)).toStrictEqual(just(0));
            expect(value).toBe(1);
        });

        it('can be assigned to Maybe', () => {
            const output: Maybe<number> = just(value).through(assignOne);

            expect(output).toStrictEqual(just(0));
        });

        it('returns Just', () => {
            const output: Just<number> = just(value).through(assignOne);

            expect(output).toStrictEqual(just(0));
        });

        it('cannot be assigned to Nothing', () => {
            // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
            const output: Nothing<number> = just(value).through(assignOne);

            expect(output).toStrictEqual(just(0));
        });
    });
});
/* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */

/**
 * A return type that a consumer declares with the exported {@linkcode AsJust} type.
 */
function declaredJust(input: Just<number> | string): AsJust<Just<number> | string> | null {
    return isJust(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotJust} type.
 */
function declaredNotJust(input: Just<number> | string): AsNotJust<Just<number> | string> | null {
    return isNotJust(input) ? input : null;
}

describe('type AsJust', () => {
    it('is the type of a value that passes the `isJust()` guard', () => {
        const value: Just<number> = just(1);
        const output: Just<number> | null = declaredJust(value);

        expect(output).toBe(value);
        expect(declaredJust('a')).toBeNull();
    });
});

describe('type AsNotJust', () => {
    it('is the type of a value that passes the `isNotJust()` guard', () => {
        const output: string | null = declaredNotJust('a');

        expect(output).toBe('a');
        expect(declaredNotJust(just(1))).toBeNull();
    });
});
