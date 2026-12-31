import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import { dateNowMock } from '../../jest';

import { date, epoch, isInvalid, isValid, now } from './date';

describe(date, () => {
    describe('date(Date)', () => {
        describe('when given a valid Date', () => {
            it('creates a copy of the given Date', () => {
                const input = now();
                const copy = date(input);

                expect(copy).toStrictEqual(input);
                expect(copy).not.toBe(input);
            });
        });

        describe('when given an invalid Date', () => {
            it('returns null', () => {
                const input = new Date(Number.NaN);
                const copy = date(input);

                expect(copy).toBeNull();
                expect(copy).not.toBe(input);
            });
        });
    });

    describe('date(Timestamp)', () => {
        describe('when given a valid Timestamp', () => {
            it('creates a Date for the given Timestamp', () => {
                expect(date(0)).toStrictEqual(epoch());
            });

            it('accepts the limits of the valid time range', () => {
                expect(date(8_640_000_000_000_000)).toStrictEqual(new Date('+275760-09-13T00:00:00.000Z'));
                expect(date(-8_640_000_000_000_000)).toStrictEqual(new Date('-271821-04-20T00:00:00.000Z'));
            });
        });

        describe('when given a number that is not an integer', () => {
            it('truncates the number to an integer', () => {
                expect(date(Number.MIN_VALUE)).toStrictEqual(epoch());
                expect(date(1.9)).toStrictEqual(new Date('1970-01-01T00:00:00.001Z'));
                expect(date(-1.9)).toStrictEqual(new Date('1969-12-31T23:59:59.999Z'));
            });
        });

        describe('when given an invalid Timestamp', () => {
            it('returns null', () => {
                expect(date(Number.NaN)).toBeNull();
                expect(date(Number.MAX_VALUE)).toBeNull();
                expect(date(Number.MAX_SAFE_INTEGER)).toBeNull();
                expect(date(Number.MIN_SAFE_INTEGER)).toBeNull();
            });

            it('returns null for an infinity', () => {
                expect(date(Number.POSITIVE_INFINITY)).toBeNull();
                expect(date(Number.NEGATIVE_INFINITY)).toBeNull();
            });

            it('returns null just beyond the limits of the valid time range', () => {
                expect(date(8_640_000_000_000_001)).toBeNull();
                expect(date(-8_640_000_000_000_001)).toBeNull();
            });
        });
    });

    describe('date(string)', () => {
        describe('when a given string can be parsed', () => {
            it('creates a Date from the given string', () => {
                expect(date('1970-01-01T00:00:00.000Z')).toStrictEqual(epoch());
            });
        });

        describe('when a given string cannot be parsed', () => {
            it('returns null', () => {
                expect(date('xyz')).toBeNull();
            });
        });
    });
});

describe(now, () => {
    let dateNow: jest.Spied<typeof Date.now>;

    beforeEach(() => {
        dateNow = dateNowMock(epoch());
    });

    afterEach(() => {
        dateNow.mockRestore();
    });

    it('returns a Date for the current moment', () => {
        expect(now()).toStrictEqual(epoch());
        expect(dateNow).toHaveBeenCalledTimes(1);
    });
});

describe(epoch, () => {
    it('returns the Date of the Unix epoch', () => {
        expect(epoch()).toStrictEqual(new Date('1970-01-01T00:00:00.000Z'));
    });
});

describe(isValid, () => {
    describe('when given a valid date', () => {
        it('returns true', () => {
            expect(isValid(epoch())).toBe(true);
            expect(isValid(now())).toBe(true);
        });
    });

    describe('when given an invalid date', () => {
        it('returns false', () => {
            expect(isValid(new Date(Number.NaN))).toBe(false);
            expect(isValid(new Date('xyz'))).toBe(false);
        });
    });
});

describe(isInvalid, () => {
    describe('when given an invalid date', () => {
        it('returns true', () => {
            expect(isInvalid(new Date(Number.NaN))).toBe(true);
            expect(isInvalid(new Date('xyz'))).toBe(true);
        });
    });

    describe('when given a valid date', () => {
        it('returns false', () => {
            expect(isInvalid(epoch())).toBe(false);
            expect(isInvalid(now())).toBe(false);
        });
    });
});
