import { describe, expect, it } from '@jest/globals';

import { IsUnion } from './union';

describe('type IsUnion', () => {
    describe('when a given type is a union type', () => {
        it('resolves to true', () => {
            const output: IsUnion<string | number> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a union with an Error type', () => {
            const output: IsUnion<number | Error> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for the boolean type', () => {
            const output: IsUnion<boolean> = true;

            expect(output).toBe(true);
        });

        it('cannot be false', () => {
            // @ts-expect-error -- TS2322: Type 'false' is not assignable to type 'true'.
            const output: IsUnion<string | number> = false;

            expect(output).toBe(false);
        });
    });

    describe('when a given type is never', () => {
        it('resolves to never', () => {
            const output: [IsUnion<never>] extends [never] ? true : false = true;

            expect(output).toBe(true);
        });
    });

    describe('when a given type is not a union type', () => {
        it('resolves to false', () => {
            const output: IsUnion<string> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for an object type', () => {
            const output: IsUnion<{ name: string; }> = false;

            expect(output).toBe(false);
        });

        it('cannot be true', () => {
            // @ts-expect-error -- TS2322: Type 'true' is not assignable to type 'false'.
            const output: IsUnion<string> = true;

            expect(output).toBe(true);
        });
    });
});
