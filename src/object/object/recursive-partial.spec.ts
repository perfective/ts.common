import { describe, expect, it } from '@jest/globals';

import { RecursivePartial } from './recursive-partial';

interface Nested {
    first: string;
    second: string;
}

interface Example {
    required: Nested;
    optional?: Nested;
    nullable: Nested | null;
    list: Nested[];
    value: number;
}

describe('RecursivePartial', () => {
    it('marks the properties of a required nested object as optional', () => {
        const output: RecursivePartial<Example> = { required: { first: 'one' } };

        expect(output).toStrictEqual({ required: { first: 'one' } });
    });

    it('marks the properties of an optional nested object as optional', () => {
        const output: RecursivePartial<Example> = { optional: { first: 'one' } };

        expect(output).toStrictEqual({ optional: { first: 'one' } });
    });

    it('marks the properties of a nullable nested object as optional', () => {
        const output: RecursivePartial<Example> = { nullable: { first: 'one' } };

        expect(output).toStrictEqual({ nullable: { first: 'one' } });
    });

    it('keeps null for a nullable property', () => {
        const output: RecursivePartial<Example> = { nullable: null };

        expect(output).toStrictEqual({ nullable: null });
    });

    it('marks the properties of the array elements as optional', () => {
        const output: RecursivePartial<Example> = { list: [{ second: 'two' }] };

        expect(output).toStrictEqual({ list: [{ second: 'two' }] });
    });

    it('does not allow null for a property that is not nullable', () => {
        // @ts-expect-error -- TS2322: Type 'null' is not assignable to type 'RecursivePartial<Nested> | undefined'.
        const output: RecursivePartial<Example> = { required: null };

        expect(output).toStrictEqual({ required: null });
    });

    it('does not allow a different type of a primitive property', () => {
        // @ts-expect-error -- TS2322: Type 'string' is not assignable to type 'number'.
        const output: RecursivePartial<Example> = { value: 'one' };

        expect(output).toStrictEqual({ value: 'one' });
    });
});
