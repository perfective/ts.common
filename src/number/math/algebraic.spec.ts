import { describe, expect, it } from '@jest/globals';

// eslint-disable-next-line unicorn/name-replacements -- "VarArgs" is the established term for variadic arguments
import { cubeRoot, hypotenuse, l2norm, l2normVarArgs, power, powerOf, squareRoot } from './algebraic';

describe(cubeRoot, () => {
    describe('when input is a positive number', () => {
        it('returns the cube root of the given value', () => {
            expect(cubeRoot(8)).toBe(2);
            expect(cubeRoot(27)).toBe(3);
            expect(cubeRoot(1)).toBe(1);
        });
    });

    describe('when input is a negative number', () => {
        it('returns the cube root of the given value', () => {
            expect(cubeRoot(-8)).toBe(-2);
            expect(cubeRoot(-27)).toBe(-3);
            expect(cubeRoot(-1)).toBe(-1);
        });
    });

    describe('when input is zero', () => {
        it('returns 0', () => {
            expect(cubeRoot(0)).toBe(0);
        });
    });

    describe('when input is Infinity', () => {
        it('returns Infinity', () => {
            expect(cubeRoot(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
        });
    });

    describe('when input is -Infinity', () => {
        it('returns -Infinity', () => {
            expect(cubeRoot(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
        });
    });

    describe('when input is NaN', () => {
        it('throws an exception', () => {
            expect(() => cubeRoot(Number.NaN))
                .toThrow('`value` must be `number`, but was `NaN`');
        });
    });
});

describe(l2norm, () => {
    describe('l2norm(...values)', () => {
        describe('when input contains valid numbers', () => {
            it('returns the L2 norm of the given values', () => {
                expect(l2norm(3, 4)).toBe(5);
                expect(l2norm(1, 2, 2)).toBe(3);
                expect(l2norm(0, 0, 0)).toBe(0);
            });
        });

        describe('when input is empty', () => {
            it('returns 0', () => {
                const values: number[] = [];

                expect(l2norm()).toBe(0);
                expect(l2norm(...values)).toBe(0);
            });
        });

        describe('when input contains Infinity', () => {
            it('returns Infinity', () => {
                expect(l2norm(Number.POSITIVE_INFINITY, 1)).toBe(Number.POSITIVE_INFINITY);
                expect(l2norm(1, Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
            });
        });

        describe('when input contains NaN', () => {
            it('throws an exception', () => {
                expect(() => l2norm(Number.NaN, 1))
                    .toThrow('`values` must be `number[]`, but contains `NaN`');
                expect(() => l2norm(1, Number.NaN))
                    .toThrow('`values` must be `number[]`, but contains `NaN`');
            });
        });
    });

    describe('l2norm(values)', () => {
        describe('when input contains valid numbers', () => {
            it('returns the L2 norm of the given values', () => {
                expect(l2norm([3, 4])).toBe(5);
                expect(l2norm([1, 2, 2])).toBe(3);
                expect(l2norm([0, 0, 0])).toBe(0);
            });
        });

        describe('when input is empty', () => {
            it('returns 0', () => {
                expect(l2norm([])).toBe(0);
            });
        });

        describe('when input is a readonly array', () => {
            it('returns the L2 norm of the given values', () => {
                expect(l2norm([3, 4] as const)).toBe(5);
            });
        });

        // 200,000 values are above the argument limit of a call in V8 and JavaScriptCore,
        // so a spread of the array into one Math.hypot() call throws RangeError.
        describe('when input is a large array', () => {
            it('returns the L2 norm of the given values', () => {
                expect(l2norm(Array.from({ length: 200_000 }, () => 1)))
                    .toBeCloseTo(Math.sqrt(200_000), 10);
            });

            it('does not overflow or underflow', () => {
                expect(l2norm(Array.from({ length: 200_000 }, () => 1e300)) / 1e300)
                    .toBeCloseTo(Math.sqrt(200_000), 10);
                expect(l2norm(Array.from({ length: 200_000 }, () => 1e-300)) / 1e-300)
                    .toBeCloseTo(Math.sqrt(200_000), 10);
            });

            describe('when the array contains Infinity', () => {
                it('returns Infinity', () => {
                    const values = Array.from({ length: 200_000 }, () => 1);
                    values[150_000] = Number.NEGATIVE_INFINITY;

                    expect(l2norm(values)).toBe(Number.POSITIVE_INFINITY);
                });
            });
        });

        describe('when input contains Infinity', () => {
            it('returns Infinity', () => {
                expect(l2norm([Number.POSITIVE_INFINITY, 1])).toBe(Number.POSITIVE_INFINITY);
                expect(l2norm([1, Number.POSITIVE_INFINITY])).toBe(Number.POSITIVE_INFINITY);
            });
        });

        describe('when input contains NaN', () => {
            it('throws an exception', () => {
                expect(() => l2norm([Number.NaN, 1]))
                    .toThrow('`values` must be `number[]`, but contains `NaN`');
                expect(() => l2norm([1, Number.NaN]))
                    .toThrow('`values` must be `number[]`, but contains `NaN`');
            });
        });
    });
});

describe(hypotenuse, () => {
    it('returns the square root of the sum of squares of the given values', () => {
        expect(hypotenuse([3, 4])).toBe(5);
        expect(hypotenuse([-1, 2, -2])).toBe(3);
    });

    describe('when given an empty array', () => {
        it('returns 0', () => {
            expect(hypotenuse([])).toBe(0);
        });
    });

    // The function passes at most 10,000 values to one Math.hypot() call.
    describe('when the number of values is at the chunk limit', () => {
        it('includes each value in the result', () => {
            expect(hypotenuse(Array.from({ length: 10000 }, () => 1))).toBeCloseTo(100, 10);
            expect(hypotenuse(Array.from({ length: 10001 }, () => 1))).toBeCloseTo(Math.sqrt(10001), 10);
            expect(hypotenuse(Array.from({ length: 20000 }, () => 1))).toBeCloseTo(Math.sqrt(20000), 10);
        });
    });
});

describe(l2normVarArgs, () => {
    describe('when the first argument is defined', () => {
        it('returns the list of the first argument and the rest of the arguments', () => {
            expect(l2normVarArgs(3, [])).toStrictEqual([3]);
            expect(l2normVarArgs(3, [4])).toStrictEqual([3, 4]);
            expect(l2normVarArgs(1, [2, 2])).toStrictEqual([1, 2, 2]);
            expect(l2normVarArgs(0, [0])).toStrictEqual([0, 0]);
        });
    });

    describe('when the first argument is undefined', () => {
        it('returns an empty list', () => {
            expect(l2normVarArgs(undefined, [])).toStrictEqual([]);
        });
    });
});

describe(power, () => {
    const infinityTests = [
        [0, Number.POSITIVE_INFINITY, 0],
        [-0, Number.POSITIVE_INFINITY, 0],
        [0, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY],
        [-0, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY],
        [0.5, Number.POSITIVE_INFINITY, 0],
        [-0.5, Number.POSITIVE_INFINITY, 0],
        [0.5, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY],
        [-0.5, Number.NEGATIVE_INFINITY, Number.POSITIVE_INFINITY],
        [1, Number.POSITIVE_INFINITY, 1],
        [-1, Number.POSITIVE_INFINITY, 1],
        [1, Number.NEGATIVE_INFINITY, 1],
        [-1, Number.NEGATIVE_INFINITY, 1],
        [2, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
        [-2, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY],
        [2, Number.NEGATIVE_INFINITY, 0],
        [-2, Number.NEGATIVE_INFINITY, 0],
    ];

    describe('power(base, exponent)', () => {
        describe('when base and exponent are valid numbers', () => {
            it('returns the result of raising the base to the given exponent', () => {
                expect(power(2, 3)).toBe(8);
                expect(power(5, 0)).toBe(1);
                expect(power(2, -2)).toBe(0.25);
                expect(power(1, 0)).toBe(1);
                expect(power(1, 5)).toBe(1);
            });
        });

        describe('when exponent is Infinity', () => {
            it.each(infinityTests)('returns %d raised to %d as IEEE 754 specifies', (base, exponent, expected) => {
                expect(power(base, exponent)).toBe(expected);
            });
        });

        describe('when base is NaN', () => {
            it('throws an exception', () => {
                expect(() => power(Number.NaN, 2))
                    .toThrow('`base` must be `number`, but was `NaN`');
            });
        });

        describe('when exponent is NaN', () => {
            it('throws an exception', () => {
                expect(() => power(2, Number.NaN))
                    .toThrow('`exponent` must be `number`, but was `NaN`');
            });
        });
    });

    describe('power([base, exponent])', () => {
        describe('when base and exponent are valid numbers', () => {
            it('returns the result of raising the base to the given exponent', () => {
                expect(power([2, 3])).toBe(8);
                expect(power([5, 0])).toBe(1);
                expect(power([2, -2])).toBe(0.25);
                expect(power([1, 0])).toBe(1);
                expect(power([1, 5])).toBe(1);
            });
        });

        describe('when given a readonly tuple', () => {
            it('returns the result of raising the base to the given exponent', () => {
                expect(power([2, 3] as const)).toBe(8);
            });
        });

        describe('when exponent is Infinity', () => {
            it.each(infinityTests)('returns %d raised to %d as IEEE 754 specifies', (base, exponent, expected) => {
                expect(power([base, exponent])).toBe(expected);
            });
        });

        describe('when base is NaN', () => {
            it('throws an exception', () => {
                expect(() => power([Number.NaN, 2]))
                    .toThrow('`base` must be `number`, but was `NaN`');
            });
        });

        describe('when exponent is NaN', () => {
            it('throws an exception', () => {
                expect(() => power([2, Number.NaN]))
                    .toThrow('`exponent` must be `number`, but was `NaN`');
            });
        });
    });

    describe('power(base)(exponent)', () => {
        describe('when base and exponent are valid numbers', () => {
            it('returns the result of raising the base to the given exponent', () => {
                expect(power(2)(3)).toBe(8);
                expect(power(5)(0)).toBe(1);
                expect(power(2)(-2)).toBe(0.25);
                expect(power(1)(0)).toBe(1);
                expect(power(1)(5)).toBe(1);
            });
        });

        describe('when exponent is Infinity', () => {
            it.each(infinityTests)('returns %d raised to %d as IEEE 754 specifies', (base, exponent, expected) => {
                expect(power(base)(exponent)).toBe(expected);
            });
        });

        describe('when base is NaN', () => {
            it('throws an exception', () => {
                expect(() => power(Number.NaN)(2))
                    .toThrow('`base` must be `number`, but was `NaN`');
            });
        });

        describe('when exponent is NaN', () => {
            it('throws an exception', () => {
                expect(() => power(2)(Number.NaN))
                    .toThrow('`exponent` must be `number`, but was `NaN`');
            });
        });
    });
});

describe(powerOf, () => {
    describe('powerOf(exponent)', () => {
        describe('when exponent is a valid number', () => {
            it('returns a function that raises the base to the given exponent', () => {
                expect(powerOf(2)(3)).toBe(9);
                expect(powerOf(0)(3)).toBe(1);
                expect(powerOf(-1)(2)).toBe(0.5);
            });
        });

        describe('when exponent is Infinity', () => {
            it('returns a function that raises the base as IEEE 754 specifies', () => {
                expect(powerOf(Number.POSITIVE_INFINITY)(-1)).toBe(1);
                expect(powerOf(Number.NEGATIVE_INFINITY)(1)).toBe(1);
                expect(powerOf(Number.NEGATIVE_INFINITY)(2)).toBe(0);
            });
        });

        describe('when base is NaN', () => {
            it('throws an exception', () => {
                expect(() => powerOf(2)(Number.NaN))
                    .toThrow('`base` must be `number`, but was `NaN`');
            });
        });

        describe('when exponent is NaN', () => {
            it('throws an exception', () => {
                expect(() => powerOf(Number.NaN))
                    .toThrow('`exponent` must be `number`, but was `NaN`');
            });
        });
    });
});

describe(squareRoot, () => {
    describe('when input is a positive number', () => {
        it('returns the square root of the given value', () => {
            expect(squareRoot(4)).toBe(2);
            expect(squareRoot(9)).toBe(3);
            expect(squareRoot(1)).toBe(1);
        });
    });

    describe('when input is zero', () => {
        it('returns 0', () => {
            expect(squareRoot(0)).toBe(0);
        });
    });

    describe('when input is Infinity', () => {
        it('returns Infinity', () => {
            expect(squareRoot(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
        });
    });

    describe('when input is NaN', () => {
        it('throws an exception', () => {
            expect(() => squareRoot(Number.NaN))
                .toThrow('`value` must be `>= 0`, but was `NaN`');
        });
    });

    describe('when input is a negative number', () => {
        it('throws an exception', () => {
            expect(() => squareRoot(-1))
                .toThrow('`value` must be `>= 0`, but was `-1`');
        });
    });
});
