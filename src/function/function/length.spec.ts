import { describe, expect, it } from '@jest/globals';

import { hasLength, isEmpty, isNotEmpty, length, toLongest, toShortest } from './length';

describe(isEmpty, () => {
    describe('when a given value length is less or equal to 0', () => {
        it('returns true', () => {
            expect(isEmpty({ length: 0 }))
                .toBe(true);
            expect(isEmpty({ length: -1 }))
                .toBe(true);
            expect(isEmpty(() => null))
                .toBe(true);
        });
    });

    describe('when a given value length is greater than 0', () => {
        it('returns false', () => {
            expect(isEmpty({ length: 1 }))
                .toBe(false);
            expect(isEmpty((value: number) => value))
                .toBe(false);
        });
    });
});

describe(isNotEmpty, () => {
    describe('when a given value length is greater than 0', () => {
        it('returns true', () => {
            expect(isNotEmpty({ length: 1 }))
                .toBe(true);
            expect(isNotEmpty((value: number) => value))
                .toBe(true);
        });
    });

    describe('when a given value length is less or equal to 0', () => {
        it('returns false', () => {
            expect(isNotEmpty({ length: 0 }))
                .toBe(false);
            expect(isNotEmpty({ length: -1 }))
                .toBe(false);
            expect(isNotEmpty(() => null))
                .toBe(false);
        });
    });
});

describe(length, () => {
    describe('when given an array', () => {
        it('returns the length of the array', () => {
            expect(length([]))
                .toBe(0);
            expect(length(['a', 'b', 'c']))
                .toBe(3);
        });
    });

    describe('when given a function', () => {
        it('returns the number of function arguments', () => {
            expect(length((a: number): number => a))
                .toBe(1);
        });

        it('does not count variadic argument', () => {
            expect(length((...a: number[]): number[] => a))
                .toBe(0);
        });
    });

    describe('when given a string', () => {
        it('returns the length of the string', () => {
            expect(length('')).toBe(0);
            expect(length('abc')).toBe(3);
        });
    });
});

describe(hasLength, () => {
    describe('hasLength(length)', () => {
        describe('when the input value has a given `length`', () => {
            it('returns true', () => {
                expect(hasLength(0)(''))
                    .toBe(true);
                expect(hasLength(1)(['']))
                    .toBe(true);
            });
        });

        describe('when the input value does not have a given `length`', () => {
            it('returns false', () => {
                expect(hasLength(0)(['']))
                    .toBe(false);
                expect(hasLength(1)(''))
                    .toBe(false);
            });
        });
    });
});

describe(toLongest, () => {
    it('reduces multiple arrays to the longest array', () => {
        expect([
            [0, 1, 2],
            [0, 1],
            [0],
        ].reduce(toLongest)).toStrictEqual([0, 1, 2]);
    });

    it('reduces array of strings to the longest string', () => {
        expect([
            'Hi',
            'Hello',
            'Hello, World',
        ].reduce(toLongest)).toBe('Hello, World');
    });

    it('includes the initial value when determining the longest array', () => {
        expect([
            [0, 1, 2],
            [0, 1],
            [0],
        ].reduce(toLongest, [0, 1, 2, 3])).toStrictEqual([0, 1, 2, 3]);
    });

    describe('when both values have the same length', () => {
        it('returns the second value', () => {
            expect(toLongest('ab', 'cd')).toBe('cd');
        });
    });

    it('reduces an array to the last of the longest values', () => {
        expect(['a', 'bc', 'de', 'f'].reduce(toLongest)).toBe('de');
    });

    describe('when the array is empty', () => {
        it('reduces the array to the given initial value', () => {
            const numbers: number[][] = [];
            const strings: string[] = [];

            expect(numbers.reduce(toLongest, []))
                .toStrictEqual([]);
            expect(numbers.reduce(toLongest, [0]))
                .toStrictEqual([0]);
            expect(strings.reduce(toLongest, ''))
                .toBe('');
        });
    });
});

describe(toShortest, () => {
    it('reduces multiple arrays to the shortest array', () => {
        expect([
            [0, 1, 2],
            [0, 1],
            [0],
        ].reduce(toShortest)).toStrictEqual([0]);
    });

    it('reduces array of strings to the shortest string', () => {
        expect([
            'Hello, World',
            'Hello',
            'Hi',
        ].reduce(toShortest)).toBe('Hi');
    });

    it('includes the initial value when determining the shortest array', () => {
        expect([
            [0, 1, 2],
            [0, 1],
            [0],
        ].reduce(toShortest, [])).toStrictEqual([]);
    });

    describe('when both values have the same length', () => {
        it('returns the second value', () => {
            expect(toShortest('ab', 'cd')).toBe('cd');
        });
    });

    it('reduces an array to the last of the shortest values', () => {
        expect(['abc', 'd', 'ef', 'g'].reduce(toShortest)).toBe('g');
    });

    describe('when the array is empty', () => {
        it('reduces the array to the given initial value', () => {
            const numbers: number[][] = [];

            expect(numbers.reduce(toShortest, []))
                .toStrictEqual([]);
            expect(numbers.reduce(toShortest, [0]))
                .toStrictEqual([0]);
        });
    });
});
