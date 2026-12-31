import { describe, expect, it } from '@jest/globals';

import { isFunction, isNotFunction } from './function';
import { naught } from './nullary';

describe(isFunction, () => {
    describe('when a given value is a function', () => {
        it('returns true', () => {
            expect(isFunction(naught)).toBe(true);
            expect(isFunction(Date)).toBe(true);
        });
    });

    describe('when a given value is not a function', () => {
        it('returns false', () => {
            expect(isFunction(null)).toBe(false);
            expect(isFunction(undefined)).toBe(false);
            expect(isFunction({ call: naught })).toBe(false);
        });
    });
});

describe(isNotFunction, () => {
    describe('when a given value is a function', () => {
        it('returns false', () => {
            expect(isNotFunction(naught)).toBe(false);
            expect(isNotFunction(Date)).toBe(false);
        });
    });

    describe('when a given value is not a function', () => {
        it('returns true', () => {
            expect(isNotFunction(null)).toBe(true);
            expect(isNotFunction(undefined)).toBe(true);
            expect(isNotFunction({ call: naught })).toBe(true);
        });
    });
});
