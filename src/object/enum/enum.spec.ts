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
    it('returns keys of a numeric enum', () => {
        const directions: Member<NumericDirection>[] = members(NumericDirection);

        expect(directions).toStrictEqual(['Up', 'Down', 'Left', 'Right']);
    });

    it('returns keys of a string enum', () => {
        const directions: Member<StringDirection>[] = members(StringDirection);

        expect(directions).toStrictEqual(['Up', 'Down', 'Left', 'Right']);
    });

    it('returns keys of a mixed enum', () => {
        const directions: Member<MixedDirection>[] = members(MixedDirection);

        expect(directions).toStrictEqual(['Up', 'Right', 'Down', 'Left']);
    });

    /* eslint-disable @typescript-eslint/naming-convention -- testing enum-like objects with enum keys */
    it('keeps keys that start with a number', () => {
        expect(members(Mode)).toStrictEqual(['3D', 'Other']);
        expect(members(Factor)).toStrictEqual(['A', '2FA']);
        expect(members({ '2xx': 'Success', '4xx': 'ClientError', 'Ok': 'ok' }))
            .toStrictEqual(['2xx', '4xx', 'Ok']);
    });

    it('keeps the Infinity and NaN keys of members', () => {
        expect(members(Limit)).toStrictEqual(['Infinity', 'B']);
        expect(members({ NaN: 'nan', Infinity: 'infinity' })).toStrictEqual(['NaN', 'Infinity']);
    });

    it('skips the NaN reverse-mapping key', () => {
        expect(members({ A: Number.NaN, NaN: 'A' })).toStrictEqual(['A']);
    });

    it('skips the reverse-mapping key of a negative zero member', () => {
        expect(members(Zero)).toStrictEqual(['Negative']);
    });

    it('keeps numeric keys that are not reverse mappings', () => {
        expect(members({ 0: 'A', 1: 'toString', A: 1, B: 0 })).toStrictEqual(['0', '1', 'A', 'B']);
        expect(members({ '01': 'A', 'A': 1 })).toStrictEqual(['01', 'A']);
    });
    /* eslint-enable @typescript-eslint/naming-convention */
});

describe(isReverseMapping, () => {
    it('returns true for the reverse-mapping keys of numeric members', () => {
        expect(isReverseMapping(NumericDirection, '0')).toBe(true);
        expect(isReverseMapping(NumericDirection, '3')).toBe(true);
        expect(isReverseMapping(MixedDirection, '1')).toBe(true);
        expect(isReverseMapping(MixedDirection, '-1')).toBe(true);
    });

    it('returns false for the keys of members', () => {
        expect(isReverseMapping(NumericDirection, 'Up')).toBe(false);
        expect(isReverseMapping(StringDirection, 'Up')).toBe(false);
        expect(isReverseMapping(MixedDirection, 'Right')).toBe(false);
        expect(isReverseMapping(Factor, '2FA')).toBe(false);
        expect(isReverseMapping(Limit, 'Infinity')).toBe(false);
    });

    it('returns false for a key that is not in the enum', () => {
        expect(isReverseMapping(NumericDirection, '4')).toBe(false);
        expect(isReverseMapping(NumericDirection, 'Center')).toBe(false);
    });

    it('returns true for the reverse-mapping key of a negative zero member', () => {
        expect(isReverseMapping(Zero, '0')).toBe(true);
    });

    /* eslint-disable @typescript-eslint/naming-convention -- testing enum-like objects with enum keys */
    it('returns true for the NaN reverse-mapping key', () => {
        expect(isReverseMapping({ A: Number.NaN, NaN: 'A' }, 'NaN')).toBe(true);
    });

    it('returns false when the number value does not convert to the key', () => {
        expect(isReverseMapping({ '01': 'A', 'A': 1 }, '01')).toBe(false);
        expect(isReverseMapping({ 0: 'A', A: 1 }, '0')).toBe(false);
    });

    it('returns false when the value names a member with a string value', () => {
        expect(isReverseMapping({ 0: 'A', A: 'a' }, '0')).toBe(false);
    });

    it('returns false when the value names an inherited property', () => {
        expect(isReverseMapping({ 1: 'toString', A: 1 }, '1')).toBe(false);
    });
    /* eslint-enable @typescript-eslint/naming-convention */
});
