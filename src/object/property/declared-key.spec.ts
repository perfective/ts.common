import { describe, expect, it } from '@jest/globals';

import { IsDeclaredKey } from './declared-key';

interface Scores {
    [name: string]: number;
    id: number;
}

describe('type IsDeclaredKey', () => {
    describe('when the type declares the key', () => {
        it('resolves to true for a required property', () => {
            const output: IsDeclaredKey<{ id: number; }, 'id'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for an optional property', () => {
            const output: IsDeclaredKey<{ id?: number; }, 'id'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a symbol property', () => {
            const output: IsDeclaredKey<{ [Symbol.iterator]: number; }, typeof Symbol.iterator> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a named property next to an index signature', () => {
            const output: IsDeclaredKey<Scores, 'id'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a property of an array', () => {
            const output: IsDeclaredKey<number[], 'length'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a property of a string', () => {
            const output: IsDeclaredKey<string, 'length'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a tuple position as a number', () => {
            const output: IsDeclaredKey<[number, string], 0> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a tuple position as a string', () => {
            const output: IsDeclaredKey<[number, string], '0'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a position before the rest elements of a tuple', () => {
            const output: IsDeclaredKey<[number, ...number[]], 0> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a union of declared keys', () => {
            const output: IsDeclaredKey<[number, string], 0 | 'length'> = true;

            expect(output).toBe(true);
        });

        it('resolves to true for a key of each member of a union', () => {
            const output: IsDeclaredKey<{ id: number; } | { id: string; }, 'id'> = true;

            expect(output).toBe(true);
        });

        it('cannot be false', () => {
            // @ts-expect-error -- TS2322: Type 'false' is not assignable to type 'true'.
            const output: IsDeclaredKey<{ id: number; }, 'id'> = false;

            expect(output).toBe(false);
        });
    });

    describe('when only an index signature allows the key', () => {
        it('resolves to false for an array index', () => {
            const output: IsDeclaredKey<number[], 0> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a readonly array index', () => {
            const output: IsDeclaredKey<readonly number[], 0> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a string index', () => {
            const output: IsDeclaredKey<string, 0> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a dictionary key', () => {
            const output: IsDeclaredKey<Record<string, number>, 'id'> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a number dictionary key', () => {
            const output: IsDeclaredKey<Record<number, number>, 1> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a symbol dictionary key', () => {
            const output: IsDeclaredKey<Record<symbol, number>, typeof Symbol.iterator> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a template literal key', () => {
            const output: IsDeclaredKey<Record<`data-${string}`, number>, 'data-id'> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for an undeclared key next to a named property', () => {
            const output: IsDeclaredKey<Scores, 'name'> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a rest element of a tuple', () => {
            const output: IsDeclaredKey<[number, ...number[]], 1> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a union of declared and undeclared keys', () => {
            const output: IsDeclaredKey<Scores, 'id' | 'name'> = false;

            expect(output).toBe(false);
        });

        it('resolves to false for a key that only one member of a union declares', () => {
            const output: IsDeclaredKey<Record<string, number> | { id: number; }, 'id'> = false;

            expect(output).toBe(false);
        });

        it('cannot be true', () => {
            // @ts-expect-error -- TS2322: Type 'true' is not assignable to type 'false'.
            const output: IsDeclaredKey<number[], 0> = true;

            expect(output).toBe(true);
        });
    });
});
