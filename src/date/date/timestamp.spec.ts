import { describe, expect, it } from '@jest/globals';

import { epoch } from './date';
import { timestamp } from './timestamp';

describe(timestamp, () => {
    describe('timestamp(Date)', () => {
        describe('when given a valid Date', () => {
            it('returns a Timestamp for the given Date', () => {
                expect(timestamp(epoch())).toBe(0);
            });

            it('keeps the milliseconds', () => {
                expect(timestamp(new Date('1970-01-01T00:00:01.234Z'))).toBe(1234);
                expect(timestamp(new Date('1969-12-31T23:59:58.766Z'))).toBe(-1234);
            });
        });

        describe('when given an invalid Date', () => {
            it('returns null', () => {
                expect(timestamp(new Date('xyz'))).toBeNull();
            });
        });
    });

    describe('timestamp(string)', () => {
        describe('when given a parseable date/time string', () => {
            it('returns a Timestamp for the given date/time', () => {
                expect(timestamp('1970-01-01T00:00:00.000Z')).toBe(0);
                // January 1, 1970, 00:10 UTC is 10 minutes past the epoch.
                expect(timestamp('1970-01-01T00:10+00:00')).toBe(10 * 60 * 1000);
                // Midnight, January 2, 1970, UTC is 24 hours past the epoch.
                expect(timestamp('1970-01-02')).toBe(24 * 60 * 60 * 1000);
            });

            describe('when the date/time is before the epoch', () => {
                it('returns a negative Timestamp', () => {
                    expect(timestamp('1969-12-31T23:59:59.999Z')).toBe(-1);
                });
            });

            it('applies the UTC offset', () => {
                expect(timestamp('1970-01-01T02:00:00+02:00')).toBe(0);
                expect(timestamp('1970-01-01T00:00:00-05:30')).toBe(5.5 * 60 * 60 * 1000);
            });

            describe('when the date/time does not have an offset', () => {
                it('reads the date/time as local time', () => {
                    const local = new Date(2026, 0, 2, 3, 4, 5);

                    expect(timestamp('2026-01-02T03:04:05')).toBe(local.getTime());
                });
            });
        });

        describe('when given a non-parseable date/time string', () => {
            it('returns null', () => {
                expect(timestamp('1970-01-02+00:00')).toBeNull();
                expect(timestamp('')).toBeNull();
            });
        });
    });
});
