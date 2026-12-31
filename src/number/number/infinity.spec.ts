import { describe, expect, it } from '@jest/globals';

import { assertIsFinite, isFinite, isInfinity } from './infinity';

// These functions use a number in the false branch of a predicate.
// A type guard on a `number` alias narrows that branch to `never`, and `toFixed()` does not compile.
function notInfinity(value: number): string {
    return isInfinity(value) ? 'infinity' : value.toFixed(1);
}

function notFinite(value: number): string {
    return isFinite(value) ? 'finite' : value.toFixed(1);
}

describe(isInfinity, () => {
    describe('when given a positive infinity', () => {
        it('returns true', () => {
            // eslint-disable-next-line unicorn/prefer-number-properties -- test value
            expect(isInfinity(Infinity)).toBe(true);
            expect(isInfinity(Number.POSITIVE_INFINITY)).toBe(true);
        });
    });

    describe('when given a negative infinity', () => {
        it('returns true', () => {
            // eslint-disable-next-line unicorn/prefer-number-properties -- test value
            expect(isInfinity(-Infinity)).toBe(true);
            expect(isInfinity(Number.NEGATIVE_INFINITY)).toBe(true);
        });
    });

    describe('when given NaN', () => {
        it('returns false', () => {
            expect(isInfinity(Number.NaN)).toBe(false);
        });
    });

    describe('when given a number', () => {
        it('returns false', () => {
            expect(isInfinity(Math.PI)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notInfinity(1.5)).toBe('1.5');
        });
    });
});

describe(isFinite, () => {
    describe('when given a positive infinity', () => {
        it('returns false', () => {
            // eslint-disable-next-line unicorn/prefer-number-properties -- test value
            expect(isFinite(Infinity)).toBe(false);
            expect(isFinite(Number.POSITIVE_INFINITY)).toBe(false);
        });
    });

    describe('when given a negative infinity', () => {
        it('returns false', () => {
            // eslint-disable-next-line unicorn/prefer-number-properties -- test value
            expect(isFinite(-Infinity)).toBe(false);
            expect(isFinite(Number.NEGATIVE_INFINITY)).toBe(false);
        });
    });

    describe('when given NaN', () => {
        it('returns false', () => {
            expect(isFinite(Number.NaN)).toBe(false);
        });
    });

    describe('when given an infinity', () => {
        it('keeps the number type in the false branch', () => {
            expect(notFinite(Number.POSITIVE_INFINITY)).toBe('Infinity');
        });
    });

    describe('when given a finite number', () => {
        it('returns true', () => {
            expect(isFinite(Math.PI)).toBe(true);
        });
    });
});

describe(assertIsFinite, () => {
    describe('assertIsFinite(value)', () => {
        describe('when given a positive infinity', () => {
            it('throws an exception', () => {
                expect(() => assertIsFinite(Number.POSITIVE_INFINITY))
                    .toThrow('`value` must be `FiniteNumber`, but was `Infinity`');
                // eslint-disable-next-line unicorn/prefer-number-properties -- test value
                expect(() => assertIsFinite(Infinity))
                    .toThrow('`value` must be `FiniteNumber`, but was `Infinity`');
            });
        });

        describe('when given a negative infinity', () => {
            it('throws an exception', () => {
                expect(() => assertIsFinite(Number.NEGATIVE_INFINITY))
                    .toThrow('`value` must be `FiniteNumber`, but was `-Infinity`');
                // eslint-disable-next-line unicorn/prefer-number-properties -- test value
                expect(() => assertIsFinite(-Infinity))
                    .toThrow('`value` must be `FiniteNumber`, but was `-Infinity`');
            });
        });

        describe('when given NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsFinite(Number.NaN))
                    .toThrow('`value` must be `FiniteNumber`, but was `NaN`');
            });
        });

        describe('when given a finite number', () => {
            it('does not throw', () => {
                expect(() => assertIsFinite(Math.PI)).not.toThrow();
                expect(() => assertIsFinite(0)).not.toThrow();
                expect(() => assertIsFinite(-42)).not.toThrow();
            });
        });
    });

    describe('assertIsFinite(name, value)', () => {
        describe('when given a positive infinity', () => {
            it('throws an exception', () => {
                expect(() => assertIsFinite('x', Number.POSITIVE_INFINITY))
                    .toThrow('`x` must be `FiniteNumber`, but was `Infinity`');
                // eslint-disable-next-line unicorn/prefer-number-properties -- test value
                expect(() => assertIsFinite('x', Infinity))
                    .toThrow('`x` must be `FiniteNumber`, but was `Infinity`');
            });
        });

        describe('when given a negative infinity', () => {
            it('throws an exception', () => {
                expect(() => assertIsFinite('x', Number.NEGATIVE_INFINITY))
                    .toThrow('`x` must be `FiniteNumber`, but was `-Infinity`');
                // eslint-disable-next-line unicorn/prefer-number-properties -- test value
                expect(() => assertIsFinite('x', -Infinity))
                    .toThrow('`x` must be `FiniteNumber`, but was `-Infinity`');
            });
        });

        describe('when given NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsFinite('x', Number.NaN))
                    .toThrow('`x` must be `FiniteNumber`, but was `NaN`');
            });
        });

        describe('when given a finite number', () => {
            it('does not throw', () => {
                expect(() => assertIsFinite('x', Math.PI)).not.toThrow();
                expect(() => assertIsFinite('x', 0)).not.toThrow();
                expect(() => assertIsFinite('x', -42)).not.toThrow();
            });
        });
    });
});
