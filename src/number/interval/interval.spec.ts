import { describe, expect, it } from '@jest/globals';

import {
    Interval,
    interval,
    intervalFromNullable,
    intervalFromPair,
    intervalFromValues,
    isInInterval,
    isInLeftOpenInterval,
    isInOpenInterval,
    isInRightOpenInterval,
} from './interval';

const segment: Interval = {
    min: 2.71,
    max: Math.PI,
};

const unbounded: Interval = {
    min: Number.NEGATIVE_INFINITY,
    max: Number.POSITIVE_INFINITY,
};

describe(interval, () => {
    describe('when the first argument is less than the second argument', () => {
        it('returns an Interval', () => {
            expect(interval(2.71, Math.PI))
                .toStrictEqual({
                    min: 2.71,
                    max: Math.PI,
                });
        });
    });

    describe('when the first argument is equal to the second argument', () => {
        it('returns an Interval', () => {
            expect(interval(2.71, 2.71))
                .toStrictEqual({
                    min: 2.71,
                    max: 2.71,
                });
        });
    });

    describe('when the first argument is greater than the second argument', () => {
        it('returns null', () => {
            expect(interval(Math.PI, 2.71))
                .toBeNull();
        });
    });

    describe('when either argument is NaN', () => {
        it('returns null', () => {
            expect(interval(Number.NaN, Math.PI)).toBeNull();
            expect(interval(2.71, Number.NaN)).toBeNull();
            expect(interval(Number.NaN, Number.NaN)).toBeNull();
        });
    });
});

describe(intervalFromPair, () => {
    describe('when the first element of the pair is less than or equal to the second element', () => {
        it('creates an Interval', () => {
            expect(intervalFromPair([2.71, Math.PI]))
                .toStrictEqual({
                    min: 2.71,
                    max: Math.PI,
                });
        });
    });

    describe('when the first element of the pair is greater than the second element', () => {
        it('returns null', () => {
            expect(intervalFromPair([Math.PI, 2.71]))
                .toBeNull();
        });
    });

    describe('when either element of the pair is NaN', () => {
        it('returns null', () => {
            expect(intervalFromPair([Number.NaN, Math.PI])).toBeNull();
            expect(intervalFromPair([2.71, Number.NaN])).toBeNull();
        });
    });
});

describe(intervalFromValues, () => {
    describe('when given a non-empty array', () => {
        it('returns an interval with minimum and maximum elements', () => {
            expect(intervalFromValues([0]))
                .toStrictEqual(interval(0, 0));
            expect(intervalFromValues([-1, 0, 1, 3, 5, 7, 11]))
                .toStrictEqual(interval(-1, 11));
        });
    });

    describe('when given a readonly array', () => {
        it('returns an interval with minimum and maximum elements', () => {
            expect(intervalFromValues([1, 0, 2] as const))
                .toStrictEqual(interval(0, 2));
        });
    });

    describe('when given an array with NaN values', () => {
        it('returns an interval with minimum and maximum elements, ignoring NaN', () => {
            expect(intervalFromValues([Number.NaN, 1, 2]))
                .toStrictEqual(interval(1, 2));
            expect(intervalFromValues([3, Number.NaN, -1, Number.NaN]))
                .toStrictEqual(interval(-1, 3));
        });
    });

    // 200,000 values are above the argument limit of a call in V8 and JavaScriptCore,
    // so a spread of the array into one Math.min() or Math.max() call throws RangeError.
    describe('when given a large array', () => {
        it('returns an interval with minimum and maximum elements', () => {
            const values = Array.from({ length: 200_000 }, (_, index) => index);

            expect(intervalFromValues(values))
                .toStrictEqual(interval(0, 199_999));
        });
    });

    describe('when given an array with only NaN values', () => {
        it('returns null', () => {
            expect(intervalFromValues([Number.NaN]))
                .toBeNull();
        });
    });

    describe('when given an empty array', () => {
        it('returns null', () => {
            expect(intervalFromValues([]))
                .toBeNull();
        });
    });
});

describe(intervalFromNullable, () => {
    describe('intervalFromNullable(null, number)', () => {
        it('returns left-unbounded interval with min of negative infinity', () => {
            expect(intervalFromNullable(null, 0))
                .toStrictEqual(interval(Number.NEGATIVE_INFINITY, 0));
        });
    });

    describe('intervalFromNullable(NaN, number)', () => {
        it('returns left-unbounded interval with min of negative infinity', () => {
            expect(intervalFromNullable(Number.NaN, 0))
                .toStrictEqual(interval(Number.NEGATIVE_INFINITY, 0));
        });
    });

    describe('intervalFromNullable(number, null)', () => {
        it('returns right-unbounded interval with max of positive infinity', () => {
            expect(intervalFromNullable(0, null))
                .toStrictEqual(interval(0, Number.POSITIVE_INFINITY));
        });
    });

    describe('intervalFromNullable(number, NaN)', () => {
        it('returns a right-unbounded interval with max of positive infinity', () => {
            expect(intervalFromNullable(0, Number.NaN))
                .toStrictEqual(interval(0, Number.POSITIVE_INFINITY));
        });
    });

    describe('intervalFromNullable(null, null)', () => {
        describe('when min is negative infinity and max is positive infinity', () => {
            it('returns unbounded interval', () => {
                expect(intervalFromNullable(null, null))
                    .toStrictEqual(interval(Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY));
            });
        });
    });

    describe('intervalFromNullable(NaN, NaN)', () => {
        describe('when min is negative infinity and max is positive infinity', () => {
            it('returns unbounded interval', () => {
                expect(intervalFromNullable(Number.NaN, Number.NaN))
                    .toStrictEqual(interval(Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY));
            });
        });
    });

    describe('intervalFromNullable(number, number)', () => {
        describe('when min is greater than max', () => {
            it('returns null', () => {
                expect(intervalFromNullable(Math.PI, 2.71))
                    .toBeNull();
            });
        });

        describe('min is less or equal to max', () => {
            it('returns a bounded interval', () => {
                expect(intervalFromNullable(2.71, Math.PI))
                    .toStrictEqual(interval(2.71, Math.PI));
            });
        });
    });
});

describe(isInInterval, () => {
    describe('isInInterval(Interval)', () => {
        describe('when the input is less than Interval.min', () => {
            it(`returns false`, () => {
                expect(isInInterval(segment)(2)).toBe(false);
            });
        });

        describe('when the input is equal to Interval.min', () => {
            it(`returns true`, () => {
                expect(isInInterval(segment)(2.71)).toBe(true);
            });
        });

        describe('when the input is greater than Interval.min and less than Interval.max', () => {
            it(`returns true`, () => {
                expect(isInInterval(segment)(3)).toBe(true);
            });
        });

        describe('when the value is equal to Interval.max', () => {
            it(`returns true`, () => {
                expect(isInInterval(segment)(Math.PI)).toBe(true);
            });
        });

        describe('when the value is greater than Interval.max', () => {
            it(`returns false`, () => {
                expect(isInInterval(segment)(4)).toBe(false);
            });
        });

        describe('when the input is NaN', () => {
            it('returns false', () => {
                expect(isInInterval(segment)(Number.NaN)).toBe(false);
            });
        });

        describe('when the interval is unbounded', () => {
            it('treats the infinite endpoints as numbers', () => {
                expect(isInInterval(unbounded)(0)).toBe(true);
                expect(isInInterval(unbounded)(Number.NEGATIVE_INFINITY)).toBe(true);
                expect(isInInterval(unbounded)(Number.POSITIVE_INFINITY)).toBe(true);
            });
        });
    });
});

describe(isInOpenInterval, () => {
    describe('isInOpenInterval(interval)', () => {
        describe('when the value is less than Interval.min', () => {
            it(`returns false`, () => {
                expect(isInOpenInterval(segment)(2)).toBe(false);
            });
        });

        describe('when the value is equal to Interval.min', () => {
            it(`returns false`, () => {
                expect(isInOpenInterval(segment)(2.71)).toBe(false);
            });
        });

        describe('when the value is greater than Interval.min and less than Interval.max', () => {
            it(`returns true`, () => {
                expect(isInOpenInterval(segment)(3)).toBe(true);
            });
        });

        describe('when the value is equal to Interval.max', () => {
            it(`returns false`, () => {
                expect(isInOpenInterval(segment)(Math.PI)).toBe(false);
            });
        });

        describe('when the value is greater than Interval.max', () => {
            it(`returns false`, () => {
                expect(isInOpenInterval(segment)(4)).toBe(false);
            });
        });

        describe('when the input is NaN', () => {
            it('returns false', () => {
                expect(isInOpenInterval(segment)(Number.NaN)).toBe(false);
            });
        });

        describe('when the interval is unbounded', () => {
            it('treats the infinite endpoints as numbers', () => {
                expect(isInOpenInterval(unbounded)(0)).toBe(true);
                expect(isInOpenInterval(unbounded)(Number.NEGATIVE_INFINITY)).toBe(false);
                expect(isInOpenInterval(unbounded)(Number.POSITIVE_INFINITY)).toBe(false);
            });
        });
    });
});

describe(isInLeftOpenInterval, () => {
    describe('isInLeftOpenInterval(interval)', () => {
        describe('when the value is less than Interval.min', () => {
            it(`returns false`, () => {
                expect(isInLeftOpenInterval(segment)(2)).toBe(false);
            });
        });

        describe('when the value is equal to Interval.min', () => {
            it(`returns false`, () => {
                expect(isInLeftOpenInterval(segment)(2.71)).toBe(false);
            });
        });

        describe('when the value is greater than Interval.min and less than Interval.max', () => {
            it(`returns true`, () => {
                expect(isInLeftOpenInterval(segment)(3)).toBe(true);
            });
        });

        describe('when the value is equal to Interval.max', () => {
            it(`returns true`, () => {
                expect(isInLeftOpenInterval(segment)(Math.PI)).toBe(true);
            });
        });

        describe('when the value is greater than Interval.max', () => {
            it(`returns false`, () => {
                expect(isInLeftOpenInterval(segment)(4)).toBe(false);
            });
        });

        describe('when the input is NaN', () => {
            it('returns false', () => {
                expect(isInLeftOpenInterval(segment)(Number.NaN)).toBe(false);
            });
        });

        describe('when the interval is unbounded', () => {
            it('treats the infinite endpoints as numbers', () => {
                expect(isInLeftOpenInterval(unbounded)(0)).toBe(true);
                expect(isInLeftOpenInterval(unbounded)(Number.NEGATIVE_INFINITY)).toBe(false);
                expect(isInLeftOpenInterval(unbounded)(Number.POSITIVE_INFINITY)).toBe(true);
            });
        });
    });
});

describe(isInRightOpenInterval, () => {
    describe('isInRightOpenInterval(interval)', () => {
        describe('when the value is less than Interval.min', () => {
            it(`returns false`, () => {
                expect(isInRightOpenInterval(segment)(2)).toBe(false);
            });
        });

        describe('when the value is equal to Interval.min', () => {
            it(`returns true`, () => {
                expect(isInRightOpenInterval(segment)(2.71)).toBe(true);
            });
        });

        describe('when the value is greater than Interval.min and less than Interval.max', () => {
            it(`returns true`, () => {
                expect(isInRightOpenInterval(segment)(3)).toBe(true);
            });
        });

        describe('when the value is equal to Interval.max', () => {
            it(`returns false`, () => {
                expect(isInRightOpenInterval(segment)(Math.PI)).toBe(false);
            });
        });

        describe('when the value is greater than Interval.max', () => {
            it(`returns false`, () => {
                expect(isInRightOpenInterval(segment)(4)).toBe(false);
            });
        });

        describe('when the input is NaN', () => {
            it('returns false', () => {
                expect(isInRightOpenInterval(segment)(Number.NaN)).toBe(false);
            });
        });

        describe('when the interval is unbounded', () => {
            it('treats the infinite endpoints as numbers', () => {
                expect(isInRightOpenInterval(unbounded)(0)).toBe(true);
                expect(isInRightOpenInterval(unbounded)(Number.NEGATIVE_INFINITY)).toBe(true);
                expect(isInRightOpenInterval(unbounded)(Number.POSITIVE_INFINITY)).toBe(false);
            });
        });
    });
});
