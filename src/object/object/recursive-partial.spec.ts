import { describe, expect, it } from '@jest/globals';

import { RecursivePartial, RecursivePartialMember } from './recursive-partial';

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
    readonlyList: readonly Nested[];
    date: Date;
    optionalDate?: Date;
    mixedList: string[] | Nested[];
    tuple: [number, number];
    restTuple: [number, ...string[]];
    tupleUnion: [1, 2] | [3, 4];
    tupleOrArray: [number, number] | string[];
    tupleList: [string, number][];
    optionalTuple?: [number, number];
    nullableTuple: [number, number] | null;
    optionalRestTuple?: [number, ...string[]];
    nullableRestTuple: [number, ...string[]] | null;
    callback: (value: number) => string;
    optionalCallback?: () => string;
    constructable: new (value: number) => Date;
    callbacks: (() => string)[];
    value: number;
}

describe('type RecursivePartial', () => {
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

    it('marks the properties of the elements of a readonly array as optional', () => {
        const output: RecursivePartial<Example> = { readonlyList: [{ first: 'one' }] };

        expect(output).toStrictEqual({ readonlyList: [{ first: 'one' }] });
    });

    it('keeps a Date property', () => {
        const output: RecursivePartial<Example> = { date: new Date(0), optionalDate: new Date(0) };
        const date: Date | undefined = output.date;
        const optionalDate: Date | undefined = output.optionalDate;

        expect(date).toStrictEqual(new Date(0));
        expect(optionalDate).toStrictEqual(new Date(0));
    });

    it('allows an array with the elements of each member of a union of array types', () => {
        const list: (string | Nested)[] = ['one', { first: 'one', second: 'two' }];
        const output: RecursivePartial<Example> = { mixedList: list };

        expect(output).toStrictEqual({ mixedList: ['one', { first: 'one', second: 'two' }] });
    });

    it('keeps the length of a required tuple', () => {
        const output: RecursivePartial<Example> = { tuple: [1, 2] };
        const tuple: [number, number] | undefined = output.tuple;

        expect(tuple).toStrictEqual([1, 2]);
    });

    it('keeps the element types of a required tuple with a rest element', () => {
        const output: RecursivePartial<Example> = { restTuple: [1, 'one'] };
        const tuple: [number, ...string[]] | undefined = output.restTuple;

        expect(tuple).toStrictEqual([1, 'one']);
    });

    it('keeps each tuple of a union of tuples', () => {
        const output: RecursivePartial<Example> = { tupleUnion: [3, 4] };
        const tuple: [1, 2] | [3, 4] | undefined = output.tupleUnion;

        expect(tuple).toStrictEqual([3, 4]);
    });

    it('keeps the tuple of a union of a tuple and an array', () => {
        const output: RecursivePartial<Example> = { tupleOrArray: ['one'] };
        const tuple: [number, number] | string[] | undefined = output.tupleOrArray;

        expect(tuple).toStrictEqual(['one']);
    });

    it('keeps the length of the tuples of an array', () => {
        const output: RecursivePartial<Example> = { tupleList: [['one', 1]] };
        const tuples: [string, number][] | undefined = output.tupleList;

        expect(tuples).toStrictEqual([['one', 1]]);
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

    it('keeps the element types of an optional tuple with a rest element', () => {
        const output: RecursivePartial<Example> = { optionalRestTuple: [1, 'one'] };
        const tuple: [number, ...string[]] | undefined = output.optionalRestTuple;

        expect(tuple).toStrictEqual([1, 'one']);
    });

    it('keeps the element types of a nullable tuple with a rest element', () => {
        const output: RecursivePartial<Example> = { nullableRestTuple: [1, 'one'] };
        const tuple: [number, ...string[]] | null | undefined = output.nullableRestTuple;

        expect(tuple).toStrictEqual([1, 'one']);
    });

    it('keeps a function property callable', () => {
        const output: RecursivePartial<Example> = { callback: String, optionalCallback: String };
        const callback: ((value: number) => string) | undefined = output.callback;
        const optionalCallback: (() => string) | undefined = output.optionalCallback;

        expect(callback).toBe(String);
        expect(optionalCallback).toBe(String);
    });

    it('keeps the functions of an array callable', () => {
        const output: RecursivePartial<Example> = { callbacks: [String] };
        const callbacks: (() => string)[] | undefined = output.callbacks;

        expect(callbacks).toStrictEqual([String]);
    });

    it('keeps a constructor property constructable', () => {
        const output: RecursivePartial<Example> = { constructable: Date };
        const constructable: (new (value: number) => Date) | undefined = output.constructable;

        expect(constructable).toBe(Date);
    });

    it('does not allow an object for a function property', () => {
        // @ts-expect-error -- TS2322: Type '{}' is not assignable to type '(value: number) => string'.
        const output: RecursivePartial<Example> = { callback: {} };

        expect(output).toStrictEqual({ callback: {} });
    });

    it('does not allow a tuple without the required elements for an optional tuple with a rest element', () => {
        // @ts-expect-error -- TS2322: Type '[]' is not assignable to type '[number, ...string[]]'.
        const output: RecursivePartial<Example> = { optionalRestTuple: [] };

        expect(output).toStrictEqual({ optionalRestTuple: [] });
    });

    it('does not allow a tuple of a different length for a required tuple', () => {
        // @ts-expect-error -- TS2322: Type '[number, number, number]' is not assignable to type '[number, number]'.
        const output: RecursivePartial<Example> = { tuple: [1, 2, 3] };

        expect(output).toStrictEqual({ tuple: [1, 2, 3] });
    });

    it('does not allow a mix of the elements of a union of tuples', () => {
        // @ts-expect-error -- TS2322: Type '[1, 4]' is not assignable to type '[1, 2] | [3, 4]'.
        const output: RecursivePartial<Example> = { tupleUnion: [1, 4] };

        expect(output).toStrictEqual({ tupleUnion: [1, 4] });
    });

    it('does not allow a tuple of a different length for an optional tuple', () => {
        // @ts-expect-error -- TS2322: Type '[number, number, number]' is not assignable to type '[number, number]'.
        const output: RecursivePartial<Example> = { optionalTuple: [1, 2, 3] };

        expect(output).toStrictEqual({ optionalTuple: [1, 2, 3] });
    });

    it('does not allow undefined for an element of a readonly array', () => {
        // @ts-expect-error -- TS2322: Type 'undefined' is not assignable to type 'RecursivePartial<Nested>'.
        const output: RecursivePartial<Example> = { readonlyList: [undefined] };

        expect(output).toStrictEqual({ readonlyList: [undefined] });
    });

    it('does not allow an object for a Date property', () => {
        // @ts-expect-error -- TS2740: Type '{}' is missing the following properties from type 'Date'.
        // eslint-disable-next-line @typescript-eslint/no-base-to-string -- TSC rejects it
        const output: RecursivePartial<Example> = { date: {} };

        expect(output).toStrictEqual({ date: {} });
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

/**
 * A return type that a consumer declares with the exported {@linkcode RecursivePartialMember} type.
 */
function declaredMembers<T>(value: RecursivePartial<{ list: T[]; }>): RecursivePartialMember<T>[] | undefined {
    return value.list;
}

describe('type RecursivePartialMember', () => {
    it('is the type of the elements of an array property', () => {
        const output: RecursivePartial<Nested>[] | undefined = declaredMembers<Nested>({ list: [{ first: 'one' }] });

        expect(output).toStrictEqual([{ first: 'one' }]);
    });

    it('keeps the members of a union that are not objects with properties', () => {
        const output: RecursivePartialMember<Nested | [number, number] | null>[] = [{ first: 'one' }, [1, 2], null];

        expect(output).toStrictEqual([{ first: 'one' }, [1, 2], null]);
    });
});
