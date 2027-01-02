import { describe, expect, it } from '@jest/globals';

import { is } from '../../boolean/predicate/predicate';
import { constant, Nullary } from '../../function/function/nullary';
import { isPositiveInteger } from '../../number/number/integer';
import { AsNotWhen, AsWhen } from '..';

import { Case } from './case';
import { match } from './match';
import { isNotWhen, isWhen, When, when } from './when';

const zero: Nullary<number> = constant(0);

describe(when, () => {
    describe('when a condition is a value', () => {
        const output = when(42).to('answer');

        it('matches a value that strictly equals the condition', () => {
            expect(output.condition(42)).toBe(true);
            expect(output.condition(0)).toBe(false);
        });
    });

    describe('when a condition is NaN', () => {
        it('does not match NaN', () => {
            expect(when(Number.NaN).to('NaN').condition(Number.NaN)).toBe(false);
        });
    });

    describe('when a condition is a predicate', () => {
        it('uses the predicate as the condition', () => {
            expect(when(isPositiveInteger).to('positive').condition).toBe(isPositiveInteger);
        });
    });

    describe('when a condition is a function wrapped with `is()`', () => {
        it('matches the function as a value', () => {
            const output = match(constant(zero)).cases(when(is(zero)).to('zero')).or(undefined);

            expect(output).toBe('zero');
        });
    });
});

describe(When, () => {
    describe('to', () => {
        describe('when a value is not a function', () => {
            it('creates a statement that returns the value', () => {
                expect(when(42).to('answer').statement(42)).toBe('answer');
            });
        });

        describe('when a value is a callback', () => {
            it('uses the callback as the statement', () => {
                expect(when(42).to(String).statement).toBe(String);
            });
        });

        describe('when a value is a function wrapped with `constant()`', () => {
            it('returns the function as a value', () => {
                const output: Case<number, Nullary<number>> = when(0).to(constant(zero));

                expect(output.statement(0)).toBe(zero);
            });
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isWhen} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringWhen<T>(input: When<string> | T): When<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isWhen(input) ? input : null;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isWhen} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedWhen(input: When<string> | Tagged): When<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isWhen(input) ? input : null;
}

function unknownWhen(input: unknown): When<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isWhen(input) ? input : null;
}

function otherThanWhen(input: When<number> | string): string | null {
    return isWhen(input) ? null : input;
}

function eitherOfWhen<T, U>(input: When<T> | When<U>): When<T> | When<U> | null {
    return isWhen(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function caseOfWhen<T>(input: T): unknown {
    return isWhen(input) ? input.to('case') : null;
}

describe(isWhen, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = when(1);

            expect(unknownWhen(input)).toBe(input);
            expect(unknownWhen('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `When` and a primitive', () => {
        it('excludes the `When` from the type when it returns `false`', () => {
            expect(otherThanWhen('other')).toBe('other');
            expect(otherThanWhen(when(1))).toBeNull();
        });
    });

    describe('when the input is a union of `When` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = when(1);

            expect(eitherOfWhen(input)).toBe(input);
        });
    });

    describe('when the type of the input is a type parameter', () => {
        it('gives access to the methods of the `When`', () => {
            expect(caseOfWhen(when(1))).toBeDefined();
            expect(caseOfWhen('other')).toBeNull();
        });
    });

    describe('when given a `When`', () => {
        it('returns true', () => {
            expect(isWhen(when(42))).toBe(true);
            expect(isWhen(when<number>(v => v > 0))).toBe(true);
        });
    });

    describe('when given not a `When`', () => {
        it('returns false', () => {
            expect(isWhen(42)).toBe(false);
            expect(isWhen(match(42))).toBe(false);
            expect(isWhen(when(42).to(0))).toBe(false);
            expect(isWhen(null)).toBe(false);
            expect(isWhen(undefined)).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('keeps the content type', () => {
            const value: When<number> = when(0);
            const input: (When<number> | string)[] = [value, '0'];
            const output: When<number>[] = input.filter(item => isWhen(item));

            expect(output).toStrictEqual([value]);
        });

        it('keeps each content type of a union', () => {
            const input: (When<number> | When<string>)[] = [when(0), when('0')];
            const output: (When<number> | When<string>)[] = input.filter(item => isWhen(item));
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const outputNumber: When<number>[] = input.filter(item => isWhen(item));

            expect(output).toStrictEqual(input);
            expect(outputNumber).toStrictEqual(input);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = when(0);

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isWhen<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = when(0);

            expect(stringWhen(input)).toBe(input);
            expect(stringWhen(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (When<string> | object)[] = [when(0)];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: When<string>[] = input.filter(value => isWhen(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const whenNumber = when(0);
            const whenString = when('0');
            const input: (When<number> | When<string> | boolean)[] = [whenNumber, whenString, true];
            const output: (When<number> | When<string>)[] = input.filter(value => isWhen(value));

            expect(output).toStrictEqual([whenNumber, whenString]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(when(0), { tag: 'id' });

            expect(taggedWhen(input)).toBe(input);
            expect(taggedWhen({ tag: 'id' })).toBeNull();
        });
    });
});

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotWhen} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringUnlessNotWhen<T>(input: When<string> | T): When<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isNotWhen(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotWhen} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotWhen(input: When<string> | Tagged): When<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotWhen(input) ? null : input;
}

function neverUnlessNotWhen(input: unknown): null {
    if (isNotWhen(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `When`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotWhen(input: When<number> | string): string | null {
    return isNotWhen(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotWhen<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotWhen(input) ? input : null;
}

function tagOfNotWhen(input: When<number> | Tagged): string | null {
    return isNotWhen(input) ? input.tag : null;
}

function otherThanNotWhen<T, U>(input: When<T> | When<U>): When<T> | When<U> | null {
    return isNotWhen(input) ? null : input;
}

describe(isNotWhen, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` when it returns `true`', () => {
            expect(neverUnlessNotWhen('other')).toBe('other');
            expect(neverUnlessNotWhen(when(1))).toBeNull();
        });
    });

    describe('when the input is a union of a `When` and another type', () => {
        it('excludes only the `When` from the type', () => {
            expect(primitiveNotWhen('other')).toBe('other');
            expect(primitiveNotWhen(when(1))).toBeNull();
            expect(tagOfNotWhen({ tag: 'a' })).toBe('a');
            expect(tagOfNotWhen(when(1))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotWhen(1)).toBe(1);
            expect(genericNotWhen(when(1))).toBeNull();
        });
    });

    describe('when the input is a union of `When` types with different type parameters', () => {
        it('keeps each type when it returns `false`', () => {
            const input = when(1);

            expect(otherThanNotWhen(input)).toBe(input);
        });
    });

    describe('when given a `When`', () => {
        it('returns false', () => {
            expect(isNotWhen(when(42))).toBe(false);
            expect(isNotWhen(when<number>(v => v > 0))).toBe(false);
        });
    });

    describe('when given not a `When`', () => {
        it('returns true', () => {
            expect(isNotWhen(42)).toBe(true);
            expect(isNotWhen(match(42))).toBe(true);
            expect(isNotWhen(when(42).to(0))).toBe(true);
            expect(isNotWhen(null)).toBe(true);
            expect(isNotWhen(undefined)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type when returns false', () => {
            const input = when(0);

            expect(stringUnlessNotWhen(input)).toBe(input);
            expect(stringUnlessNotWhen(0)).toBeNull();
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('excludes each `When` type', () => {
            const input: (When<number> | When<string> | boolean)[] = [when(0), true];
            const output: boolean[] = input.filter(isNotWhen);

            expect(output).toStrictEqual([true]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type when returns false', () => {
            const input = Object.assign(when(0), { tag: 'id' });

            expect(taggedUnlessNotWhen(input)).toBe(input);
            expect(taggedUnlessNotWhen({ tag: 'id' })).toBeNull();
        });

        it('excludes only the other types when returns true', () => {
            const input: (When<number> | Tagged)[] = [when(0), { tag: 'id' }];
            const output: Tagged[] = input.filter(value => isNotWhen(value));

            expect(output).toStrictEqual([{ tag: 'id' }]);
        });
    });
});

/**
 * A return type that a consumer declares with the exported {@linkcode AsWhen} type.
 */
function declaredWhen(input: When<number> | string): AsWhen<When<number> | string> | null {
    return isWhen(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotWhen} type.
 */
function declaredNotWhen(input: When<number> | string): AsNotWhen<When<number> | string> | null {
    return isNotWhen(input) ? input : null;
}

describe('type AsWhen', () => {
    it('is the type of a value that passes the `isWhen()` guard', () => {
        const value: When<number> = when(1);
        const output: When<number> | null = declaredWhen(value);

        expect(output).toBe(value);
        expect(declaredWhen('a')).toBeNull();
    });
});

describe('type AsNotWhen', () => {
    it('is the type of a value that passes the `isNotWhen()` guard', () => {
        const output: string | null = declaredNotWhen('a');

        expect(output).toBe('a');
        expect(declaredNotWhen(when(1))).toBeNull();
    });
});
