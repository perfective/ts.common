import { describe, expect, it } from '@jest/globals';

import { isReverseMapping, Member, members } from './enum';

enum NumericDirection {
    Up = 0,
    Down = 1,
    Left = 2,
    Right = 3,
}

enum StringDirection {
    Up = 'up',
    Down = 'down',
    Left = 'left',
    Right = 'right',
}

/* eslint-disable @typescript-eslint/no-mixed-enums -- testing mixed enums */
enum MixedDirection {
    Up = 1,
    Right = 'right',
    Down = -1,
    Left = 'left',
}
/* eslint-enable @typescript-eslint/no-mixed-enums */

/* eslint-disable @typescript-eslint/naming-convention -- testing enum keys that are not in PascalCase */
enum Mode {
    '3D' = 'model',
    'Other' = 'other',
}

enum Factor {
    'A' = 1,
    '2FA' = 2,
}

enum Limit {
    Infinity = 1,
    B = 2,
}

enum Zero {
    Negative = -0,
}
/* eslint-enable @typescript-eslint/naming-convention */

describe(members, () => {
    describe('members(value)', () => {
        describe('when the enum is numeric', () => {
            it('returns the keys', () => {
                const directions: Member<NumericDirection>[] = members(NumericDirection);

                expect(directions).toStrictEqual(['Up', 'Down', 'Left', 'Right']);
            });
        });

        describe('when the enum has string values', () => {
            it('returns the keys', () => {
                const directions: Member<StringDirection>[] = members(StringDirection);

                expect(directions).toStrictEqual(['Up', 'Down', 'Left', 'Right']);
            });
        });

        describe('when the enum is mixed', () => {
            it('returns the keys', () => {
                const directions: Member<MixedDirection>[] = members(MixedDirection);

                expect(directions).toStrictEqual(['Up', 'Right', 'Down', 'Left']);
            });
        });

        /* eslint-disable @typescript-eslint/naming-convention -- testing enum-like objects with enum keys */
        describe('when the keys start with a number', () => {
            it('keeps the keys', () => {
                expect(members(Mode)).toStrictEqual(['3D', 'Other']);
                expect(members(Factor)).toStrictEqual(['A', '2FA']);
                expect(members({ '2xx': 'Success', '4xx': 'ClientError', 'Ok': 'ok' }))
                    .toStrictEqual(['2xx', '4xx', 'Ok']);
            });
        });

        describe('when the members have the Infinity and NaN keys', () => {
            it('keeps the keys', () => {
                expect(members(Limit)).toStrictEqual(['Infinity', 'B']);
                expect(members({ NaN: 'nan', Infinity: 'infinity' })).toStrictEqual(['NaN', 'Infinity']);
            });
        });

        describe('when a member has the NaN value', () => {
            it('skips the NaN reverse-mapping key', () => {
                expect(members({ A: Number.NaN, NaN: 'A' })).toStrictEqual(['A']);
            });
        });

        describe('when a member has the negative zero value', () => {
            it('skips the reverse-mapping key', () => {
                expect(members(Zero)).toStrictEqual(['Negative']);
            });
        });

        describe('when the numeric keys are not reverse mappings', () => {
            it('keeps the keys', () => {
                expect(members({ 0: 'A', 1: 'toString', A: 1, B: 0 })).toStrictEqual(['0', '1', 'A', 'B']);
                expect(members({ '01': 'A', 'A': 1 })).toStrictEqual(['01', 'A']);
            });
        });
        /* eslint-enable @typescript-eslint/naming-convention */
    });
});

describe(isReverseMapping, () => {
    describe('when the key is a reverse mapping of a numeric member', () => {
        it('returns true', () => {
            expect(isReverseMapping(NumericDirection, '0')).toBe(true);
            expect(isReverseMapping(NumericDirection, '3')).toBe(true);
            expect(isReverseMapping(MixedDirection, '1')).toBe(true);
            expect(isReverseMapping(MixedDirection, '-1')).toBe(true);
        });
    });

    describe('when the key is a reverse mapping of a negative zero member', () => {
        it('returns true', () => {
            expect(isReverseMapping(Zero, '0')).toBe(true);
        });
    });

    describe('when the key is the key of a member', () => {
        it('returns false', () => {
            expect(isReverseMapping(NumericDirection, 'Up')).toBe(false);
            expect(isReverseMapping(StringDirection, 'Up')).toBe(false);
            expect(isReverseMapping(MixedDirection, 'Right')).toBe(false);
            expect(isReverseMapping(Factor, '2FA')).toBe(false);
            expect(isReverseMapping(Limit, 'Infinity')).toBe(false);
        });
    });

    describe('when the key is not in the enum', () => {
        it('returns false', () => {
            expect(isReverseMapping(NumericDirection, '4')).toBe(false);
            expect(isReverseMapping(NumericDirection, 'Center')).toBe(false);
        });
    });

    /* eslint-disable @typescript-eslint/naming-convention -- testing enum-like objects with enum keys */
    describe('when the key is a reverse mapping of a NaN member', () => {
        it('returns true', () => {
            expect(isReverseMapping({ A: Number.NaN, NaN: 'A' }, 'NaN')).toBe(true);
        });
    });

    describe('when the number value of the named member does not convert to the key', () => {
        it('returns false', () => {
            expect(isReverseMapping({ '01': 'A', 'A': 1 }, '01')).toBe(false);
            expect(isReverseMapping({ 0: 'A', A: 1 }, '0')).toBe(false);
        });
    });

    describe('when the value names a member with a string value', () => {
        it('returns false', () => {
            expect(isReverseMapping({ 0: 'A', A: 'a' }, '0')).toBe(false);
        });
    });

    describe('when the value names an inherited property', () => {
        it('returns false', () => {
            expect(isReverseMapping({ 1: 'toString', A: 1 }, '1')).toBe(false);
        });
    });
    /* eslint-enable @typescript-eslint/naming-convention */
});
