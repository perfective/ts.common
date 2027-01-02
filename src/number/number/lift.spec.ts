import { describe, expect, it } from '@jest/globals';

import { exponential, fixed, precision } from './lift';

describe(exponential, () => {
    describe('exponential(n)', () => {
        it('formats negative numbers, NaN, and Infinity', () => {
            expect(exponential(1)(-1234)).toBe('-1.2e+3');
            expect(exponential(1)(Number.NaN)).toBe('NaN');
            expect(exponential(1)(Number.NEGATIVE_INFINITY)).toBe('-Infinity');
        });

        it('returns a string representation of a number in exponential notation', () => {
            expect(exponential(0)(Math.PI))
                .toBe('3e+0');
            expect(exponential(0)(3_141_592_653_589_793))
                .toBe('3e+15');
            expect(exponential(15)(Math.PI))
                .toBe('3.141592653589793e+0');
            expect(exponential(16)(31_415_926_535_897_932))
                .toBe('3.1415926535897932e+16');
        });

        /* eslint-disable no-loss-of-precision -- precision failure test */
        it('only keeps about 17 decimal places of precision', () => {
            expect(exponential(16)(3.141_592_653_589_793_2))
                .toBe('3.1415926535897931e+0');
            expect(exponential(17)(314_159_265_358_979_323))
                .toBe('3.14159265358979328e+17');
            expect(exponential(20)(3.141_592_653_589_793_238_46))
                .toBe('3.14159265358979311600e+0');
            expect(exponential(20)(314_159_265_358_979_323_846))
                .toBe('3.14159265358979334144e+20');
        });
        /* eslint-enable no-loss-of-precision */
    });
});

describe(fixed, () => {
    describe('fixed(n)', () => {
        it('formats negative numbers, NaN, and Infinity', () => {
            expect(fixed(1)(-1234)).toBe('-1234.0');
            expect(fixed(1)(Number.NaN)).toBe('NaN');
            expect(fixed(1)(Number.NEGATIVE_INFINITY)).toBe('-Infinity');
        });

        describe('when the absolute value is 1e21 or greater', () => {
            it('returns exponential notation', () => {
                expect(fixed(2)(1e21)).toBe('1e+21');
                expect(fixed(2)(-1e21)).toBe('-1e+21');
            });
        });

        it('returns a string representation of a number in fixed-point notation', () => {
            expect(fixed(0)(Math.PI))
                .toBe('3');
            expect(fixed(0)(31_415_926_535_897_932))
                .toBe('31415926535897932');
            expect(fixed(15)(Math.PI))
                .toBe('3.141592653589793');
            expect(fixed(15)(31_415_926_535_897_932))
                .toBe('31415926535897932.000000000000000');
            expect(fixed(20)(31_415_926_535_897_932))
                .toBe('31415926535897932.00000000000000000000');
        });

        /* eslint-disable no-loss-of-precision -- precision failure test */
        it('only keeps about 17 decimal places of precision', () => {
            expect(fixed(16)(3.141_592_653_589_793_2))
                .toBe('3.1415926535897931');
            expect(fixed(17)(314_159_265_358_979_323))
                .toBe('314159265358979328.00000000000000000');
            expect(fixed(20)(Math.PI))
                .toBe('3.14159265358979311600');
            expect(fixed(20)(3.141_592_653_589_793_238_46))
                .toBe('3.14159265358979311600');
            expect(fixed(20)(314_159_265_358_979_323_846))
                .toBe('314159265358979334144.00000000000000000000');
        });
        /* eslint-enable no-loss-of-precision */
    });
});

describe(precision, () => {
    describe('precision(n)', () => {
        it('formats negative numbers, NaN, and Infinity', () => {
            expect(precision(2)(-1234)).toBe('-1.2e+3');
            expect(precision(2)(Number.NaN)).toBe('NaN');
            expect(precision(2)(Number.NEGATIVE_INFINITY)).toBe('-Infinity');
        });

        it('returns a string representation of a number with a given precision', () => {
            expect(precision(1)(Math.PI))
                .toBe('3');
            expect(precision(5)(Math.PI))
                .toBe('3.1416');
            expect(precision(16)(Math.PI))
                .toBe('3.141592653589793');
        });

        /* eslint-disable no-loss-of-precision -- precision failure test */
        it('only keeps about 17 decimal places of precision', () => {
            expect(precision(17)(3.141_592_653_589_793_2))
                .toBe('3.1415926535897931');
            expect(precision(21)(3.141_592_653_589_793_238_46))
                .toBe('3.14159265358979311600');
        });
        /* eslint-enable no-loss-of-precision */
    });
});
