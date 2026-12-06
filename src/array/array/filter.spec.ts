import { describe, expect, it } from '@jest/globals';

import { isInteger } from '../../number/number/integer';

import { by, isFirstOccurrence, isLastOccurrence } from './filter';

describe(isFirstOccurrence, () => {
    it('filters an array keeping the first occurrence of each value', () => {
        expect([0, 0, 1, 2.71, 2.71, Math.PI].filter(isFirstOccurrence))
            .toStrictEqual([0, 1, 2.71, Math.PI]);
        expect([0, 1, 2.71, 0, Math.PI, 2.71].filter(isFirstOccurrence))
            .toStrictEqual([0, 1, 2.71, Math.PI]);
    });
});

describe(isLastOccurrence, () => {
    it('filters an array keeping the last occurrence of each value', () => {
        expect([0, 0, 1, 2.71, 2.71, Math.PI].filter(isLastOccurrence))
            .toStrictEqual([0, 1, 2.71, Math.PI]);
        expect([0, 1, 2.71, 0, Math.PI, 2.71].filter(isLastOccurrence))
            .toStrictEqual([1, 0, Math.PI, 2.71]);
    });
});

describe(by, () => {
    describe('by(property)', () => {
        interface Example {
            value: number;
        }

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
    });
});
