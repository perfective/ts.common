import { describe, expect, it } from '@jest/globals';

import { nil, nothing } from '../../maybe/maybe/maybe';
import { isGreaterThan } from '../../number/number/order';

import { AsMatch, AsNotMatch, concatenate, isMatch, isNotMatch, Match, match } from './match';
import { when } from './when';

const roots = [
    when(1.41).to(2),
    when(1.73).to(3),
    when(2.23).to(5),
];

const powers = [
    when<number>(v => v < 0).to(v => v ** 2),
    when<number>(v => v === 0).to(0),
    when<number>(v => v > 0).to(v => v ** 3),
];

describe(Match, () => {
    describe('cases', () => {
        describe('cases(...Case[])', () => {
            it('matches a constant value', () => {
                const output = match(1.73).cases(...roots).or(undefined);

                expect(output).toBe(3);
            });

            describe('when there are no cases', () => {
                it('returns Nothing', () => {
                    expect(match(Math.PI).cases()).toStrictEqual(nothing());
                });
            });

            describe('when the value is lazy', () => {
                it('evaluates the value once for each call', () => {
                    let calls = 0;
                    const input = match(() => {
                        calls += 1;
                        return calls;
                    });

                    expect(calls).toBe(0);
                    expect(input.cases(when(0).to('zero'), when(1).to('one')).or(undefined)).toBe('one');
                    expect(input.cases(when(1).to('one'), when(2).to('two')).or(undefined)).toBe('two');
                    expect(calls).toBe(2);
                });
            });

            describe('when several cases match', () => {
                it('returns the result of the first matching case', () => {
                    const output = match(5)
                        .cases(when(isGreaterThan(3)).to('first'), when(isGreaterThan(1)).to('second'))
                        .or(undefined);

                    expect(output).toBe('first');
                });
            });

            describe('when the statement of the first matching case returns null', () => {
                it('returns Nothing', () => {
                    const output = match(5)
                        .cases<string | null>(when(isGreaterThan(3)).to(null), when(isGreaterThan(1)).to('second'));

                    expect(output).toStrictEqual(nil());
                });
            });
        });

        describe('cases(Case[])', () => {
            it('matches lazy values', () => {
                const output = match(() => 0).cases(powers).or(undefined);

                expect(output).toBe(0);
            });

            describe('when there are no cases', () => {
                it('returns Nothing', () => {
                    expect(match(Math.PI).cases([])).toStrictEqual(nothing());
                });
            });

            describe('when no case matches', () => {
                it('returns Nothing', () => {
                    expect(match(Math.PI).cases(roots)).toStrictEqual(nothing());
                });
            });

            describe('when the statement of the matching case is a callback', () => {
                it('passes the value to the callback', () => {
                    const output = match(-3).cases(powers).or(undefined);

                    expect(output).toBe(9);
                });
            });
        });
    });
});

describe(match, () => {
    describe('match(T)', () => {
        it('creates a Match with the value', () => {
            const output = match(42);

            expect(output).toBeInstanceOf(Match);
            expect(output.value).toBe(42);
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isMatch} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringMatch<T>(input: Match<string> | T): Match<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isMatch(input) ? input : null;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isMatch} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedMatch(input: Match<string> | Tagged): Match<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isMatch(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isMatch} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfMatch<T>(input: Match<string> | T): unknown {
    return isMatch(input) ? input.value : null;
}

/**
 * TSC must not assume that the content type is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function textOfMatch<T>(input: Match<string> | T): string | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isMatch(input) ? input.value : null;
}

function unknownMatch(input: unknown): Match<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isMatch(input) ? input : null;
}

function otherThanMatch(input: Match<number> | string): string | null {
    return isMatch(input) ? null : input;
}

function eitherOfMatch<T, U>(input: Match<T> | Match<U>): Match<T> | Match<U> | null {
    return isMatch(input) ? input : null;
}

describe(isMatch, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = match(1);

            expect(unknownMatch(input)).toBe(input);
            expect(unknownMatch('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Match` and a primitive', () => {
        it('excludes the `Match` from the type in the false branch', () => {
            expect(otherThanMatch('other')).toBe('other');
            expect(otherThanMatch(match(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Match` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = match(1);

            expect(eitherOfMatch(input)).toBe(input);
        });
    });

    describe('when given a `Match`', () => {
        it('returns true', () => {
            expect(isMatch(match(42))).toBe(true);
            expect(isMatch(match(() => 42))).toBe(true);
        });
    });

    describe('when given not a `Match`', () => {
        it('returns false', () => {
            expect(isMatch(42)).toBe(false);
            expect(isMatch(when(42))).toBe(false);
            expect(isMatch(null)).toBe(false);
            expect(isMatch(undefined)).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('keeps the content type', () => {
            const value: Match<number> = match(0);
            const input: (Match<number> | string)[] = [value, '0'];
            const output: Match<number>[] = input.filter(item => isMatch(item));

            expect(output).toStrictEqual([value]);
        });

        it('keeps each content type of a union', () => {
            const input: (Match<number> | Match<string>)[] = [match(0), match('0')];
            const output: (Match<number> | Match<string>)[] = input.filter(item => isMatch(item));
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const outputNumber: Match<number>[] = input.filter(item => isMatch(item));

            expect(output).toStrictEqual(input);
            expect(outputNumber).toStrictEqual(input);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = match(0);

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isMatch<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = match(0);

            expect(stringMatch(input)).toBe(input);
            expect(stringMatch(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Match<string> | object)[] = [match(0)];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Match<string>[] = input.filter(value => isMatch(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Match<number> | Match<string> | boolean)[] = [
                match(0),
                match('0'),
                true,
            ];
            const output: (Match<number> | Match<string>)[] = input.filter(value => isMatch(value));

            expect(output).toStrictEqual([match(0), match('0')]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(match(0), { tag: 'id' });

            expect(taggedMatch(input)).toBe(input);
            expect(taggedMatch({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfMatch(match(1))).toBe(1);
            expect(contentOfMatch('other')).toBeNull();
            expect(textOfMatch(match(1))).toBe(1);
        });
    });
});

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotMatch} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringUnlessNotMatch<T>(input: Match<string> | T): Match<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isNotMatch(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotMatch} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotMatch(input: Match<string> | Tagged): Match<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotMatch(input) ? null : input;
}

function neverUnlessNotMatch(input: unknown): null {
    if (isNotMatch(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Match`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotMatch(input: Match<number> | string): string | null {
    return isNotMatch(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotMatch<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotMatch(input) ? input : null;
}

function tagOfNotMatch(input: Match<number> | Tagged): string | null {
    return isNotMatch(input) ? input.tag : null;
}

function otherThanNotMatch<T, U>(input: Match<T> | Match<U>): Match<T> | Match<U> | null {
    return isNotMatch(input) ? null : input;
}

describe(isNotMatch, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotMatch('other')).toBe('other');
            expect(neverUnlessNotMatch(match(1))).toBeNull();
        });
    });

    describe('when the input is a union of a `Match` and another type', () => {
        it('excludes only the `Match` from the type', () => {
            expect(primitiveNotMatch('other')).toBe('other');
            expect(primitiveNotMatch(match(1))).toBeNull();
            expect(tagOfNotMatch({ tag: 'a' })).toBe('a');
            expect(tagOfNotMatch(match(1))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotMatch(1)).toBe(1);
            expect(genericNotMatch(match(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Match` types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input = match(1);

            expect(otherThanNotMatch(input)).toBe(input);
        });
    });

    describe('when given a `Match`', () => {
        it('returns false', () => {
            expect(isNotMatch(match(42))).toBe(false);
            expect(isNotMatch(match(() => 42))).toBe(false);
        });
    });

    describe('when given not a `Match`', () => {
        it('returns true', () => {
            expect(isNotMatch(42)).toBe(true);
            expect(isNotMatch(when(42))).toBe(true);
            expect(isNotMatch(null)).toBe(true);
            expect(isNotMatch(undefined)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = match(0);

            expect(stringUnlessNotMatch(input)).toBe(input);
            expect(stringUnlessNotMatch(0)).toBeNull();
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('excludes each `Match` type', () => {
            const input: (Match<number> | Match<string> | boolean)[] = [match(0), true];
            const output: boolean[] = input.filter(isNotMatch);

            expect(output).toStrictEqual([true]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = Object.assign(match(0), { tag: 'id' });

            expect(taggedUnlessNotMatch(input)).toBe(input);
            expect(taggedUnlessNotMatch({ tag: 'id' })).toBeNull();
        });

        it('excludes only the other types in the true branch', () => {
            const input: (Match<number> | Tagged)[] = [match(0), { tag: 'id' }];
            const output: Tagged[] = input.filter(value => isNotMatch(value));

            expect(output).toStrictEqual([{ tag: 'id' }]);
        });
    });
});

describe(concatenate, () => {
    describe('concatenate(Case[])', () => {
        it('returns the given list of cases', () => {
            expect(concatenate(roots)).toBe(roots);
        });
    });

    describe('concatenate(...Case[])', () => {
        it('returns a list of the given cases', () => {
            expect(concatenate(roots[0], roots[1], roots[2])).toStrictEqual(roots);
        });

        describe('when there are no cases', () => {
            it('returns an empty list', () => {
                expect(concatenate()).toStrictEqual([]);
            });
        });
    });
});

/**
 * A return type that a consumer declares with the exported {@linkcode AsMatch} type.
 */
function declaredMatch(input: Match<number> | string): AsMatch<Match<number> | string> | null {
    return isMatch(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotMatch} type.
 */
function declaredNotMatch(input: Match<number> | string): AsNotMatch<Match<number> | string> | null {
    return isNotMatch(input) ? input : null;
}

describe('type AsMatch', () => {
    it('is the type of a value that passes the `isMatch()` guard', () => {
        const value: Match<number> = match(1);
        const output: Match<number> | null = declaredMatch(value);

        expect(output).toBe(value);
        expect(declaredMatch('a')).toBeNull();
    });
});

describe('type AsNotMatch', () => {
    it('is the type of a value that passes the `isNotMatch()` guard', () => {
        const output: string | null = declaredNotMatch('a');

        expect(output).toBe('a');
        expect(declaredNotMatch(match(1))).toBeNull();
    });
});
