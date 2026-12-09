import { describe, expect, it } from '@jest/globals';

import { Member, members } from './enum';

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
