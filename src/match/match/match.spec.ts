import { describe, expect, it } from '@jest/globals';

import { nil } from '../../maybe/maybe/maybe';
import { isGreaterThan } from '../../number/number/order';

import { concatenate, isMatch, isNotMatch, Match, match } from './match';
import { when } from './when';

const roots = [
    when(1.41).to(2),
    when(1.73).to(3),
    when(2.23).to(5),
];

const powers = [
    when<number>(v => v < 0).to(v => v ** 2),
    when<number>(v => v === 0).to(0),
    when<number>(v => v > 0).to(v => v ** 3),
];

describe(Match, () => {
    describe('cases', () => {
        it('matches constants values', () => {
            const output = match(1.73).cases(...roots).or(undefined);

            expect(output).toBe(3);
        });

        it('matches lazy values', () => {
            const output = match(() => 0).cases(powers).or(undefined);

            expect(output).toBe(0);
        });

        it('falls back to Nothing when match is not found', () => {
            expect(match(Math.PI).cases().or(undefined))
                .toBeUndefined();
        });

        describe('when the statement of the matching case is a callback', () => {
            it('passes the value to the callback', () => {
                const output = match(-3).cases(powers).or(undefined);

                expect(output).toBe(9);
            });
        });

        describe('when several cases match', () => {
            it('returns the result of the first matching case', () => {
                const output = match(5)
                    .cases(when(isGreaterThan(3)).to('first'), when(isGreaterThan(1)).to('second'))
                    .or(undefined);

                expect(output).toBe('first');
            });
        });

        describe('when the statement of the first matching case returns null', () => {
            it('returns Nothing', () => {
                const output = match(5)
                    .cases<string | null>(when(isGreaterThan(3)).to(null), when(isGreaterThan(1)).to('second'));

                expect(output).toStrictEqual(nil());
            });
        });
    });
});

describe(match, () => {
    describe('match(T)', () => {
        it('creates a Match with the value', () => {
            const output = match(42);

            expect(output).toBeInstanceOf(Match);
            expect(output.value).toBe(42);
        });
    });
});

describe(isMatch, () => {
    describe('when given a `Match`', () => {
        it('returns true', () => {
            expect(isMatch(match(42))).toBe(true);
            expect(isMatch(match(() => 42))).toBe(true);
        });
    });

    describe('when given not a `Match`', () => {
        it('returns false', () => {
            expect(isMatch(42)).toBe(false);
            expect(isMatch(when(42))).toBe(false);
            expect(isMatch(null)).toBe(false);
            expect(isMatch(undefined)).toBe(false);
        });
    });
});

describe(isNotMatch, () => {
    describe('when given a `Match`', () => {
        it('returns false', () => {
            expect(isNotMatch(match(42))).toBe(false);
            expect(isNotMatch(match(() => 42))).toBe(false);
        });
    });

    describe('when given not a `Match`', () => {
        it('returns true', () => {
            expect(isNotMatch(42)).toBe(true);
            expect(isNotMatch(when(42))).toBe(true);
            expect(isNotMatch(null)).toBe(true);
            expect(isNotMatch(undefined)).toBe(true);
        });
    });
});

describe(concatenate, () => {
    describe('concatenate(Case[])', () => {
        it('returns the given list of cases', () => {
            expect(concatenate(roots)).toBe(roots);
        });
    });

    describe('concatenate(...Case[])', () => {
        it('returns a list of the given cases', () => {
            expect(concatenate(roots[0], roots[1], roots[2])).toStrictEqual(roots);
        });
    });
});
