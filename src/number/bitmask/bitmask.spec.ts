import { describe, expect, it } from '@jest/globals';

import { Enum } from '../../object/enum/enum';

import { Bitmask, bitmask, hasFlagOn, isFlagOn, raisedFlags } from './bitmask';

enum BitBool {
    True = 0b1111_1111,
    False = 0,
}

enum CharBool {
    True = 't',
    False = 'f',
}

/* eslint-disable @typescript-eslint/naming-convention -- testing an enum key that starts with a number */
enum Factor {
    'A' = 1,
    '2FA' = 2,
}
/* eslint-enable @typescript-eslint/naming-convention */

enum Style {
    None = 0,
    Dotted = 1,
    Dashed = 2,
    Solid = 4,
    Double = 8,
    Groove = 16,
    Ridge = 32,
    Inset = 64,
    Onset = 128,
}

enum HighFlag {
    // eslint-disable-next-line no-bitwise -- the bit-31 flag declared the TypeScript way
    Signed = 1 << 31,
    // The positive `2 ** 31`.
    Positive = 2_147_483_648,
}

describe('type Bitmask', () => {
    it('can be created without a generic type parameter', () => {
        const flags: Bitmask = 0b1001_0110;

        expect(flags).toBe(150);
    });

    it('must be used with a number-based enum', () => {
        const truth: Bitmask<Enum<BitBool>> = BitBool.True;

        expect(truth).toBe(255);
    });

    it('cannot be used with a string-based enum', () => {
        // @ts-expect-error -- TS2322: Type 'CharBool' is not assignable to type 'number'.
        const truth: Bitmask = CharBool.True;

        expect(truth).toBe('t');
    });
});

describe(bitmask, () => {
    it('creates a bitmask with the given flags on', () => {
        expect(bitmask([Style.Dotted, Style.Double, Style.Inset]))
            .toBe(0b0100_1001);
        expect(bitmask([Style.None, Style.Solid, Style.Groove, Style.Ridge, Style.Onset]))
            .toBe(0b1011_0100);
    });

    it('accepts a readonly array', () => {
        expect(bitmask([Style.Dotted, Style.Double] as const))
            .toBe(0b1001);
    });

    it('returns a signed 32-bit integer', () => {
        // eslint-disable-next-line no-bitwise -- the bit-31 flag declared the TypeScript way
        expect(bitmask([1 << 31]))
            .toBe(-2_147_483_648);
        expect(bitmask([2 ** 31]))
            .toBe(-2_147_483_648);
    });

    it('keeps only the low 32 bits of a value above bit 31', () => {
        expect(bitmask([2 ** 32]))
            .toBe(0);
        expect(bitmask([2 ** 32 + 1]))
            .toBe(1);
        expect(bitmask([2 ** 32 + 1, 2]))
            .toBe(3);
    });

    it('takes a shift count modulo 32', () => {
        // eslint-disable-next-line no-bitwise -- the shift count wraps to 0
        expect(bitmask([1 << 32]))
            .toBe(1);
    });
});

describe(raisedFlags, () => {
    it('returns flags that are raised on the given bitmask', () => {
        expect(raisedFlags(Style, 0b0100_1001))
            .toStrictEqual(['Dotted', 'Double', 'Inset']);
    });

    describe('when the flag keys start with a number', () => {
        it('returns the raised flags', () => {
            expect(raisedFlags(Factor, 0b11))
                .toStrictEqual(['A', '2FA']);
        });
    });

    describe('when the bit-31 flag is raised', () => {
        it('returns only the flag that is declared as `1 << 31`', () => {
            expect(raisedFlags(HighFlag, bitmask([HighFlag.Signed])))
                .toStrictEqual(['Signed']);
        });
    });
});

describe(isFlagOn, () => {
    describe('when all of the given flags are raised on the bitmask', () => {
        it('returns true', () => {
            expect(isFlagOn(0b0110_0011, 0b0110_0010))
                .toBe(true);
            expect(isFlagOn<Style>(0b0100_1001, Style.Dotted))
                .toBe(true);
        });
    });

    describe('when any the given flag is not raised on the bitmask', () => {
        it('returns false', () => {
            expect(isFlagOn(0b1001_0110, 0b0100_1001))
                .toBe(false);
        });
    });

    describe('when a given flag is 0', () => {
        it('returns false', () => {
            expect(isFlagOn(BitBool.True, BitBool.False))
                .toBe(false);
        });
    });

    describe('when the bit-31 flag is declared as `1 << 31`', () => {
        it('returns true for the raised flag', () => {
            // eslint-disable-next-line no-bitwise -- the bit-31 flag declared the TypeScript way
            expect(isFlagOn(bitmask([1 << 31, 1]), 1 << 31))
                .toBe(true);
        });
    });

    describe('when the bit-31 flag is declared as the positive `2 ** 31`', () => {
        it('returns false', () => {
            expect(isFlagOn(bitmask([2 ** 31]), 2 ** 31))
                .toBe(false);
        });
    });
});

describe(hasFlagOn, () => {
    describe('hasFlagOn(flag)', () => {
        describe('when all of the given flags are raised on the bitmask', () => {
            it('returns true', () => {
                expect(hasFlagOn(0b0000_0010)(0b0000_0010))
                    .toBe(true);
                expect(hasFlagOn(0b0110_0010)(0b0110_0011))
                    .toBe(true);
            });
        });

        describe('when any the given flag is not raised on the bitmask', () => {
            it('returns false', () => {
                expect(hasFlagOn(0b0000_0010)(0b0000_0001))
                    .toBe(false);
            });
        });

        describe('when flag is 0', () => {
            it('returns false', () => {
                expect(hasFlagOn<BitBool>(BitBool.False)(BitBool.True))
                    .toBe(false);
            });
        });

        describe('when the bit-31 flag is declared as `1 << 31`', () => {
            it('returns true for the raised flag', () => {
                expect(hasFlagOn<HighFlag>(HighFlag.Signed)(bitmask([HighFlag.Signed])))
                    .toBe(true);
            });
        });

        describe('when the bit-31 flag is declared as the positive `2 ** 31`', () => {
            it('returns false', () => {
                expect(hasFlagOn<HighFlag>(HighFlag.Positive)(bitmask([HighFlag.Positive])))
                    .toBe(false);
            });
        });
    });
});
