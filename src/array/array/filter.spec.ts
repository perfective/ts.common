import { describe, expect, it } from '@jest/globals';

import { isInteger } from '../../number/number/integer';

import { by, isFirstOccurrence, isLastOccurrence, lastNanIndex } from './filter';
import { filter } from './lift';

const numbers: readonly number[] = [0, 0, 1, 2.71, 2.71, Math.PI];

interface Example {
    value: number;
}

/**
 * Compiles only when a `false` result of the `by()` callback does not narrow the `example` to `never`.
 */
function rejectedValue(example: Example): number | null {
    if (by<Example, 'value'>('value', isInteger)(example)) {
        return null;
    }
    return example.value;
}

describe(isFirstOccurrence, () => {
    it('filters an array keeping the first occurrence of each value', () => {
        expect(numbers.filter(isFirstOccurrence))
            .toStrictEqual([0, 1, 2.71, Math.PI]);
        expect([0, 1, 2.71, 0, Math.PI, 2.71].filter(isFirstOccurrence))
            .toStrictEqual([0, 1, 2.71, Math.PI]);
    });

    describe('when the array has NaN', () => {
        it('keeps the first occurrence of NaN', () => {
            expect(isFirstOccurrence(Number.NaN, 0, [Number.NaN]))
                .toBe(true);
            expect([1, Number.NaN, 1, Number.NaN].filter(isFirstOccurrence))
                .toStrictEqual([1, Number.NaN]);
        });
    });

    describe('when the value is NaN after its first occurrence', () => {
        it('returns false', () => {
            expect(isFirstOccurrence(Number.NaN, 2, [1, Number.NaN, Number.NaN]))
                .toBe(false);
        });
    });

    describe('when the array does not have the value and the index is -1', () => {
        it('returns false', () => {
            expect(isFirstOccurrence(2, -1, [1]))
                .toBe(false);
            expect(isFirstOccurrence(Number.NaN, -1, [1]))
                .toBe(false);
        });
    });
});

describe(isLastOccurrence, () => {
    it('filters an array keeping the last occurrence of each value', () => {
        expect(numbers.filter(isLastOccurrence))
            .toStrictEqual([0, 1, 2.71, Math.PI]);
        expect([0, 1, 2.71, 0, Math.PI, 2.71].filter(isLastOccurrence))
            .toStrictEqual([1, 0, Math.PI, 2.71]);
    });

    describe('when the array has NaN', () => {
        it('keeps the last occurrence of NaN', () => {
            expect(isLastOccurrence(Number.NaN, 0, [Number.NaN]))
                .toBe(true);
            expect([Number.NaN, 1, Number.NaN, 1].filter(isLastOccurrence))
                .toStrictEqual([Number.NaN, 1]);
        });
    });

    describe('when the value is NaN before its last occurrence', () => {
        it('returns false', () => {
            expect(isLastOccurrence(Number.NaN, 0, [Number.NaN, Number.NaN, 1]))
                .toBe(false);
        });
    });

    describe('when the value is NaN and the array has no NaN', () => {
        it('returns false', () => {
            expect(isLastOccurrence(Number.NaN, 0, [1, 2]))
                .toBe(false);
        });
    });

    describe('when the array does not have the value and the index is -1', () => {
        it('returns false', () => {
            expect(isLastOccurrence(2, -1, [1]))
                .toBe(false);
            expect(isLastOccurrence(Number.NaN, -1, [1]))
                .toBe(false);
        });
    });
});

describe(lastNanIndex, () => {
    describe('when the `array` has NaN', () => {
        it('returns the index of the last NaN', () => {
            expect(lastNanIndex([Number.NaN]))
                .toBe(0);
            expect(lastNanIndex([Number.NaN, 1, Number.NaN, 2]))
                .toBe(2);
        });
    });

    describe('when the `array` has no NaN', () => {
        it('returns -1', () => {
            expect(lastNanIndex([]))
                .toBe(-1);
            expect(lastNanIndex([1, undefined, 'NaN']))
                .toBe(-1);
        });
    });
});

describe(by, () => {
    describe('by(property, condition)', () => {
        it('filters array of objects by the given property', () => {
            const values: Example[] = [
                { value: 0 },
                { value: 1 },
                { value: Math.SQRT2 },
                { value: 2 },
                { value: Math.E },
                { value: Math.PI },
            ];

            expect(values.filter(by('value', isInteger)))
                .toStrictEqual([
                    { value: 0 },
                    { value: 1 },
                    { value: 2 },
                ]);
        });

        it('creates a condition for the lifted `filter()`', () => {
            expect(filter(by<Example, 'value'>('value', isInteger))([{ value: 1 }, { value: Math.PI }]))
                .toStrictEqual([{ value: 1 }]);
        });

        it('keeps the type of a value that does not satisfy the condition', () => {
            expect(rejectedValue({ value: Math.PI }))
                .toBe(Math.PI);
        });
    });
});
