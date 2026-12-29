import { describe, expect, it } from '@jest/globals';

import { testCase } from './jest';

describe(testCase, () => {
    describe('when called with an input and an output', () => {
        it('derives the name from the input', () => {
            expect(testCase(123, 'output')).toStrictEqual({
                name: '123',
                input: 123,
                output: 'output',
            });
        });

        it('keeps an undefined output', () => {
            expect(testCase<number, undefined>(123, undefined)).toStrictEqual({
                name: '123',
                input: 123,
                output: undefined,
            });
        });
    });

    describe('when called with a name, an input, and an output', () => {
        it('uses the given name', () => {
            expect(testCase('name', 123, 'output')).toStrictEqual({
                name: 'name',
                input: 123,
                output: 'output',
            });
        });

        it('keeps an undefined output', () => {
            expect(testCase<number, undefined>('name', 123, undefined)).toStrictEqual({
                name: 'name',
                input: 123,
                output: undefined,
            });
        });
    });
});
