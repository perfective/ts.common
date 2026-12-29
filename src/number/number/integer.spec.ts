import { describe, expect, it } from '@jest/globals';

import {
    isInteger,
    isNegativeInteger,
    isNonNegativeInteger,
    isNonPositiveInteger,
    isPositiveInteger,
    isSafeInteger,
} from './integer';

// These functions use a number in the false branch of a predicate.
// A type guard on a `number` alias narrows that branch to `never`, and `toFixed()` does not compile.
function notInteger(value: number): string {
    return isInteger(value) ? 'integer' : value.toFixed(1);
}

function notSafeInteger(value: number): string {
    return isSafeInteger(value) ? 'safe integer' : value.toFixed(1);
}

function notNonNegativeInteger(value: number): string {
    return isNonNegativeInteger(value) ? 'non-negative integer' : value.toFixed(1);
}

function notPositiveInteger(value: number): string {
    return isPositiveInteger(value) ? 'positive integer' : value.toFixed(1);
}

function notNonPositiveInteger(value: number): string {
    return isNonPositiveInteger(value) ? 'non-positive integer' : value.toFixed(1);
}

function notNegativeInteger(value: number): string {
    return isNegativeInteger(value) ? 'negative integer' : value.toFixed(1);
}

// These functions use an optional number in the false branch of a predicate.
// A failed check must not narrow a number to `undefined`, so `toFixed()` must compile.
function optionalInteger(value: number | undefined): string {
    return isInteger(value) ? 'integer' : String(value?.toFixed(1));
}

function optionalSafeInteger(value: number | undefined): string {
    return isSafeInteger(value) ? 'safe integer' : String(value?.toFixed(1));
}

function optionalNonNegativeInteger(value: number | undefined): string {
    return isNonNegativeInteger(value) ? 'non-negative integer' : String(value?.toFixed(1));
}

function optionalPositiveInteger(value: number | undefined): string {
    return isPositiveInteger(value) ? 'positive integer' : String(value?.toFixed(1));
}

function optionalNonPositiveInteger(value: number | undefined): string {
    return isNonPositiveInteger(value) ? 'non-positive integer' : String(value?.toFixed(1));
}

function optionalNegativeInteger(value: number | undefined): string {
    return isNegativeInteger(value) ? 'negative integer' : String(value?.toFixed(1));
}

describe(isInteger, () => {
    describe('when the value is an integer', () => {
        it('returns true', () => {
            expect(isInteger(0)).toBe(true);
            expect(isInteger(1)).toBe(true);
            expect(isInteger(-1)).toBe(true);
            expect(isInteger(Number.MIN_SAFE_INTEGER)).toBe(true);
            expect(isInteger(Number.MAX_SAFE_INTEGER)).toBe(true);
        });
    });

    describe('when the value is MAX_VALUE', () => {
        it('returns true', () => {
            expect(isInteger(Number.MAX_VALUE)).toBe(true);
        });
    });

    describe('when the value is not an integer', () => {
        it('returns false', () => {
            expect(isInteger(Math.PI)).toBe(false);
            expect(isInteger(-2.71)).toBe(false);
            expect(isInteger(Number.EPSILON)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notInteger(1.5)).toBe('1.5');
        });
    });

    describe('when the value is MIN_VALUE', () => {
        it('returns false', () => {
            expect(isInteger(Number.MIN_VALUE)).toBe(false);
        });
    });

    describe('when the value is NaN', () => {
        it('returns false', () => {
            expect(isInteger(Number.NaN)).toBe(false);
        });
    });

    describe('when the value is Infinity', () => {
        it('returns false', () => {
            expect(isInteger(Number.NEGATIVE_INFINITY)).toBe(false);
            expect(isInteger(Number.POSITIVE_INFINITY)).toBe(false);
        });
    });

    describe('when the value is undefined', () => {
        it('returns false', () => {
            expect(isInteger(undefined)).toBe(false);
        });

        it('keeps the optional number type in the false branch', () => {
            expect(optionalInteger(undefined)).toBe('undefined');
            expect(optionalInteger(1.5)).toBe('1.5');
        });
    });
});

describe(isSafeInteger, () => {
    describe('when value is an integer that is less than 2^53-1 and greater than -(2^53 - 1)', () => {
        it('returns true', () => {
            expect(isSafeInteger(0)).toBe(true);
            expect(isSafeInteger(0.0)).toBe(true);
        });
    });

    describe('when value is an integer that is equal to 2^53-1', () => {
        it('returns true', () => {
            expect(isSafeInteger(2 ** 53 - 1)).toBe(true);
        });
    });

    describe('when value is an integer that is equal to -(2^53-1)', () => {
        it('returns true', () => {
            expect(isSafeInteger(-(2 ** 53 - 1))).toBe(true);
        });
    });

    describe('when value is an integer that is greater than 2^53-1', () => {
        it('returns false', () => {
            expect(isSafeInteger((2 ** 53 - 1) + 1)).toBe(false);
        });
    });

    describe('when value is an integer that is less than -(2^53-1)', () => {
        it('returns false', () => {
            expect(isSafeInteger(-(2 ** 53 - 1) - 1)).toBe(false);
        });
    });

    describe('when value is float', () => {
        it('returns false', () => {
            expect(isSafeInteger(3.1)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notSafeInteger(3.1)).toBe('3.1');
        });
    });

    describe('when value is NaN', () => {
        it('returns false', () => {
            expect(isSafeInteger(Number.NaN)).toBe(false);
        });
    });

    describe('when value is Infinity', () => {
        it('returns false', () => {
            expect(isSafeInteger(Number.NEGATIVE_INFINITY)).toBe(false);
            expect(isSafeInteger(Number.POSITIVE_INFINITY)).toBe(false);
        });
    });

    describe('when value is undefined', () => {
        it('returns false', () => {
            expect(isSafeInteger(undefined)).toBe(false);
        });

        it('keeps the optional number type in the false branch', () => {
            expect(optionalSafeInteger(undefined)).toBe('undefined');
            expect(optionalSafeInteger(3.1)).toBe('3.1');
        });
    });
});

describe(isNonNegativeInteger, () => {
    describe('when value is a positive integer', () => {
        it('returns true', () => {
            expect(isNonNegativeInteger(1)).toBe(true);
        });
    });

    describe('when value is zero', () => {
        it('returns true', () => {
            expect(isNonNegativeInteger(0)).toBe(true);
        });
    });

    describe('when value is a negative integer', () => {
        it('returns false', () => {
            expect(isNonNegativeInteger(-1)).toBe(false);
        });
    });

    describe('when value is a positive float', () => {
        it('returns false', () => {
            expect(isNonNegativeInteger(Math.PI)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNonNegativeInteger(1.5)).toBe('1.5');
        });
    });

    describe('when value is a negative float', () => {
        it('returns false', () => {
            expect(isNonNegativeInteger(-2.71)).toBe(false);
        });
    });

    describe('when value is undefined', () => {
        it('returns false', () => {
            expect(isNonNegativeInteger(undefined)).toBe(false);
        });

        it('keeps the optional number type in the false branch', () => {
            expect(optionalNonNegativeInteger(undefined)).toBe('undefined');
            expect(optionalNonNegativeInteger(1.5)).toBe('1.5');
        });
    });
});

describe(isPositiveInteger, () => {
    describe('when value is a positive integer', () => {
        it('returns true', () => {
            expect(isPositiveInteger(1)).toBe(true);
        });
    });

    describe('when value is zero', () => {
        it('returns false', () => {
            expect(isPositiveInteger(0)).toBe(false);
        });
    });

    describe('when value is a negative integer', () => {
        it('returns false', () => {
            expect(isPositiveInteger(-1)).toBe(false);
        });
    });

    describe('when value is a positive float', () => {
        it('returns false', () => {
            expect(isPositiveInteger(Math.PI)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notPositiveInteger(1.5)).toBe('1.5');
        });
    });

    describe('when value is a negative float', () => {
        it('returns false', () => {
            expect(isPositiveInteger(-2.71)).toBe(false);
        });
    });

    describe('when value is undefined', () => {
        it('returns false', () => {
            expect(isPositiveInteger(undefined)).toBe(false);
        });

        it('keeps the optional number type in the false branch', () => {
            expect(optionalPositiveInteger(undefined)).toBe('undefined');
            expect(optionalPositiveInteger(1.5)).toBe('1.5');
        });
    });
});

describe(isNonPositiveInteger, () => {
    describe('when value is a positive integer', () => {
        it('returns false', () => {
            expect(isNonPositiveInteger(1)).toBe(false);
        });
    });

    describe('when value is zero', () => {
        it('returns true', () => {
            expect(isNonPositiveInteger(0)).toBe(true);
        });
    });

    describe('when value is a negative integer', () => {
        it('returns true', () => {
            expect(isNonPositiveInteger(-1)).toBe(true);
        });
    });

    describe('when value is a positive float', () => {
        it('returns false', () => {
            expect(isNonPositiveInteger(Math.PI)).toBe(false);
        });
    });

    describe('when value is a negative float', () => {
        it('returns false', () => {
            expect(isNonPositiveInteger(-2.71)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNonPositiveInteger(-1.5)).toBe('-1.5');
        });
    });

    describe('when value is undefined', () => {
        it('returns false', () => {
            expect(isNonPositiveInteger(undefined)).toBe(false);
        });

        it('keeps the optional number type in the false branch', () => {
            expect(optionalNonPositiveInteger(undefined)).toBe('undefined');
            expect(optionalNonPositiveInteger(-1.5)).toBe('-1.5');
        });
    });
});

describe(isNegativeInteger, () => {
    describe('when value is a positive integer', () => {
        it('returns false', () => {
            expect(isNegativeInteger(1)).toBe(false);
        });
    });

    describe('when value is zero', () => {
        it('returns false', () => {
            expect(isNegativeInteger(0)).toBe(false);
        });
    });

    describe('when value is a negative integer', () => {
        it('returns true', () => {
            expect(isNegativeInteger(-1)).toBe(true);
        });
    });

    describe('when value is a positive float', () => {
        it('returns false', () => {
            expect(isNegativeInteger(Math.PI)).toBe(false);
        });
    });

    describe('when value is a negative float', () => {
        it('returns false', () => {
            expect(isNegativeInteger(-2.71)).toBe(false);
        });

        it('keeps the number type in the false branch', () => {
            expect(notNegativeInteger(-1.5)).toBe('-1.5');
        });
    });

    describe('when value is undefined', () => {
        it('returns false', () => {
            expect(isNegativeInteger(undefined)).toBe(false);
        });

        it('keeps the optional number type in the false branch', () => {
            expect(optionalNegativeInteger(undefined)).toBe('undefined');
            expect(optionalNegativeInteger(-1.5)).toBe('-1.5');
        });
    });
});
