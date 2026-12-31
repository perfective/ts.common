import { describe, expect, it } from '@jest/globals';

import { includedIn, isEmpty, isNotEmpty } from './predicate';

const numbers: readonly number[] = [2.71, Math.PI];

describe(isEmpty, () => {
    describe('when given an empty array', () => {
        it('returns true', () => {
            expect(isEmpty([]))
                .toBe(true);
        });
    });

    describe('when given a non-empty array', () => {
        it('returns false', () => {
            expect(isEmpty(numbers))
                .toBe(false);
        });
    });
});

describe(isNotEmpty, () => {
    describe('when given a non-empty array', () => {
        it('returns true', () => {
            expect(isNotEmpty(numbers))
                .toBe(true);
        });
    });

    describe('when given an empty array', () => {
        it('returns false', () => {
            expect(isNotEmpty([]))
                .toBe(false);
        });
    });
});

describe(includedIn, () => {
    describe('includedIn(array)', () => {
        describe('when the input value is present in a given array', () => {
            it('returns true', () => {
                expect(includedIn(numbers)(Math.PI)).toBe(true);
            });
        });

        describe('when the input value is absent in a given array', () => {
            it('returns false', () => {
                expect(includedIn(numbers)(1.41)).toBe(false);
            });
        });
    });

    describe('includedIn(array, from)', () => {
        describe('when the input value is present in a given array at or after the `from` index', () => {
            it('returns true', () => {
                expect(includedIn([1.41, 1.73, 2.23], 1)(1.73)).toBe(true);
            });
        });

        describe('when the input value is absent in a given array at or after the `from` index', () => {
            it('returns false', () => {
                expect(includedIn([1.41, 1.73, 2.23], 2)(1.73)).toBe(false);
            });
        });
    });
});
