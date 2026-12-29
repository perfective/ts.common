import { describe, expect, it } from '@jest/globals';

import { isNatural } from './natural';

// Uses a number in the false branch of the predicate.
// A type guard on the `Natural` alias narrows the false branch to `never`, and `toFixed()` does not compile.
function notNatural(value: number): string {
    return isNatural(value) ? 'natural' : value.toFixed(1);
}

describe(isNatural, () => {
    describe('when value is a positive integer', () => {
        it('returns true', () => {
            expect(isNatural(1))
                .toBe(true);
        });
    });

    describe('when value is zero', () => {
        it('returns true', () => {
            expect(isNatural(0))
                .toBe(true);
        });
    });

    describe('when value is a maximum safe integer', () => {
        it('returns true', () => {
            expect(isNatural(Number.MAX_SAFE_INTEGER))
                .toBe(true);
        });
    });

    describe('when value is maximum value', () => {
        it('returns true', () => {
            expect(isNatural(Number.MAX_VALUE))
                .toBe(true);
        });
    });

    describe('when value is a positive infinity', () => {
        it('returns false', () => {
            expect(isNatural(Number.POSITIVE_INFINITY))
                .toBe(false);
        });
    });

    describe('when value is a negative integer', () => {
        it('returns false', () => {
            expect(isNatural(-1))
                .toBe(false);
        });
    });

    describe('when value is a float', () => {
        it('returns false', () => {
            expect(isNatural(Math.PI))
                .toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNatural(1.5))
                .toBe('1.5');
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isNatural(Number.NaN))
                .toBe(false);
        });
    });
});
