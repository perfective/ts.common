import { describe, expect, it } from '@jest/globals';

import {
    assertIsNegativeNumber,
    assertIsNonNegativeNumber,
    assertIsNonPositiveNumber,
    assertIsNotNaN,
    assertIsPositiveNumber,
    isNegativeNumber,
    isNonNegativeNumber,
    isNonPositiveNumber,
    isNotNumber,
    isNumber,
    isPositiveNumber,
    negative,
    sign,
} from './number';

// Each function uses a number in the false branch of the predicate.
// A type guard on a number alias narrows that branch to `never`, and `toFixed()` does not compile.
function notNonNegativeNumber(value: number): string {
    return isNonNegativeNumber(value) ? 'non-negative' : value.toFixed(1);
}

function notPositiveNumber(value: number): string {
    return isPositiveNumber(value) ? 'positive' : value.toFixed(1);
}

function notNegativeNumber(value: number): string {
    return isNegativeNumber(value) ? 'negative' : value.toFixed(1);
}

function notNonPositiveNumber(value: number): string {
    return isNonPositiveNumber(value) ? 'non-positive' : value.toFixed(1);
}

describe(isNumber, () => {
    describe('when value is a number', () => {
        it('returns true', () => {
            expect(isNumber(Math.PI)).toBe(true);
        });
    });

    describe('when value is Infinity', () => {
        it('returns true', () => {
            expect(isNumber(Number.POSITIVE_INFINITY)).toBe(true);
            expect(isNumber(Number.NEGATIVE_INFINITY)).toBe(true);
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isNumber(Number.NaN)).toBe(false);
        });
    });

    describe('when value is not a number', () => {
        it('returns false', () => {
            expect(isNumber('3.14')).toBe(false);
            expect(isNumber(true)).toBe(false);
        });
    });
});

describe(isNotNumber, () => {
    describe('when value is a number', () => {
        it('returns false', () => {
            expect(isNotNumber(Math.PI)).toBe(false);
        });
    });

    describe('when value is Infinity', () => {
        it('returns false', () => {
            expect(isNotNumber(Number.POSITIVE_INFINITY)).toBe(false);
            expect(isNotNumber(Number.NEGATIVE_INFINITY)).toBe(false);
        });
    });

    describe('when value is NaN', () => {
        it('returns true', () => {
            expect(isNotNumber(Number.NaN)).toBe(true);
        });
    });

    describe('when value is not a number', () => {
        it('returns true', () => {
            expect(isNotNumber('3.14')).toBe(true);
            expect(isNotNumber(false)).toBe(true);
        });
    });
});

describe(negative, () => {
    describe('when given a zero', () => {
        it('returns 0', () => {
            expect(negative(0)).toBe(0);
            expect(negative(-0)).toBe(0);
        });
    });

    describe('when given a positive value', () => {
        it('returns a negative value', () => {
            expect(negative(Math.PI)).toBe(-Math.PI);
            expect(negative(42)).toBe(-42);
        });
    });

    describe('when given a negative value', () => {
        it('returns a positive value', () => {
            expect(negative(-42)).toBe(42);
        });
    });

    describe('when given an NEGATIVE_INFINITY', () => {
        it('returns POSITIVE_INFINITY', () => {
            expect(negative(Number.NEGATIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
        });
    });

    describe('when given an POSITIVE_INFINITY', () => {
        it('returns NEGATIVE_INFINITY', () => {
            expect(negative(Number.POSITIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
        });
    });

    describe('when given NaN', () => {
        it('returns NaN', () => {
            expect(negative(Number.NaN)).toBe(Number.NaN);
        });
    });
});

describe(sign, () => {
    describe('when input is a positive number', () => {
        it('returns 1', () => {
            expect(sign(Math.PI)).toBe(1);
        });
    });

    describe('when input is a negative number', () => {
        it('returns -1', () => {
            expect(sign(-Math.PI)).toBe(-1);
        });
    });

    describe('when input is zero', () => {
        it('returns null', () => {
            expect(sign(0)).toBeNull();
            expect(sign(-0)).toBeNull();
        });
    });

    describe('when input is Infinity', () => {
        it('returns 1', () => {
            expect(sign(Number.POSITIVE_INFINITY)).toBe(1);
        });
    });

    describe('when input is -Infinity', () => {
        it('returns -1', () => {
            expect(sign(Number.NEGATIVE_INFINITY)).toBe(-1);
        });
    });

    describe('when input is NaN', () => {
        it('throws an exception', () => {
            expect(() => sign(Number.NaN))
                .toThrow('`value` must be `number`, but was `NaN`');
        });
    });
});

describe(assertIsNotNaN, () => {
    describe('assertIsNotNaN(value)', () => {
        describe('when value is a number', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNotNaN(Math.PI)).not.toThrow();
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNotNaN(Number.NaN))
                    .toThrow('`value` must be `number`, but was `NaN`');
            });
        });
    });

    describe('assertIsNotNaN(value, expected)', () => {
        describe('when value is a number', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNotNaN(Math.PI, '>= 0')).not.toThrow();
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNotNaN(Number.NaN, '>= 0'))
                    .toThrow('`value` must be `>= 0`, but was `NaN`');
            });
        });
    });

    describe('assertIsNotNaN(argument, value)', () => {
        describe('when value is a number', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNotNaN('argument', Math.PI)).not.toThrow();
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNotNaN('argument', Number.NaN))
                    .toThrow('`argument` must be `number`, but was `NaN`');
            });
        });
    });

    describe('assertIsNotNaN(argument, value, expected)', () => {
        describe('when value is a number', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNotNaN('argument', Math.PI, '(-∞, +∞)')).not.toThrow();
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNotNaN('argument', Number.NaN, '(-∞, +∞)'))
                    .toThrow('`argument` must be `(-∞, +∞)`, but was `NaN`');
            });
        });
    });
});

describe(isNonNegativeNumber, () => {
    describe('when value is a equal to 0', () => {
        it('returns true', () => {
            expect(isNonNegativeNumber(0)).toBe(true);
            expect(isNonNegativeNumber(-0)).toBe(true);
        });
    });

    describe('when value is a greater than 0', () => {
        it('returns true', () => {
            expect(isNonNegativeNumber(Math.PI)).toBe(true);
            expect(isNonNegativeNumber(Number.POSITIVE_INFINITY)).toBe(true);
        });
    });

    describe('when value is a less than 0', () => {
        it('returns false', () => {
            expect(isNonNegativeNumber(-1)).toBe(false);
            expect(isNonNegativeNumber(-Math.PI)).toBe(false);
            expect(isNonNegativeNumber(Number.NEGATIVE_INFINITY)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNonNegativeNumber(-1.5)).toBe('-1.5');
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isNonNegativeNumber(Number.NaN)).toBe(false);
        });
    });
});

describe(assertIsNonNegativeNumber, () => {
    describe('assertIsNonNegativeNumber(value)', () => {
        describe('when value is a equal to 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNonNegativeNumber(0)).not.toThrow();
            });
        });

        describe('when value is a greater than 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNonNegativeNumber(Math.PI)).not.toThrow();
            });
        });

        describe('when value is a less than 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonNegativeNumber(-1))
                    .toThrow('`value` must be `>= 0`, but was `-1`');
                expect(() => assertIsNonNegativeNumber(-Math.PI))
                    .toThrow('`value` must be `>= 0`, but was `-3.141592653589793`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonNegativeNumber(Number.NaN))
                    .toThrow('`value` must be `>= 0`, but was `NaN`');
            });
        });
    });

    describe('assertIsNonNegativeNumber(argument, value)', () => {
        describe('when value is a equal to 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNonNegativeNumber('argument', 0)).not.toThrow();
            });
        });

        describe('when value is a greater than 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNonNegativeNumber('argument', Math.PI)).not.toThrow();
            });
        });

        describe('when value is a less than 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonNegativeNumber('argument', -1))
                    .toThrow('`argument` must be `>= 0`, but was `-1`');
                expect(() => assertIsNonNegativeNumber('argument', -Math.PI))
                    .toThrow('`argument` must be `>= 0`, but was `-3.141592653589793`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonNegativeNumber('argument', Number.NaN))
                    .toThrow('`argument` must be `>= 0`, but was `NaN`');
            });
        });
    });
});

describe(isPositiveNumber, () => {
    describe('when value is greater than 0', () => {
        it('returns true', () => {
            expect(isPositiveNumber(Math.PI)).toBe(true);
            expect(isPositiveNumber(Number.POSITIVE_INFINITY)).toBe(true);
        });
    });

    describe('when value is equal to 0', () => {
        it('returns false', () => {
            expect(isPositiveNumber(0)).toBe(false);
            expect(isPositiveNumber(-0)).toBe(false);
        });
    });

    describe('when value is less than 0', () => {
        it('returns false', () => {
            expect(isPositiveNumber(-Math.PI)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notPositiveNumber(-1.5)).toBe('-1.5');
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isPositiveNumber(Number.NaN)).toBe(false);
        });
    });
});

describe(assertIsPositiveNumber, () => {
    describe('assertIsPositiveNumber(value)', () => {
        describe('when value is greater than 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsPositiveNumber(Math.PI)).not.toThrow();
            });
        });

        describe('when value is less than or equal to 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsPositiveNumber(0))
                    .toThrow('`value` must be `> 0`, but was `0`');
                expect(() => assertIsPositiveNumber(-1))
                    .toThrow('`value` must be `> 0`, but was `-1`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsPositiveNumber(Number.NaN))
                    .toThrow('`value` must be `> 0`, but was `NaN`');
            });
        });
    });

    describe('assertIsPositiveNumber(argument, value)', () => {
        describe('when value is greater than 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsPositiveNumber('argument', Math.PI)).not.toThrow();
            });
        });

        describe('when value is less than or equal to 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsPositiveNumber('argument', 0))
                    .toThrow('`argument` must be `> 0`, but was `0`');
                expect(() => assertIsPositiveNumber('argument', -Math.PI))
                    .toThrow('`argument` must be `> 0`, but was `-3.141592653589793`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsPositiveNumber('argument', Number.NaN))
                    .toThrow('`argument` must be `> 0`, but was `NaN`');
            });
        });
    });
});

describe(isNonPositiveNumber, () => {
    describe('when value is less than 0', () => {
        it('returns true', () => {
            expect(isNonPositiveNumber(-Math.PI)).toBe(true);
            expect(isNonPositiveNumber(Number.NEGATIVE_INFINITY)).toBe(true);
        });
    });

    describe('when value is equal to 0', () => {
        it('returns true', () => {
            expect(isNonPositiveNumber(0)).toBe(true);
            expect(isNonPositiveNumber(-0)).toBe(true);
        });
    });

    describe('when value is greater than 0', () => {
        it('returns false', () => {
            expect(isNonPositiveNumber(Math.PI)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNonPositiveNumber(1.5)).toBe('1.5');
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isNonPositiveNumber(Number.NaN)).toBe(false);
        });
    });
});

describe(assertIsNonPositiveNumber, () => {
    describe('assertIsNonPositiveNumber(value)', () => {
        describe('when value is less than or equal to 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNonPositiveNumber(0)).not.toThrow();
                expect(() => assertIsNonPositiveNumber(-Math.PI)).not.toThrow();
            });
        });

        describe('when value is greater than 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonPositiveNumber(1))
                    .toThrow('`value` must be `<= 0`, but was `1`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonPositiveNumber(Number.NaN))
                    .toThrow('`value` must be `<= 0`, but was `NaN`');
            });
        });
    });

    describe('assertIsNonPositiveNumber(argument, value)', () => {
        describe('when value is less than or equal to 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNonPositiveNumber('argument', 0)).not.toThrow();
                expect(() => assertIsNonPositiveNumber('argument', -Math.PI)).not.toThrow();
            });
        });

        describe('when value is greater than 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonPositiveNumber('argument', Math.PI))
                    .toThrow('`argument` must be `<= 0`, but was `3.141592653589793`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNonPositiveNumber('argument', Number.NaN))
                    .toThrow('`argument` must be `<= 0`, but was `NaN`');
            });
        });
    });
});

describe(isNegativeNumber, () => {
    describe('when value is less than 0', () => {
        it('returns true', () => {
            expect(isNegativeNumber(-Math.PI)).toBe(true);
            expect(isNegativeNumber(Number.NEGATIVE_INFINITY)).toBe(true);
        });
    });

    describe('when value is equal to 0', () => {
        it('returns false', () => {
            expect(isNegativeNumber(0)).toBe(false);
            expect(isNegativeNumber(-0)).toBe(false);
        });
    });

    describe('when value is greater than 0', () => {
        it('returns false', () => {
            expect(isNegativeNumber(Math.PI)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNegativeNumber(1.5)).toBe('1.5');
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isNegativeNumber(Number.NaN)).toBe(false);
        });
    });
});

describe(assertIsNegativeNumber, () => {
    describe('assertIsNegativeNumber(value)', () => {
        describe('when value is less than 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNegativeNumber(-Math.PI)).not.toThrow();
            });
        });

        describe('when value is greater than or equal to 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsNegativeNumber(0))
                    .toThrow('`value` must be `< 0`, but was `0`');
                expect(() => assertIsNegativeNumber(1))
                    .toThrow('`value` must be `< 0`, but was `1`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNegativeNumber(Number.NaN))
                    .toThrow('`value` must be `< 0`, but was `NaN`');
            });
        });
    });

    describe('assertIsNegativeNumber(argument, value)', () => {
        describe('when value is less than 0', () => {
            it('does not throw an exception', () => {
                expect(() => assertIsNegativeNumber('argument', -Math.PI)).not.toThrow();
            });
        });

        describe('when value is greater than or equal to 0', () => {
            it('throws an exception', () => {
                expect(() => assertIsNegativeNumber('argument', 0))
                    .toThrow('`argument` must be `< 0`, but was `0`');
                expect(() => assertIsNegativeNumber('argument', Math.PI))
                    .toThrow('`argument` must be `< 0`, but was `3.141592653589793`');
            });
        });

        describe('when value is NaN', () => {
            it('throws an exception', () => {
                expect(() => assertIsNegativeNumber('argument', Number.NaN))
                    .toThrow('`argument` must be `< 0`, but was `NaN`');
            });
        });
    });
});
