import { describe, expect, it } from '@jest/globals';

import { match } from './match';
import { isNotWhen, isWhen, when } from './when';

describe(isWhen, () => {
    describe('when given a `When`', () => {
        it('returns true', () => {
            expect(isWhen(when(42))).toBe(true);
            expect(isWhen(when<number>(v => v > 0))).toBe(true);
        });
    });

    describe('when given not a `When`', () => {
        it('returns false', () => {
            expect(isWhen(42)).toBe(false);
            expect(isWhen(match(42))).toBe(false);
            expect(isWhen(when(42).to(0))).toBe(false);
            expect(isWhen(null)).toBe(false);
            expect(isWhen(undefined)).toBe(false);
        });
    });
});

describe(isNotWhen, () => {
    describe('when given a `When`', () => {
        it('returns false', () => {
            expect(isNotWhen(when(42))).toBe(false);
            expect(isNotWhen(when<number>(v => v > 0))).toBe(false);
        });
    });

    describe('when given not a `When`', () => {
        it('returns true', () => {
            expect(isNotWhen(42)).toBe(true);
            expect(isNotWhen(match(42))).toBe(true);
            expect(isNotWhen(when(42).to(0))).toBe(true);
            expect(isNotWhen(null)).toBe(true);
            expect(isNotWhen(undefined)).toBe(true);
        });
    });
});
