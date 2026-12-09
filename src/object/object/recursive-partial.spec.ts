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
    optionalList?: Nested[];
    mixedList: string[] | Nested[];
    optionalTuple?: [number, number];
    nullableTuple: [number, number] | null;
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

    it('marks the properties of the elements of an optional array as optional', () => {
        const output: RecursivePartial<Example> = { optionalList: [{ first: 'one' }] };

        expect(output).toStrictEqual({ optionalList: [{ first: 'one' }] });
    });

    it('allows an array with the elements of each member of a union of array types', () => {
        const list: (string | Nested)[] = ['one', { first: 'one', second: 'two' }];
        const output: RecursivePartial<Example> = { mixedList: list };

        expect(output).toStrictEqual({ mixedList: ['one', { first: 'one', second: 'two' }] });
    });

    it('keeps the length of an optional tuple', () => {
        const output: RecursivePartial<Example> = { optionalTuple: [1, 2] };
        const tuple: [number, number] | undefined = output.optionalTuple;

        expect(tuple).toStrictEqual([1, 2]);
    });

    it('keeps the length of a nullable tuple', () => {
        const output: RecursivePartial<Example> = { nullableTuple: [1, 2] };
        const tuple: [number, number] | null | undefined = output.nullableTuple;

        expect(tuple).toStrictEqual([1, 2]);
    });

    it('does not allow a tuple of a different length for an optional tuple', () => {
        // @ts-expect-error -- TS2322: Type '[number, number, number]' is not assignable to type '[number, number]'.
        const output: RecursivePartial<Example> = { optionalTuple: [1, 2, 3] };

        expect(output).toStrictEqual({ optionalTuple: [1, 2, 3] });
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
