import { describe, expect, it } from '@jest/globals';

import { absolute, difference, product, quotient, remainder, sum } from './arithmetic';

describe(sum, () => {
    it('is commutative', () => {
        expect(sum(2, 3))
            .toStrictEqual(sum(3, 2));
    });

    it('is associative for safe integers', () => {
        expect(sum(2, sum(3, 4)))
            .toStrictEqual(sum(sum(2, 3), 4));
    });

    it('has identity element 0', () => {
        expect(sum(2, 0))
            .toBe(2);
        expect(sum(0, 2))
            .toBe(2);
    });

    it('can be used to reduce an array of numbers', () => {
        expect([8, 5, 3, 2, 1].reduce(sum))
            .toBe(19);
    });
});

describe(difference, () => {
    it('is anti-commutative', () => {
        expect(difference(5, 3))
            .toStrictEqual(-difference(3, 5));
    });
});

describe(product, () => {
    it('is commutative', () => {
        expect(product(3, 5))
            .toStrictEqual(product(5, 3));
    });

    it('is associative for safe integers', () => {
        expect(product(3, product(5, 7)))
            .toStrictEqual(product(product(3, 5), 7));
    });

    it('is distributive for safe integers', () => {
        expect(product(3, sum(5, 7)))
            .toStrictEqual(sum(product(3, 5), product(3, 7)));
    });

    it('has identity element 1', () => {
        expect(product(3, 1))
            .toBe(3);
        expect(product(1, 3))
            .toBe(3);
    });

    it('has zero property', () => {
        expect(product(3, 0))
            .toBe(0);
        expect(product(0, 3))
            .toBe(0);
    });

    describe('when multiplied by -1', () => {
        it('negates value', () => {
            expect(product(3, -1))
                .toBe(-3);
            expect(product(-1, -1))
                .toBe(1);
        });
    });

    it('can be used to reduce array of numbers', () => {
        expect([5, 7, 11, 13].reduce(product))
            .toBe(5005);
    });
});

describe(quotient, () => {
    it('returns a float number result of division of dividend by divisor', () => {
        expect(quotient(5, 2))
            .toBe(2.5);
    });

    describe('when the divisor is 0', () => {
        it('returns Infinity', () => {
            expect(quotient(5, 0))
                .toStrictEqual(Number.POSITIVE_INFINITY);
            expect(quotient(-5, 0))
                .toStrictEqual(Number.NEGATIVE_INFINITY);
            expect(quotient(5, -0))
                .toStrictEqual(Number.NEGATIVE_INFINITY);
        });
    });

    describe('when both the dividend and divisor are 0', () => {
        it('returns NaN', () => {
            expect(quotient(0, 0))
                .toBeNaN();
        });
    });
});

describe(remainder, () => {
    it('returns the remainder of division of dividend by divisor', () => {
        expect(remainder(5, 3))
            .toBe(2);
        expect(remainder(5.5, 2))
            .toBe(1.5);
    });

    it('has the sign of the dividend', () => {
        expect(remainder(-5, 3))
            .toBe(-2);
        expect(remainder(5, -3))
            .toBe(2);
        expect(remainder(-4, 2))
            .toBe(-0);
    });

    describe('when the divisor is 0', () => {
        it('returns NaN', () => {
            expect(remainder(5, 0))
                .toStrictEqual(Number.NaN);
        });
    });
});

describe(absolute, () => {
    describe('when input is a positive number', () => {
        it('returns the absolute value', () => {
            expect(absolute(5)).toBe(5);
        });
    });

    describe('when input is a negative number', () => {
        it('returns the absolute value', () => {
            expect(absolute(-5)).toBe(5);
        });
    });

    describe('when input is 0', () => {
        it('returns 0', () => {
            expect(absolute(0)).toBe(0);
            expect(absolute(-0)).toBe(0);
        });
    });

    describe('when input is -Infinity', () => {
        it('returns Infinity', () => {
            expect(absolute(Number.NEGATIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
        });
    });

    describe('when input is NaN', () => {
        it('throws an exception', () => {
            expect(() => absolute(Number.NaN))
                .toThrow('`value` must be `number`, but was `NaN`');
        });
    });
});
