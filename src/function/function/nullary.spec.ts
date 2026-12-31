import { describe, expect, it } from '@jest/globals';

import { constant, isNullary, naught, valueOf } from './nullary';

describe(isNullary, () => {
    describe('when the given function accepts no arguments', () => {
        it('returns true', () => {
            expect(isNullary(() => null))
                .toBe(true);
        });
    });

    describe('when the given function accepts at least one argument', () => {
        it('returns false', () => {
            expect(isNullary((a: number): number => a))
                .toBe(false);
        });
    });

    describe('when the first argument is variadic', () => {
        it('returns true', () => {
            expect(isNullary((...a: number[]): number[] => a)).toBe(true);
        });
    });

    describe('when the first argument has a default value', () => {
        it('returns true', () => {
            expect(isNullary((a: number = 0): number => a)).toBe(true);
        });
    });
});

describe(constant, () => {
    describe('constant(value)', () => {
        it('returns a given value', () => {
            expect(constant(Math.PI)()).toBe(Math.PI);
        });
    });
});

describe(naught, () => {
    it('returns undefined', () => {
        // eslint-disable-next-line @stylistic/max-len -- eslint statement
        // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression,jest/no-unnecessary-assertion -- testing void return
        expect(naught()).toBeUndefined();
    });
});

describe(valueOf, () => {
    describe('when a given value is a constant', () => {
        it('returns the given value', () => {
            expect(valueOf(Math.PI))
                .toBe(Math.PI);
        });
    });

    describe('when a given value is a function', () => {
        it('returns the result of the function', () => {
            expect(valueOf(constant(Math.PI)))
                .toBe(Math.PI);
        });

        it('calls the function without arguments', () => {
            expect(valueOf((...args: number[]): number => args.length))
                .toBe(0);
        });

        it('returns a function wrapped with constant()', () => {
            const output: (x: number) => number = valueOf(constant(Math.sqrt));

            expect(output).toBe(Math.sqrt);
        });
    });
});
