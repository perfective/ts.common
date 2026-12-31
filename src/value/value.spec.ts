import { describe, expect, it } from '@jest/globals';

import { typeOf } from './type-of/type-of';
import { defined, isAbsent, isDefined, isNotNull, isNull, isPresent, isUndefined, notNull, present } from './value';

// These functions compile only if the type guards narrow the `unknown` type in both branches.
/* eslint-disable @typescript-eslint/no-empty-object-type -- testing types */
function narrowedDefined(value: unknown): string {
    if (isDefined(value)) {
        const included: {} | null = value;
        return `included ${typeOf(included)}`;
    }
    // @ts-expect-error -- TS2322: Type 'undefined' is not assignable to type 'never'.
    const excluded: never = value;
    return `excluded ${String(excluded)}`;
}

function narrowedNotNull(value: unknown): string {
    if (isNotNull(value)) {
        const included: {} | undefined = value;
        return `included ${typeOf(included)}`;
    }
    // @ts-expect-error -- TS2322: Type 'null' is not assignable to type 'never'.
    const excluded: never = value;
    return `excluded ${String(excluded)}`;
}

function narrowedPresent(value: unknown): string {
    if (isPresent(value)) {
        const included: {} = value;
        return `included ${typeOf(included)}`;
    }
    // @ts-expect-error -- TS2322: Type 'null | undefined' is not assignable to type 'never'.
    const excluded: never = value;
    return `excluded ${String(excluded)}`;
}
/* eslint-enable @typescript-eslint/no-empty-object-type */

function presentOr<T, U extends string>(fallback: T, value: T | U | null | undefined): T | U {
    if (isPresent(value)) {
        // @ts-expect-error -- TS2322: Type 'Present<T> | Present<U>' is not assignable to type 'U'.
        const output: U = value;
        return output;
    }
    return fallback;
}

describe(defined, () => {
    describe('when a value is defined', () => {
        it('returns the given value', () => {
            expect(defined(null)).toBeNull();
            expect(defined(0)).toBe(0);
            expect(defined('')).toBe('');
            expect(defined(false)).toBe(false);
        });
    });

    describe('when a value is undefined', () => {
        it('throws an error', () => {
            expect(() => defined(undefined)).toThrow(TypeError);
            expect(() => defined(undefined)).toThrow('Value is undefined');
        });
    });
});

describe(isDefined, () => {
    describe('when the value is defined', () => {
        it('returns true', () => {
            expect(isDefined('')).toBe(true);
            expect(isDefined(0)).toBe(true);
            expect(isDefined(false)).toBe(true);
            expect(isDefined(null)).toBe(true);
        });
    });

    describe('when the value is undefined', () => {
        it('returns false', () => {
            expect(isDefined(undefined)).toBe(false);
        });
    });

    it('narrows an unknown value in both branches', () => {
        expect(narrowedDefined(null)).toBe('included null');
        expect(narrowedDefined(undefined)).toBe('excluded undefined');
    });
});

describe(isUndefined, () => {
    describe('when the value is defined', () => {
        it('returns false', () => {
            expect(isUndefined('')).toBe(false);
            expect(isUndefined(0)).toBe(false);
            expect(isUndefined(false)).toBe(false);
            expect(isUndefined(null)).toBe(false);
        });
    });

    describe('when the value is undefined', () => {
        it('returns true', () => {
            expect(isUndefined(undefined)).toBe(true);
        });
    });
});

describe(notNull, () => {
    describe('when a value is not null', () => {
        it('returns the given value', () => {
            // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- testing an edge case
            expect(notNull(undefined)).toBeUndefined();
            expect(notNull(0)).toBe(0);
            expect(notNull('')).toBe('');
            expect(notNull(false)).toBe(false);
        });
    });

    describe('when a value is null', () => {
        it('throws an error', () => {
            expect(() => notNull(null)).toThrow(TypeError);
            expect(() => notNull(null)).toThrow('Value is null');
        });
    });
});

describe(isNotNull, () => {
    describe('when the value is not null', () => {
        it('returns true', () => {
            expect(isNotNull('')).toBe(true);
            expect(isNotNull(0)).toBe(true);
            expect(isNotNull(false)).toBe(true);
            expect(isNotNull(undefined)).toBe(true);
        });
    });

    describe('when the value is null', () => {
        it('returns false', () => {
            expect(isNotNull(null)).toBe(false);
        });
    });

    it('narrows an unknown value in both branches', () => {
        expect(narrowedNotNull(undefined)).toBe('included undefined');
        expect(narrowedNotNull(null)).toBe('excluded null');
    });
});

describe(isNull, () => {
    describe('when the value is not null', () => {
        it('returns false', () => {
            expect(isNull('')).toBe(false);
            expect(isNull(0)).toBe(false);
            expect(isNull(false)).toBe(false);
            expect(isNull(undefined)).toBe(false);
        });
    });

    describe('when the value is null', () => {
        it('returns true', () => {
            expect(isNull(null)).toBe(true);
        });
    });
});

describe(present, () => {
    describe('when a value is not null and is defined', () => {
        it('returns the given value', () => {
            expect(present(0)).toBe(0);
            expect(present('')).toBe('');
            expect(present(false)).toBe(false);
        });
    });

    describe('when a value is null', () => {
        it('throws an error', () => {
            expect(() => present(null)).toThrow(TypeError);
            expect(() => present(null)).toThrow('Value is null');
        });
    });

    describe('when a value is undefined', () => {
        it('throws an error', () => {
            expect(() => present(undefined)).toThrow(TypeError);
            expect(() => present(undefined)).toThrow('Value is undefined');
        });
    });
});

describe(isPresent, () => {
    describe('when the value is defined and not null', () => {
        it('returns true', () => {
            expect(isPresent('')).toBe(true);
            expect(isPresent(0)).toBe(true);
            expect(isPresent(false)).toBe(true);
            expect(isPresent([])).toBe(true);
            expect(isPresent({})).toBe(true);
        });
    });

    describe('when the value is undefined', () => {
        it('returns false', () => {
            expect(isPresent(undefined)).toBe(false);
        });
    });

    describe('when the value is null', () => {
        it('returns false', () => {
            expect(isPresent(null)).toBe(false);
        });
    });

    it('narrows an unknown value in both branches', () => {
        expect(narrowedPresent(0)).toBe('included number');
        expect(narrowedPresent(null)).toBe('excluded null');
        expect(narrowedPresent(undefined)).toBe('excluded undefined');
    });

    it('keeps each type parameter of a generic union', () => {
        expect(presentOr<number, string>(0, 1)).toBe(1);
        expect(presentOr<number, string>(1, 'a')).toBe('a');
        expect(presentOr<number, string>(2, null)).toBe(2);
    });
});

describe(isAbsent, () => {
    describe('when the value is defined and not null', () => {
        it('returns false', () => {
            expect(isAbsent('')).toBe(false);
            expect(isAbsent(0)).toBe(false);
            expect(isAbsent(false)).toBe(false);
            expect(isAbsent([])).toBe(false);
            expect(isAbsent({})).toBe(false);
        });
    });

    describe('when the value is undefined', () => {
        it('returns true', () => {
            expect(isAbsent(undefined)).toBe(true);
        });
    });

    describe('when the value is null', () => {
        it('returns true', () => {
            expect(isAbsent(null)).toBe(true);
        });
    });
});
