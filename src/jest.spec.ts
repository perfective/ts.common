import { afterEach, describe, expect, it, jest } from '@jest/globals';

import { dateNowMock, testCase } from './jest';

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

describe(dateNowMock, () => {
    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('makes Date.now() return the timestamp of the given date', () => {
        dateNowMock(new Date(42));

        expect(Date.now()).toBe(42);
    });

    it('returns a spy that restores Date.now()', () => {
        const { now } = Date;

        dateNowMock(new Date(42)).mockRestore();

        expect(Date.now).toBe(now);
    });
});
