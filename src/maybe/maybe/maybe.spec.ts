/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- tests of assignments that TS rejects */
import { beforeEach, describe, expect, it } from '@jest/globals';

import { constant } from '../../function/function/nullary';
import { same, Unary } from '../../function/function/unary';
import { isGreaterThan, isLessThan } from '../../number/number/order';
import { hasAbsentProperty, hasPresentProperty, ObjectWithAbsent } from '../../object/property/property';

import {
    AsMaybe,
    AsNotMaybe,
    isMaybe,
    isNotMaybe,
    Just,
    just,
    Maybe,
    maybe,
    maybeFrom,
    nil,
    Nothing,
    nothing,
} from './maybe';
import {
    absentNumber,
    justDecimalOutput,
    maybeDecimalOutput,
    nilDecimalOutput,
    nothingDecimalOutput,
    nullableNumber,
    optionalNumber,
    safeDecimalOutput,
    splitComma,
    strictDecimalOutput,
    strictDecimalSplitComma,
    unsafe,
    unsafeDecimalOutput,
    unsafeNumber,
} from './maybe.mock';
import { typeGuardCheck } from './type-guard-check.mock';

function maybeSplit(value: string | null | undefined): Maybe<string[]> {
    return maybe(value).to(v => v.split('.'));
}

function nullOutput(_input: number): null {
    return null;
}

function keysOfTagged(input: Maybe<number> | Tagged): (keyof Tagged)[] {
    return isNotMaybe(input) ? Object.keys(input) as (keyof typeof input)[] : [];
}

function keysOfTaggedCopy(input: Maybe<number> | Tagged): (keyof Tagged)[] {
    if (isNotMaybe(input)) {
        const copy = { ...input };
        return Object.keys(copy) as (keyof typeof copy)[];
    }
    return [];
}

describe(maybe, () => {
    describe('when the value may be present or absent', () => {
        it('must be assigned to Maybe<T>', () => {
            const output: Maybe<number> = maybe(unsafeNumber(0));

            expect(output).toStrictEqual(just(0));
        });

        it('cannot be assigned to Just<T>', () => {
            // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Just<number>'.
            const output: Just<number> = maybe(unsafeNumber(0));

            expect(output).toStrictEqual(just(0));
        });

        it('cannot be assigned to Nothing<T>', () => {
            // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Nothing<number>'.
            const outputNull: Nothing<number> = maybe(unsafeNumber(null));

            // @ts-expect-error -- TS2322: Type 'Maybe ' is not assignable to type 'Nothing '.
            const outputUndefined: Nothing<number> = maybe(unsafeNumber(undefined));

            expect(outputNull).toStrictEqual(nil());
            expect(outputUndefined).toStrictEqual(nothing());
        });
    });

    describe('when the value is present', () => {
        it('creates Just<T>', () => {
            expect(maybe(unsafeNumber(0)))
                .toStrictEqual(just(0));
        });

        it('must be assigned to Just<T>', () => {
            const output: Just<number> = maybe(0);

            expect(output).toStrictEqual(just(0));
            expect(output).toBeInstanceOf(Just);
            expect(output).toBeInstanceOf(Maybe);
        });
    });

    describe('when the value is null', () => {
        it('returns the memoized "nil" Nothing<T>', () => {
            expect(maybe(unsafeNumber(null)))
                .toBe(nil());
        });

        it('must be assigned to Nothing<T>', () => {
            const output: Nothing<number> = maybe(null);

            expect(output).toBe(nil());
            expect(output).toBeInstanceOf(Nothing);
            expect(output).toBeInstanceOf(Maybe);
        });
    });

    describe('when the value is undefined', () => {
        it('returns the memoized "nothing" Nothing<T>', () => {
            expect(maybe(unsafeNumber(undefined)))
                .toBe(nothing());
        });

        it('must be assigned to Nothing<T>', () => {
            const output: Nothing<number> = maybe(undefined);

            expect(output).toBe(nothing());
            expect(output).toBeInstanceOf(Nothing);
            expect(output).toBeInstanceOf(Maybe);
        });
    });

    describe('when the type of the value is unknown', () => {
        it('must be assigned to Maybe<unknown>', () => {
            const outputPresent: Maybe<unknown> = maybe(unsafe<unknown>(0));
            const outputNull: Maybe<unknown> = maybe(unsafe<unknown>(null));

            expect(outputPresent).toStrictEqual(just(0));
            expect(outputNull).toBe(nil());
        });

        it('cannot be assigned to Just<unknown>', () => {
            // @ts-expect-error -- TS2322: Type 'Maybe<unknown>' is not assignable to type 'Just<unknown>'.
            const output: Just<unknown> = maybe(unsafe<unknown>(null));

            expect(output).toBe(nil());
        });
    });
});

describe(maybeFrom, () => {
    describe('maybeFrom(map)', () => {
        describe('when the "map" function returns an unknown output', () => {
            it('creates an unary function that returns Maybe', () => {
                const input: Unary<number, unknown> = nullOutput;
                // @ts-expect-error -- TS2322: Type 'Maybe<unknown>' is not assignable to type 'Just<unknown>'.
                const output: Unary<number, Just<unknown>> = maybeFrom(input);

                expect(output(0)).toBe(nil());
            });
        });

        describe('when the "map" function requires present input and returns present output', () => {
            it('returns an unary function that returns Just', () => {
                const output: Unary<number, Just<string>> = maybeFrom(strictDecimalOutput);

                expect(output(Math.PI)).toStrictEqual(just('3.141592653589793'));
            });
        });

        describe('when the "map" function accepts present or absent value and returns present output', () => {
            it('creates an unary function that returns Just', () => {
                const output: Unary<number | null | undefined, Just<string>> = maybeFrom(safeDecimalOutput);

                expect(output(Math.PI)).toStrictEqual(just('3.141592653589793'));
                expect(output(null)).toStrictEqual(just('null'));
                expect(output(undefined)).toStrictEqual(just('undefined'));
            });
        });

        describe('when the "map" function accepts present or absent value and returns absent output', () => {
            it('creates an unary function that returns Nothing', () => {
                const output: Unary<number | null | undefined, Nothing<number>> = maybeFrom(absentNumber);

                expect(output(Math.PI)).toBe(nil());
                expect(output(null)).toBe(nil());
                expect(output(undefined)).toBe(nothing());
            });
        });

        describe('when the "map" function accepts present or absent value and returns present or absent output', () => {
            it('creates an unary function that returns Maybe', () => {
                const output: Unary<number | null | undefined, Maybe<number>> = maybeFrom(unsafeNumber);

                expect(output(0)).toStrictEqual(just(0));
                expect(output(null)).toBe(nil());
                expect(output(undefined)).toBe(nothing());
            });
        });

        describe('when the "map" function requires present input and returns absent output', () => {
            it('creates an unary function that returns Nothing', () => {
                const output: Unary<number, Nothing<string>> = maybeFrom(nullOutput);

                expect(output(0)).toBe(nil());
            });
        });

        describe('when the "map" function requires present input and returns present or absent output', () => {
            it('creates an unary function that returns Maybe', () => {
                const output: Unary<number, Maybe<string>> = maybeFrom(unsafeDecimalOutput);

                expect(output(0)).toStrictEqual(just('0'));
            });

            it('does not accept absent input', () => {
                const output = maybeFrom(unsafeDecimalOutput);

                // @ts-expect-error -- TS2345: Argument of type 'null' is not assignable to parameter of type 'number'.
                expect(() => output(null)).toThrow(TypeError);
            });
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isMaybe} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringMaybe<T>(input: Maybe<string> | T): Maybe<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isMaybe(input) ? input : null;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isMaybe} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedMaybe(input: Maybe<string> | Tagged): Maybe<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isMaybe(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isMaybe} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfMaybe<T>(input: Maybe<string> | T): unknown {
    return isMaybe(input) ? input.value : null;
}

/**
 * TSC must not assume that the content type is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function textOfMaybe<T>(input: Maybe<string> | T): string | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isMaybe(input) ? input.value : null;
}

function unknownMaybe(input: unknown): Maybe<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isMaybe(input) ? input : null;
}

function otherThanMaybe(input: Just<number> | Maybe<number> | Nothing<number> | string): string | null {
    return isMaybe(input) ? null : input;
}

function otherThanJust(input: Just<number> | string): string | null {
    return isMaybe(input) ? null : input;
}

function otherThanNothing(input: Nothing<number> | string): string | null {
    return isMaybe(input) ? null : input;
}

function eitherOfMaybe<T, U>(input: Maybe<T> | Maybe<U>): Maybe<T> | Maybe<U> | null {
    return isMaybe(input) ? input : null;
}

/**
 * The documented alternative to {@linkcode isMaybe} for an object type that is never a {@linkcode Maybe}.
 */
function exactMaybe(input: Maybe<number> | Tagged): Maybe<number> | null {
    return input instanceof Maybe ? input : null;
}

describe(isMaybe, () => {
    describe('when `instanceof` is used instead for a union with another object type', () => {
        it('excludes the other object type', () => {
            const input = just(1);

            expect(exactMaybe(input)).toBe(input);
            expect(exactMaybe({ tag: 'a' })).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = just(1);

            expect(unknownMaybe(input)).toBe(input);
            expect(unknownMaybe('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Maybe` and a primitive', () => {
        it('excludes the `Maybe` from the type in the false branch', () => {
            expect(otherThanMaybe('other')).toBe('other');
            expect(otherThanMaybe(just(1))).toBeNull();
        });

        it('excludes a `Just` and a `Nothing` from the type in the false branch', () => {
            expect(otherThanJust('other')).toBe('other');
            expect(otherThanJust(just(1))).toBeNull();
            expect(otherThanNothing('other')).toBe('other');
            expect(otherThanNothing(nothing())).toBeNull();
        });
    });

    describe('when the input is a union of `Maybe` types with different type parameters', () => {
        it('keeps each type', () => {
            const input: Maybe<number> = just(1);

            expect(eitherOfMaybe(input)).toBe(input);
        });
    });

    describe('when given a `Just`', () => {
        it('returns true', () => {
            expect(isMaybe(just(0))).toBe(true);
        });
    });

    describe('when given a `Nothing`', () => {
        it('returns true', () => {
            expect(isMaybe(nothing())).toBe(true);
            expect(isMaybe(nil())).toBe(true);
        });
    });

    describe('when given not a `Maybe`', () => {
        it('returns false', () => {
            expect(isMaybe(0)).toBe(false);
            expect(isMaybe(null)).toBe(false);
            expect(isMaybe(undefined)).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('keeps the content type', () => {
            const value: Maybe<number> = just(0);
            const input: (Maybe<number> | string)[] = [value, '0'];
            const output: Maybe<number>[] = input.filter(item => isMaybe(item));

            expect(output).toStrictEqual([value]);
        });

        it('keeps each content type of a union', () => {
            const input: (Maybe<number> | Maybe<string>)[] = [just(0), just('0')];
            const output: (Maybe<number> | Maybe<string>)[] = input.filter(item => isMaybe(item));
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const outputNumber: Maybe<number>[] = input.filter(item => isMaybe(item));

            expect(output).toStrictEqual(input);
            expect(outputNumber).toStrictEqual(input);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = just(0);

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isMaybe<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = just(0);

            expect(stringMaybe(input)).toBe(input);
            expect(stringMaybe(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Maybe<string> | object)[] = [just(0)];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Maybe<string>[] = input.filter(value => isMaybe(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Maybe<number> | Maybe<string> | boolean)[] = [
                just(0),
                just('0'),
                true,
            ];
            const output: (Maybe<number> | Maybe<string>)[] = input.filter(value => isMaybe(value));

            expect(output).toStrictEqual([just(0), just('0')]);
        });
    });

    describe('when given a union of a `Just` and a primitive type', () => {
        it('keeps the `Just` type', () => {
            const input: (Just<number> | string)[] = [just(0), '0'];
            const output: Just<number>[] = input.filter(value => isMaybe(value));

            expect(output).toStrictEqual([just(0)]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(just(0), { tag: 'id' });

            expect(taggedMaybe(input)).toBe(input);
            expect(taggedMaybe({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfMaybe(just(0))).toBe(0);
            expect(contentOfMaybe('other')).toBeNull();
            expect(textOfMaybe(just(0))).toBe(0);
        });
    });
});

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotMaybe} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringUnlessNotMaybe<T>(input: Maybe<string> | T): Maybe<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isNotMaybe(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotMaybe} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotMaybe(input: Maybe<string> | Tagged): Maybe<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotMaybe(input) ? null : input;
}

function neverUnlessNotMaybe(input: unknown): null {
    if (isNotMaybe(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Maybe`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotMaybe(input: Just<number> | Maybe<number> | Nothing<number> | string): string | null {
    return isNotMaybe(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotMaybe<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotMaybe(input) ? input : null;
}

function tagOfNotMaybe(input: Maybe<number> | Tagged): string | null {
    return isNotMaybe(input) ? input.tag : null;
}

function otherThanNotMaybe<T, U>(input: Maybe<T> | Maybe<U>): Maybe<T> | Maybe<U> | null {
    return isNotMaybe(input) ? null : input;
}

describe(isNotMaybe, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotMaybe('other')).toBe('other');
            expect(neverUnlessNotMaybe(just(1))).toBeNull();
        });
    });

    describe('when the input is a union of a `Maybe` and another type', () => {
        it('excludes only the `Maybe` from the type', () => {
            expect(primitiveNotMaybe('other')).toBe('other');
            expect(primitiveNotMaybe(just(1))).toBeNull();
            expect(tagOfNotMaybe({ tag: 'a' })).toBe('a');
            expect(tagOfNotMaybe(just(1))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotMaybe(1)).toBe(1);
            expect(genericNotMaybe(just(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Maybe` types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input: Maybe<number> = just(1);

            expect(otherThanNotMaybe(input)).toBe(input);
        });
    });

    describe('when the narrowed type is an object type', () => {
        it('does not add the marker to the keys of the type', () => {
            expect(keysOfTagged({ tag: 'a' })).toStrictEqual(['tag']);
            expect(keysOfTagged(just(0))).toStrictEqual([]);
        });

        it('does not add the marker to a copy of the value', () => {
            expect(keysOfTaggedCopy({ tag: 'a' })).toStrictEqual(['tag']);
            expect(keysOfTaggedCopy(just(0))).toStrictEqual([]);
        });
    });

    describe('when given a `Just`', () => {
        it('returns false', () => {
            expect(isNotMaybe(just(0))).toBe(false);
        });
    });

    describe('when given a `Nothing`', () => {
        it('returns false', () => {
            expect(isNotMaybe(nothing())).toBe(false);
            expect(isNotMaybe(nil())).toBe(false);
        });
    });

    describe('when given not a `Maybe`', () => {
        it('returns true', () => {
            expect(isNotMaybe(0)).toBe(true);
            expect(isNotMaybe(null)).toBe(true);
            expect(isNotMaybe(undefined)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = just(0);

            expect(stringUnlessNotMaybe(input)).toBe(input);
            expect(stringUnlessNotMaybe(0)).toBeNull();
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('excludes each `Maybe` type', () => {
            const input: (Maybe<number> | Maybe<string> | boolean)[] = [just(0), true];
            const output: boolean[] = input.filter(isNotMaybe);

            expect(output).toStrictEqual([true]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = Object.assign(just(0), { tag: 'id' });

            expect(taggedUnlessNotMaybe(input)).toBe(input);
            expect(taggedUnlessNotMaybe({ tag: 'id' })).toBeNull();
        });

        it('excludes only the other types in the true branch', () => {
            const input: (Maybe<number> | Tagged)[] = [just(0), { tag: 'id' }];
            const output: Tagged[] = input.filter(value => isNotMaybe(value));

            expect(output).toStrictEqual([{ tag: 'id' }]);
        });
    });
});

describe(Maybe, () => {
    describe('value', () => {
        it('is an optional property and cannot be assigned to the value type', () => {
            // @ts-expect-error -- TS2322: Type 'number | null | undefined' is not assignable to type 'number'.
            const value: number = maybe<number>(unsafeNumber(0)).value;

            expect(value).toBe(0);
        });
    });

    describe('onto', () => {
        it('is a left-identity for Maybe.onto() as the "bind" operator', () => {
            // Left-identity: unit(a) >>= \x -> f(x) <=> f(a)
            expect(maybe(unsafeNumber(0)).onto(maybeDecimalOutput))
                .toStrictEqual(maybeDecimalOutput(0));
            expect(nil<number>().onto(maybeDecimalOutput))
                .toStrictEqual(maybeDecimalOutput(null));
            expect(nothing<number>().onto(maybeDecimalOutput))
                .toStrictEqual(maybeDecimalOutput(undefined));
        });

        it('is a right-identity for Maybe.onto() as the "bind" operator', () => {
            // Right-identity: ma >>= x -> unit(x) <=> ma
            expect(maybeDecimalOutput(0).onto(just))
                .toStrictEqual(maybeDecimalOutput(0));
            expect(maybeDecimalOutput(null).onto(just))
                .toStrictEqual(maybeDecimalOutput(null));
            expect(maybeDecimalOutput(undefined).onto(just))
                .toStrictEqual(maybeDecimalOutput(undefined));
        });

        it('has essentially associative Maybe.onto() as the "bind" operator', () => {
            // Associativity: ma >>= \x -> (f(x) >>= \y -> g(y)) <=> (ma >>= \x -> f(x) >>= \y -> g(y)
            expect(maybe(unsafeNumber(0)).onto(x => maybeDecimalOutput(x).onto(maybeSplit)))
                .toStrictEqual(maybe(unsafeNumber(0)).onto(maybeDecimalOutput).onto(maybeSplit));
            expect(nil<number>().onto(x => maybeDecimalOutput(x).onto(maybeSplit)))
                .toStrictEqual(nil<number>().onto(maybeDecimalOutput).onto(maybeSplit));
            expect(nothing<number>().onto(x => maybeDecimalOutput(x).onto(maybeSplit)))
                .toStrictEqual(nothing<number>().onto(maybeDecimalOutput).onto(maybeSplit));
        });

        describe('when the "flatMap" function returns Maybe', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).onto(maybeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<string>' is not assignable to type 'Just<string>'.
                const output: Just<string> = maybe(unsafeNumber(0)).onto(maybeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe<string>' is not assignable to type 'Nothing<string>'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).onto(maybeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "flatMap" function returns Just', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).onto(justDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).onto(justDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).onto(justDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "flatMap" function returns Nothing(null)', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).onto(nilDecimalOutput);

                expect(output).toBe(nil());
            });
        });

        describe('when the "flatMap" function returns Nothing(undefined)', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).onto(nothingDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).onto(nothingDecimalOutput);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).onto(nothingDecimalOutput);

                expect(output).toBe(nothing());
            });
        });
    });

    describe('to', () => {
        describe('when used as the "fmap" operator for the Maybe type', () => {
            // Functors must preserve identity morphisms:
            //  fmap id = id
            it('preserves identity morphisms', () => {
                expect(maybe(unsafeNumber(0)).to(same)).toStrictEqual(maybe(unsafeNumber(0)));
                expect(maybe(null).to(same)).toStrictEqual(maybe(null));
                expect(maybe(undefined).to(same)).toStrictEqual(maybe(undefined));
            });

            // Functors preserve composition of morphisms:
            //  fmap (f . g)  ==  fmap f . fmap g
            it('preserves composition of morphisms', () => {
                expect(maybe(unsafeNumber(0)).to(strictDecimalOutput).to(splitComma))
                    .toStrictEqual(maybe(unsafeNumber(0)).to(strictDecimalSplitComma));
                expect(nil<number>().to(strictDecimalOutput).to(splitComma))
                    .toStrictEqual(nil<number>().to(strictDecimalSplitComma));
                expect(nothing<number>().to(strictDecimalOutput).to(splitComma))
                    .toStrictEqual(nothing<number>().to(strictDecimalSplitComma));
            });
        });

        describe('when the "map" function returns a present or absent value', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).to(unsafeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).to(unsafeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).to(unsafeDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "map" function returns a present value', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).to(strictDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).to(strictDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).to(strictDecimalOutput);

                expect(output).toStrictEqual(just('0'));
            });
        });

        describe('when the "map" function returns null', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).to<string>(constant(null));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).to<string>(constant(null));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).to<string>(constant(null));

                expect(output).toBe(nil());
            });
        });

        describe('when the "map" function returns undefined', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafeNumber(0)).to<string>(constant(undefined));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<string> = maybe(unsafeNumber(0)).to<string>(constant(undefined));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<string> = maybe(unsafeNumber(0)).to<string>(constant(undefined));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('into', () => {
        it('does not accept a `reduce` callback with a non-nullable or non-optional value argument', () => {
            // @ts-expect-error -- TS2345:
            //  Argument of type '(input: number) => string'
            //  is not assignable to
            //  parameter of type '(value: number | null | undefined) => string'.
            const output: string = maybe(unsafeNumber(0)).into(strictDecimalOutput);

            expect(output).toBe('0');
        });

        it('returns the result of the given `reduce` callback applied to the value of Maybe', () => {
            expect(maybe(unsafeNumber(0)).into(safeDecimalOutput))
                .toBe('0');
            expect(maybe(null).into(safeDecimalOutput))
                .toBe('null');
            expect(maybe(undefined).into(safeDecimalOutput))
                .toBe('undefined');
        });

        it('can be used to return Maybe', () => {
            const output: Maybe<string> = maybe(unsafeNumber(0)).into(maybeFrom(safeDecimalOutput));

            expect(output).toStrictEqual(just('0'));
        });
    });

    describe('pick', () => {
        describe('when the property is required', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafe(typeGuardCheck)).pick('required');

                expect(output).toStrictEqual(just(Math.PI));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafe(typeGuardCheck)).pick('required');

                expect(output).toStrictEqual(just(Math.PI));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafe(typeGuardCheck)).pick('required');

                expect(output).toStrictEqual(just(Math.PI));
            });
        });

        describe('when the property can be absent', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafe(typeGuardCheck)).pick('possible');

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafe(typeGuardCheck)).pick('possible');

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafe(typeGuardCheck)).pick('possible');

                expect(output).toBe(nil());
            });
        });
    });

    describe('that', () => {
        describe('when the "filter" condition is true', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(0)).that(isLessThan(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(0)).that(isLessThan(2.71));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(0)).that(isLessThan(2.71));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "filter" condition is false', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(0)).that(isGreaterThan(2.71));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(0)).that(isGreaterThan(2.71));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(0)).that(isGreaterThan(2.71));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('which', () => {
        describe('when the "filter" type guard is true', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<string> = maybe(unsafe('3.14')).which(hasPresentProperty('length'));

                expect(output).toStrictEqual(just('3.14'));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithPresent<string, "length">>' is not assignable to type 'Just<string>'.
                const output: Just<string> = maybe(unsafe('3.14')).which(hasPresentProperty('length'));

                expect(output).toStrictEqual(just('3.14'));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithPresent<string, "length">>' is not assignable to type 'Nothing<string>'.
                const output: Nothing<string> = maybe(unsafe('3.14')).which(hasPresentProperty('length'));

                expect(output).toStrictEqual(just('3.14'));
            });
        });

        describe('when the "filter" type guard is false', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<ObjectWithAbsent<string, 'length'>> = maybe(unsafe('3.14'))
                    .which(hasAbsentProperty('length'));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithAbsent<string, "length">>'
                //  is not assignable to type 'Just<ObjectWithAbsent<string, "length">>'.
                const output: Just<ObjectWithAbsent<string, 'length'>> = maybe(unsafe('3.14'))
                    .which(hasAbsentProperty('length'));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Maybe<ObjectWithAbsent<string, "length">>'
                //  is not assignable to type 'Nothing<ObjectWithAbsent<string, "length">>'.
                const output: Nothing<ObjectWithAbsent<string, 'length'>> = maybe(unsafe('3.14'))
                    .which(hasAbsentProperty('length'));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('when', () => {
        describe('when the "condition" is true', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(0)).when(constant(true));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(0)).when(constant(true));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(0)).when(constant(true));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "condition" is false', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(0)).when(constant(false));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(0)).when(constant(false));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(0)).when(constant(false));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('otherwise', () => {
        describe('when the "fallback" is a present value', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(undefined)).otherwise(0);

                expect(output).toStrictEqual(just(0));
            });

            it('returns Just value', () => {
                const output: Just<number> = maybe(unsafeNumber(undefined)).otherwise(0);

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just<number>' is not assignable to type 'Nothing<number>'.
                const output: Nothing<number> = maybe(unsafeNumber(undefined)).otherwise(0);

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" function returns a present value', () => {
            it('can be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(null)).otherwise(constant(0));

                expect(output).toStrictEqual(just(0));
            });

            it('returns Just value', () => {
                const output: Just<number> = maybe(unsafeNumber(null)).otherwise(constant(0));

                expect(output).toStrictEqual(just(0));
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Just' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(null)).otherwise(constant(0));

                expect(output).toStrictEqual(just(0));
            });
        });

        describe('when the "fallback" is null', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(undefined)).otherwise(null);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(undefined)).otherwise(null);

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(undefined)).otherwise(null);

                expect(output).toBe(nil());
            });
        });

        describe('when the "fallback" returns null', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(undefined)).otherwise(constant(null));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(undefined)).otherwise(constant(null));

                expect(output).toBe(nil());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(undefined)).otherwise(constant(null));

                expect(output).toBe(nil());
            });
        });

        describe('when the "fallback" is undefined', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(null)).otherwise(undefined);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(null)).otherwise(undefined);

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(null)).otherwise(undefined);

                expect(output).toBe(nothing());
            });
        });

        describe('when the "fallback" returns undefined', () => {
            it('must be assigned to Maybe', () => {
                const output: Maybe<number> = maybe(unsafeNumber(null)).otherwise(constant(undefined));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Just', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
                const output: Just<number> = maybe(unsafeNumber(null)).otherwise(constant(undefined));

                expect(output).toBe(nothing());
            });

            it('cannot be assigned to Nothing', () => {
                // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Nothing'.
                const output: Nothing<number> = maybe(unsafeNumber(null)).otherwise(constant(undefined));

                expect(output).toBe(nothing());
            });
        });
    });

    describe('or', () => {
        describe('when the "fallback" is a present value', () => {
            it('can be assigned to the value type', () => {
                const output: number = maybe(unsafeNumber(null)).or(0);

                expect(output).toBe(0);
            });

            it('cannot be assigned to null', () => {
                // @ts-expect-error -- TS2322: Type 'number' is not assignable to type 'null'.
                const output: null = maybe(unsafeNumber(null)).or(0);

                expect(output).toBe(0);
            });

            it('cannot be assigned to undefined', () => {
                // @ts-expect-error -- TS2322: Type 'number' is not assignable to type 'undefined'.
                const output: undefined = maybe(unsafeNumber(null)).or(0);

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" returns a present value', () => {
            it('can be assigned to the value type', () => {
                const output: number = maybe(unsafeNumber(undefined)).or(constant(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to null', () => {
                // @ts-expect-error -- TS2322: Type 'number' is not assignable to type 'null'.
                const output: null = maybe(unsafeNumber(undefined)).or(constant(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to undefined', () => {
                // @ts-expect-error -- TS2322: Type 'number' is not assignable to type 'undefined'.
                const output: undefined = maybe(unsafeNumber(undefined)).or(constant(0));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" may be an absent value', () => {
            it('must be assigned to the union of the value type, null, and undefined', () => {
                const output: number | null | undefined = maybe(unsafeNumber(null)).or(unsafe(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null | undefined' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(null)).or(unsafe(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and null', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'number | null | undefined' is not assignable to type 'number | null'.
                const output: number | null = maybe(unsafeNumber(null)).or(unsafe(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and undefined', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'number | null | undefined' is not assignable to type 'number | undefined'.
                const output: number | undefined = maybe(unsafeNumber(null)).or(unsafe(0));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" may return an absent value', () => {
            it('must be assigned to the union of the value type, null, and undefined', () => {
                const output: number | null | undefined = maybe(unsafeNumber(undefined))
                    .or(constant(unsafe(0)));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null | undefined' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(undefined)).or(constant(unsafe(0)));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and null', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'number | null | undefined' is not assignable to type 'number | null'.
                const output: number | null = maybe(unsafeNumber(undefined)).or(constant(unsafe(0)));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and undefined', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'number | null | undefined' is not assignable to type 'number | undefined'.
                const output: number | undefined = maybe(unsafeNumber(undefined))
                    .or(constant(unsafe(0)));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" may be null', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(null)).or(nullableNumber(0));

                expect(output).toBe(0);
            });

            it('must be assigned to the union of the value type and null', () => {
                const output: number | null = maybe(unsafeNumber(null)).or(nullableNumber(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and undefined', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number | undefined'.
                const output: number | undefined = maybe(unsafeNumber(null)).or(nullableNumber(0));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" may return null', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(undefined)).or(constant(nullableNumber(0)));

                expect(output).toBe(0);
            });

            it('must be assigned to the union of the value type and null', () => {
                const output: number | null = maybe(unsafeNumber(undefined))
                    .or(constant(nullableNumber(0)));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and undefined', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number | undefined'.
                const output: number | undefined = maybe(unsafeNumber(undefined))
                    .or(constant(nullableNumber(0)));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" is null', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(undefined)).or(null);

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeNull();
            });

            it('must be assigned to the union of the value type and null', () => {
                const output: number | null = maybe(unsafeNumber(undefined)).or(null);

                expect(output).toBeNull();
            });

            it('cannot be assigned to the union of the value type and undefined', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number | undefined'.
                const output: number | undefined = maybe(unsafeNumber(undefined)).or(null);

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeNull();
            });
        });

        describe('when the "fallback" returns null', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(undefined)).or(constant(null));

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeNull();
            });

            it('must be assigned to the union of the value type and null', () => {
                const output: number | null = maybe(unsafeNumber(undefined)).or(constant(null));

                expect(output).toBeNull();
            });

            it('cannot be assigned to the union of the value type and undefined', () => {
                // @ts-expect-error -- TS2322: Type 'number | null' is not assignable to type 'number | undefined'.
                const output: number | undefined = maybe(unsafeNumber(undefined)).or(constant(null));

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeNull();
            });
        });

        describe('when the "fallback" may be undefined', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(null)).or(optionalNumber(0));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and null', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number | null'.
                const output: number | null = maybe(unsafeNumber(null)).or(optionalNumber(0));

                expect(output).toBe(0);
            });

            it('must be assigned to the union of the value type and undefined', () => {
                const output: number | undefined = maybe(unsafeNumber(null)).or(optionalNumber(0));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" may return undefined', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(null)).or(constant(optionalNumber(0)));

                expect(output).toBe(0);
            });

            it('cannot be assigned to the union of the value type and null', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number | null'.
                const output: number | null = maybe(unsafeNumber(null))
                    .or(constant(optionalNumber(0)));

                expect(output).toBe(0);
            });

            it('must be assigned to the union of the value type and undefined', () => {
                const output: number | undefined = maybe(unsafeNumber(null))
                    .or(constant(optionalNumber(0)));

                expect(output).toBe(0);
            });
        });

        describe('when the "fallback" is undefined', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(null)).or(undefined);

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeUndefined();
            });

            it('cannot be assigned to the union of the value type and null', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number | null'.
                const output: number | null = maybe(unsafeNumber(null)).or(undefined);

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeUndefined();
            });

            it('must be assigned to the union of the value type and undefined', () => {
                const output: number | undefined = maybe(unsafeNumber(null)).or(undefined);

                expect(output).toBeUndefined();
            });
        });

        describe('when the "fallback" returns undefined', () => {
            it('cannot be assigned to the value type', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number'.
                const output: number = maybe(unsafeNumber(null)).or(constant(undefined));

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeUndefined();
            });

            it('cannot be assigned to the union of the value type and null', () => {
                // @ts-expect-error -- TS2322: Type 'number | undefined' is not assignable to type 'number | null'.
                const output: number | null = maybe(unsafeNumber(null)).or(constant(undefined));

                // eslint-disable-next-line jest/no-unnecessary-assertion -- testing correct types detection
                expect(output).toBeUndefined();
            });

            it('must be assigned to the union of the value type and undefined', () => {
                const output: number | undefined = maybe(unsafeNumber(null)).or(constant(undefined));

                expect(output).toBeUndefined();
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

        it('must be assigned to Maybe', () => {
            const output: Maybe<number> = maybe(unsafe(value)).through(assignOne);

            expect(output).toStrictEqual(just(0));
        });

        it('cannot be assigned to Just', () => {
            // @ts-expect-error -- TS2322: Type 'Maybe' is not assignable to type 'Just'.
            const output: Just<number> = maybe(unsafe(value)).through(assignOne);

            expect(output).toStrictEqual(just(0));
        });

        it('cannot be assigned to Nothing', () => {
            // @ts-expect-error -- TS2322: Type 'Maybe<number>' is not assignable to type 'Nothing<number>'.
            const output: Nothing<number> = maybe(unsafe(value)).through(assignOne);

            expect(output).toStrictEqual(just(0));
        });
    });
});
/* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */

/**
 * A return type that a consumer declares with the exported {@linkcode AsMaybe} type.
 */
function declaredMaybe(input: Maybe<number> | string): AsMaybe<Maybe<number> | string> | null {
    return isMaybe(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotMaybe} type.
 */
function declaredNotMaybe(input: Maybe<number> | string): AsNotMaybe<Maybe<number> | string> | null {
    return isNotMaybe(input) ? input : null;
}

describe('type AsMaybe', () => {
    it('is the type of a value that passes the `isMaybe()` guard', () => {
        const value: Maybe<number> = just(1);
        const output: Maybe<number> | null = declaredMaybe(value);

        expect(output).toBe(value);
        expect(declaredMaybe('a')).toBeNull();
    });
});

describe('type AsNotMaybe', () => {
    it('is the type of a value that passes the `isNotMaybe()` guard', () => {
        const output: string | null = declaredNotMaybe('a');

        expect(output).toBe('a');
        expect(declaredNotMaybe(just(1))).toBeNull();
    });
});
