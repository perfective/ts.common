import { describe, expect, it } from '@jest/globals';

import { descending } from '../../number/number/order';

import {
    array,
    AsArray,
    AsNotArray,
    concatenated,
    copy,
    elements,
    intersection,
    isArray,
    isNotArray,
    replicated,
    reversed,
    sorted,
    unique,
    wrapped,
} from './array';

const alphabet: readonly string[] = ['a', 'b', 'c', 'd', 'e', 'f'];
// eslint-disable-next-line no-sparse-arrays -- tests an array with a hole.
const withHole: (number | undefined)[] = [, 2, 1];

describe(array, () => {
    it('creates an array of given elements', () => {
        expect(array('a', 'b', 'c'))
            .toStrictEqual(['a', 'b', 'c']);
    });
});

describe(elements, () => {
    describe('elements(ArrayLike)', () => {
        it('creates an array from an ArrayLike object', () => {
            expect(elements('alphabet'))
                .toStrictEqual(['a', 'l', 'p', 'h', 'a', 'b', 'e', 't']);
        });
    });

    describe('elements(Iterable)', () => {
        it('creates an array from an Iterable object', () => {
            expect(elements(new Map([
                ['a', 'x'],
                ['b', 'y'],
                ['c', 'z'],
            ]))).toStrictEqual([
                ['a', 'x'],
                ['b', 'y'],
                ['c', 'z'],
            ]);
            expect(elements(new Set([
                'a',
                'b',
                'c',
            ]))).toStrictEqual(['a', 'b', 'c']);
        });
    });
});

describe(copy, () => {
    it('creates a shallow copy of an array', () => {
        expect(copy(alphabet))
            .toStrictEqual(['a', 'b', 'c', 'd', 'e', 'f']);
        expect(copy(alphabet))
            .not.toBe(alphabet);
    });

    describe('when the array is sparse', () => {
        it('replaces the holes with `undefined`', () => {
            expect(copy(withHole))
                .toStrictEqual([undefined, 2, 1]);
        });
    });
});

describe(concatenated, () => {
    describe('concatenated(initial, ...arrays)', () => {
        it('concatenates given arrays in order they were given', () => {
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- tests the deprecated overload.
            expect(concatenated(alphabet, ['g', 'h'], ['i']))
                .toStrictEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i']);

            // eslint-disable-next-line @typescript-eslint/no-deprecated -- tests the deprecated overload.
            expect(concatenated([['a'], ['b'], ['c']], []))
                .toStrictEqual([['a'], ['b'], ['c']]);
        });

        describe('when `arrays` is empty', () => {
            it('concatenates `initial` as the list of arrays', () => {
                const rest: string[][][] = [];

                // eslint-disable-next-line @typescript-eslint/no-deprecated -- tests the deprecated overload.
                expect(concatenated([['a'], ['b'], ['c']], ...rest))
                    .toStrictEqual(['a', 'b', 'c']);
            });
        });
    });

    describe('concatenated(arrays)', () => {
        describe('when `arrays` is empty', () => {
            it('creates an empty array', () => {
                expect(concatenated([]))
                    .toStrictEqual([]);
            });
        });

        it('concatenates given arrays in order they were given', () => {
            expect(concatenated([alphabet, ['g', 'h']]))
                .toStrictEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
        });

        it('concatenates a single array of arrays of arrays one level deep', () => {
            expect(concatenated<string[]>([[['a'], ['b']], [['c']]]))
                .toStrictEqual([['a'], ['b'], ['c']]);
        });
    });
});

describe(intersection, () => {
    it('returns an array of values that included in both arrays', () => {
        expect(intersection(
            [0, 1, 2, 3],
            [5, 4, 3, 2, 1, 2, 3, 4, 5],
        )).toStrictEqual([3, 2, 1]);
    });

    describe('when both arrays include NaN', () => {
        it('keeps NaN', () => {
            expect(intersection([Number.NaN, 1], [Number.NaN, 1]))
                .toStrictEqual([Number.NaN, 1]);
            expect(intersection([Number.NaN, Number.NaN, 1], [1, Number.NaN]))
                .toStrictEqual([Number.NaN, 1]);
        });
    });

    describe('when one of the inputs is a sparse array', () => {
        it('skips the holes in both arrays', () => {
            const sparse: undefined[] = [];
            sparse.length = 1;

            expect(intersection([undefined], sparse))
                .toStrictEqual([]);
            expect(intersection(sparse, [undefined]))
                .toStrictEqual([]);
        });

        describe('when both arrays include `undefined`', () => {
            it('keeps `undefined`', () => {
                expect(intersection([undefined, 1], [undefined]))
                    .toStrictEqual([undefined]);
            });
        });
    });

    describe('when one of the inputs is empty', () => {
        it('returns an empty array', () => {
            expect(intersection(
                [1, 2, 3],
                [],
            )).toStrictEqual([]);
        });
    });

    describe('when the inputs have the same length', () => {
        it('returns an array of values that included in both arrays', () => {
            expect(intersection([1, 2, 3], [3, 4, 1]))
                .toStrictEqual([1, 3]);
        });

        describe('when the inputs have no common values', () => {
            it('returns an empty array', () => {
                expect(intersection(alphabet, ['g', 'h']))
                    .toStrictEqual([]);
            });
        });
    });
});

describe(replicated, () => {
    describe('replicated(value, count)', () => {
        it('creates an array with a given `count` of elements equal to a given `value`', () => {
            expect(replicated(true, 3))
                .toStrictEqual([true, true, true]);
            expect(replicated(false, 0))
                .toStrictEqual([]);
        });

        describe('when given a negative `count`', () => {
            it('throws a RangeError', () => {
                expect(() => replicated(true, -3))
                    .toThrow(RangeError);
                expect(() => replicated(true, -1))
                    .toThrow('Invalid array length');
            });
        });

        describe('when given a float `count`', () => {
            it('throws a RangeError', () => {
                expect(() => replicated(true, Math.PI))
                    .toThrow(RangeError);
                expect(() => replicated(true, 2.71))
                    .toThrow('Invalid array length');
            });
        });

        describe('when given a `count` greater than 2^32 - 1', () => {
            it('throws a RangeError', () => {
                expect(() => replicated(true, 2 ** 32))
                    .toThrow(RangeError);
            });
        });
    });

    describe('replicated(count)', () => {
        it('creates an array with a given `count` of elements equal to a given `value`', () => {
            expect(replicated(3)(false))
                .toStrictEqual([false, false, false]);
            expect(replicated(0)(null))
                .toStrictEqual([]);
        });

        describe('when given a negative `count`', () => {
            it('throws a RangeError', () => {
                expect(() => replicated(-3)(Math.PI))
                    .toThrow(RangeError);
                expect(() => replicated(-1)(Math.PI))
                    .toThrow('Invalid array length');
            });
        });

        describe('when given a float `count`', () => {
            it('throws a RangeError', () => {
                expect(() => replicated(Math.PI)(0))
                    .toThrow(RangeError);
                expect(() => replicated(2.71)(0))
                    .toThrow('Invalid array length');
            });
        });

        describe('when given a `count` greater than 2^32 - 1', () => {
            it('throws a RangeError', () => {
                expect(() => replicated(2 ** 32)(0))
                    .toThrow(RangeError);
            });
        });

        it('does not throw before the callback is called', () => {
            expect(() => replicated(-1))
                .not.toThrow();
        });
    });
});

describe(reversed, () => {
    it('creates a reversed shallow copy of an array', () => {
        expect(reversed(alphabet))
            .toStrictEqual(['f', 'e', 'd', 'c', 'b', 'a']);
        expect(reversed(alphabet))
            .not.toBe(alphabet);
    });

    describe('when the array is sparse', () => {
        it('replaces the holes with `undefined`', () => {
            expect(reversed(withHole))
                .toStrictEqual([1, 2, undefined]);
        });
    });
});

describe(sorted, () => {
    describe('sorted(array)', () => {
        it('creates a sorted shallow copy of an array', () => {
            expect(sorted(alphabet))
                .toStrictEqual(alphabet);
            expect(sorted(alphabet))
                .not.toBe(alphabet);
            expect(sorted([1, 2, 10, 20]))
                .toStrictEqual([1, 10, 2, 20]);
        });

        describe('when the array is sparse', () => {
            it('replaces the holes with `undefined`', () => {
                expect(sorted(withHole))
                    .toStrictEqual([1, 2, undefined]);
            });
        });
    });

    describe('sorted(array, order)', () => {
        it('creates a sorted shallow copy of an array ordered by the given compare function', () => {
            expect(sorted([1, 2, 10, 20], descending))
                .toStrictEqual([20, 10, 2, 1]);
        });
    });

    describe('sorted()', () => {
        it('returns a shallow copy of a given array', () => {
            expect(sorted()(alphabet))
                .not.toBe(alphabet);
            expect(sorted()([1, 2, 10, 20]))
                .toStrictEqual([1, 10, 2, 20]);
        });

        describe('when the array is sparse', () => {
            it('replaces the holes with `undefined`', () => {
                expect(sorted()(withHole))
                    .toStrictEqual([1, 2, undefined]);
            });
        });
    });

    describe('sorted(order)', () => {
        it('returns a shallow copy of a given array ordered by the given "order" function', () => {
            expect(sorted(descending)([1, 2, 10, 20]))
                .toStrictEqual([20, 10, 2, 1]);
        });
    });
});

describe(unique, () => {
    it('creates an array with all unique elements keeping the order of the first elements', () => {
        expect(unique([]))
            .toStrictEqual([]);
        expect(unique([0, 0, 0]))
            .toStrictEqual([0]);
        expect(unique(['a', 'b', 'c', 'd', 'd', 'c', 'b', 'a']))
            .toStrictEqual(['a', 'b', 'c', 'd']);
        expect(unique(alphabet))
            .toStrictEqual(alphabet);
    });

    it('keeps the first NaN', () => {
        expect(unique([Number.NaN]))
            .toStrictEqual([Number.NaN]);
        expect(unique([Number.NaN, Number.NaN, 1]))
            .toStrictEqual([Number.NaN, 1]);
    });

    it('compares objects by reference', () => {
        expect(unique([{}, {}]))
            .toStrictEqual([{}, {}]);
    });

    it('keeps the sign of the first zero', () => {
        expect(unique([-0, 0]))
            .toStrictEqual([-0]);
        expect(unique([0, -0]))
            .toStrictEqual([0]);
    });

    it('skips the holes of a sparse array', () => {
        expect(unique(withHole))
            .toStrictEqual([2, 1]);
    });

    it('keeps the first `undefined`', () => {
        expect(unique([undefined, 1, undefined]))
            .toStrictEqual([undefined, 1]);
    });
});

describe(wrapped, () => {
    describe('when given an array', () => {
        it('returns the given array', () => {
            const letters: string[] = ['a', 'b', 'c'];

            expect(wrapped(letters))
                .toBe(letters);
        });

        describe('when the element type is an array', () => {
            it('does not wrap the given array', () => {
                expect(wrapped<number[]>([1, 2]))
                    .toStrictEqual([1, 2]);
            });
        });
    });

    describe('when given a non-array value', () => {
        it('returns an array with the given value as the only element', () => {
            expect(wrapped({}))
                .toStrictEqual([{}]);
            expect(wrapped(0))
                .toStrictEqual([0]);
        });
    });
});

/**
 * Wraps a given `input` into an array, unless it is an array.
 */
function elementsOf(input: number | number[]): number[] {
    return isArray(input) ? input : [input];
}

/**
 * Wraps a given `input` into an array, unless it is an array, and keeps a `readonly` array.
 */
function readonlyElementsOf(input: string | readonly string[]): readonly string[] {
    return isArray(input) ? input : [input];
}

/**
 * Returns a given `input`, if it passes the {@linkcode isArray} check.
 * TSC must not assume that the type of the elements of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringArray<T>(input: string[] | T): string[] | null {
    // @ts-expect-error -- TS2322: The type of the elements of the type `T` is unknown.
    return isArray(input) ? input : null;
}

/**
 * An object type that does not declare the type of the elements.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isArray} check.
 * TSC must not assume that the type of the elements of a {@linkcode Tagged} value is a `string`.
 */
function taggedArray(input: string[] | Tagged): string[] | null {
    // @ts-expect-error -- TS2322: The type of the elements of a `Tagged` value is unknown.
    return isArray(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isArray} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfArray<T>(input: string[] | T): unknown {
    return isArray(input) ? input[0] : null;
}

/**
 * TSC must not assume that the content type is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function textOfArray<T>(input: string[] | T): string | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isArray(input) ? input[0] : null;
}

function unknownArray(input: unknown): string[] | null {
    // @ts-expect-error -- The type of the elements of an `unknown` value is unknown.
    return isArray(input) ? input : null;
}

function otherThanArray(input: number[] | string): string | null {
    return isArray(input) ? null : input;
}

function eitherOfArray<T, U>(input: T[] | U[]): T[] | U[] | null {
    return isArray(input) ? input : null;
}

/**
 * The documented alternative to {@linkcode isArray} for an object type that is never an array.
 */
function exactArray(input: Tagged | Tagged[]): Tagged[] | null {
    return Array.isArray(input) ? input : null;
}

describe(isArray, () => {
    describe('when `Array.isArray()` is used instead for a union with another object type', () => {
        it('excludes the other object type', () => {
            const input = [{ tag: 'a' }];

            expect(exactArray(input)).toBe(input);
            expect(exactArray({ tag: 'a' })).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the elements', () => {
            const input = [1];

            expect(unknownArray(input)).toBe(input);
            expect(unknownArray('other')).toBeNull();
        });
    });

    describe('when the input is a union of an array and a primitive', () => {
        it('excludes the array from the type in the false branch', () => {
            expect(otherThanArray('other')).toBe('other');
            expect(otherThanArray([1])).toBeNull();
        });
    });

    describe('when the input is a union of array types with different type parameters', () => {
        it('keeps each type', () => {
            const input = [1];

            expect(eitherOfArray(input)).toBe(input);
        });
    });

    describe('when given value is an array', () => {
        it('returns true', () => {
            expect(isArray(['0', 0]))
                .toBe(true);
        });
    });

    describe('when given value is not an array', () => {
        it('returns false', () => {
            expect(isArray(0))
                .toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('keeps the type of the elements', () => {
            const input: (number[] | string[] | string)[] = [[0], ['0'], '0'];
            const output: (number[] | string[])[] = input.filter(value => isArray(value));
            // @ts-expect-error -- TS2322: The type of the elements can be a `number`.
            const outputString: string[][] = input.filter(value => isArray(value));

            expect(output).toStrictEqual([[0], ['0']]);
            expect(outputString).toStrictEqual(output);
        });
    });

    describe('when the type of the elements is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = [0];

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isArray<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the type of the elements', () => {
        it('does not claim the type of the elements for a type parameter', () => {
            const input = [0];

            expect(stringArray(input)).toBe(input);
            expect(stringArray(0)).toBeNull();
        });

        it('does not claim the type of the elements for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (string[] | object)[] = [[0]];
            // @ts-expect-error -- TS2322: The type of the elements of the `object` is unknown.
            const output: string[][] = input.filter(value => isArray(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each type of the elements', () => {
            const input: (number[] | string[] | boolean)[] = [
                [0],
                ['0'],
                true,
            ];
            const output: (number[] | string[])[] = input.filter(value => isArray(value));

            expect(output).toStrictEqual([[0], ['0']]);
        });
    });

    describe('when given a union of a value and an array of the same type', () => {
        it('narrows to the array', () => {
            expect(elementsOf(0)).toStrictEqual([0]);
            expect(elementsOf([0])).toStrictEqual([0]);
            expect(readonlyElementsOf('0')).toStrictEqual(['0']);
            expect(readonlyElementsOf(['0'])).toStrictEqual(['0']);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the type of the elements of the object', () => {
            const input = Object.assign([0], { tag: 'id' });

            expect(taggedArray(input)).toBe(input);
            expect(taggedArray({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfArray([1])).toBe(1);
            expect(contentOfArray('other')).toBeNull();
            expect(textOfArray([1])).toBe(1);
        });
    });
});

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotArray} check.
 * TSC must not assume that the type of the elements of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringUnlessNotArray<T>(input: string[] | T): string[] | null {
    // @ts-expect-error -- TS2322: The type of the elements of the type `T` is unknown.
    return isNotArray(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotArray} check.
 * TSC must not assume that the type of the elements of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotArray(input: string[] | Tagged): string[] | null {
    // @ts-expect-error -- TS2322: The type of the elements of a `Tagged` value is unknown.
    return isNotArray(input) ? null : input;
}

function neverUnlessNotArray(input: unknown): null {
    if (isNotArray(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except an array.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotArray(input: number[] | string): string | null {
    return isNotArray(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotArray<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotArray(input) ? input : null;
}

function tagOfNotArray(input: number[] | Tagged): string | null {
    return isNotArray(input) ? input.tag : null;
}

function otherThanNotArray<T, U>(input: T[] | U[]): T[] | U[] | null {
    return isNotArray(input) ? null : input;
}

describe(isNotArray, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotArray('other')).toBe('other');
            expect(neverUnlessNotArray([1])).toBeNull();
        });
    });

    describe('when the input is a union of an array and another type', () => {
        it('excludes only the array from the type', () => {
            expect(primitiveNotArray('other')).toBe('other');
            expect(primitiveNotArray([1])).toBeNull();
            expect(tagOfNotArray({ tag: 'a' })).toBe('a');
            expect(tagOfNotArray([1])).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotArray(1)).toBe(1);
            expect(genericNotArray([1])).toBeNull();
        });
    });

    describe('when the input is a union of array types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input = [1];

            expect(otherThanNotArray(input)).toBe(input);
        });
    });

    describe('when given value is not an array', () => {
        it('returns true', () => {
            expect(isNotArray('0'))
                .toBe(true);
        });
    });

    describe('when given value is an array', () => {
        it('returns false', () => {
            expect(isNotArray(['0', 0]))
                .toBe(false);
        });
    });

    describe('when given a union with a type that does not declare the type of the elements', () => {
        it('does not claim the type of the elements in the false branch', () => {
            const input = [0];

            expect(stringUnlessNotArray(input)).toBe(input);
            expect(stringUnlessNotArray(0)).toBeNull();
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('excludes each `Array` type', () => {
            const input: (number[] | string[] | boolean)[] = [[0], true];
            const output: boolean[] = input.filter(isNotArray);

            expect(output).toStrictEqual([true]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the type of the elements in the false branch', () => {
            const input = Object.assign([0], { tag: 'id' });

            expect(taggedUnlessNotArray(input)).toBe(input);
            expect(taggedUnlessNotArray({ tag: 'id' })).toBeNull();
        });

        it('excludes only the other types in the true branch', () => {
            const input: (number[] | Tagged)[] = [[0], { tag: 'id' }];
            const output: Tagged[] = input.filter(value => isNotArray(value));

            expect(output).toStrictEqual([{ tag: 'id' }]);
        });
    });
});

/**
 * A return type that a consumer declares with the exported {@linkcode AsArray} type.
 */
function declaredArray(input: number[] | string): AsArray<number[] | string> | null {
    return isArray(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotArray} type.
 */
function declaredNotArray(input: number[] | string): AsNotArray<number[] | string> | null {
    return isNotArray(input) ? input : null;
}

describe('type AsArray', () => {
    it('is the type of a value that passes the `isArray()` guard', () => {
        const value: number[] = [1];
        const output: number[] | null = declaredArray(value);

        expect(output).toBe(value);
        expect(declaredArray('a')).toBeNull();
    });
});

describe('type AsNotArray', () => {
    it('is the type of a value that passes the `isNotArray()` guard', () => {
        const output: string | null = declaredNotArray('a');

        expect(output).toBe('a');
        expect(declaredNotArray([1])).toBeNull();
    });
});
