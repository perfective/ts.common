import { describe, expect, it } from '@jest/globals';

import { isTruthy, Predicate } from '../../boolean/predicate/predicate';
import { FilteredValue } from '..';

import {
    assigned,
    copyOf,
    filter,
    indexByValue,
    omit,
    ownEnumerableKeys,
    ownPropertyKey,
    pick,
    recordFiltered,
    recordFromArray,
    recordFromEntries,
    recordWithAssigned,
    recordWithOmitted,
    recordWithPicked,
    toRecordFromEntries,
} from './record';

describe(recordFromArray, () => {
    describe('when given an empty array', () => {
        it('creates an empty object', () => {
            expect(recordFromArray([])).toStrictEqual({});
        });
    });

    describe('when given an array', () => {
        it('creates an object with the given array values as keys and their indexes as values', () => {
            expect(recordFromArray(['a', 'b', 'c']))
                .toStrictEqual({
                    a: 0,
                    b: 1,
                    c: 2,
                });
        });

        it('keeps the last index of a repeated value', () => {
            expect(recordFromArray(['a', 'b', 'a'])).toStrictEqual({ a: 2, b: 1 });
        });

        it('creates an own property for the `__proto__` value', () => {
            const output = recordFromArray(['__proto__', 'a']);

            expect(Object.keys(output))
                .toStrictEqual(['__proto__', 'a']);
            expect(Object.getPrototypeOf(output))
                .toBe(Object.prototype);
        });
    });
});

describe(indexByValue, () => {
    it('adds the value as a key with the index as its value', () => {
        expect(indexByValue({ a: 0 }, 'b', 1)).toStrictEqual({ a: 0, b: 1 });
    });

    it('replaces the index of a value that is already in the record', () => {
        expect(indexByValue({ a: 0 }, 'a', 1)).toStrictEqual({ a: 1 });
    });
});

describe(recordFromEntries, () => {
    describe('when given an empty array', () => {
        it('creates an empty object', () => {
            expect(recordFromEntries([]))
                .toStrictEqual({});
        });
    });

    describe('when given an array of entries', () => {
        it('creates an object with entries keys as properties and entries values as their values', () => {
            expect(recordFromEntries([
                ['number', 0],
                ['string', 'string'],
                ['undefined', undefined],
                ['null', null],
            ])).toStrictEqual({
                number: 0,
                string: 'string',
                null: null,
                undefined,
            });
        });
    });

    describe('when given an entry with the `__proto__` key', () => {
        it('creates an own `__proto__` property and keeps the prototype', () => {
            const output = recordFromEntries([['__proto__', { polluted: true }]]);

            expect(Object.keys(output))
                .toStrictEqual(['__proto__']);
            expect(Object.getPrototypeOf(output))
                .toBe(Object.prototype);
        });
    });
});

describe(toRecordFromEntries, () => {
    it('adds the entry to the given record and returns the same record', () => {
        const record: Record<string, unknown> = { a: 1 };
        const output = toRecordFromEntries(record, ['b', 2]);

        expect(output).toBe(record);
        expect(record).toStrictEqual({ a: 1, b: 2 });
    });

    it('replaces the value of an existing key', () => {
        expect(toRecordFromEntries({ a: 1, b: 2 }, ['a', 3])).toStrictEqual({ a: 3, b: 2 });
    });

    it('creates an own `__proto__` property and keeps the prototype', () => {
        const output = toRecordFromEntries({}, ['__proto__', { polluted: true }]);

        expect(Object.keys(output)).toStrictEqual(['__proto__']);
        expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
    });
});

interface Example {
    a: string;
    b: number;
    c: boolean;
    d: string[];
}

const input: Example = {
    a: '',
    b: 0,
    c: false,
    d: [],
};

function isNonBlank(value: string): boolean {
    return value.trim().length > 0;
}

type UnionRow = { name: string; } | { name: string; count: number; };

describe(pick, () => {
    describe('pick(record, ...properties)', () => {
        it('creates a copy of a record with the given properties', () => {
            const output: Pick<Example, 'a' | 'b'> = pick(input, 'a', 'b');

            expect(output).toStrictEqual({
                a: '',
                b: 0,
            });
        });

        describe('when the given properties are number keys', () => {
            it('picks the properties', () => {
                const output = pick<Record<number | 'b', unknown>, 1 | 'b'>({ 1: 'a', 2: 'c', b: 2 }, 1, 'b');

                expect(output).toStrictEqual({ 1: 'a', b: 2 });
            });
        });

        describe('when the given properties are symbol keys', () => {
            it('picks the properties', () => {
                const key = Symbol('key');
                const output = pick({ [key]: 1, a: 2 }, key);

                expect(output).toStrictEqual({ [key]: 1 });
            });
        });

        it('skips non-enumerable keys', () => {
            const key = Symbol('key');
            const record: Record<string | symbol, number> = {};
            Object.defineProperties(record, {
                [key]: { value: 1, enumerable: false },
                a: { value: 2, enumerable: false },
            });

            expect(pick<Record<string | symbol, number>, string | symbol>(record, key, 'a')).toStrictEqual({});
        });

        it('skips inherited keys', () => {
            const output: Pick<Date, 'getTime'> = pick(new Date(), 'getTime');

            expect(output).toStrictEqual({});
        });

        it('picks the indexes of a string', () => {
            expect(pick('ab', 0)).toStrictEqual({ 0: 'a' });
        });

        it('creates an own `__proto__` property and keeps the prototype', () => {
            const record = recordFromEntries([['__proto__', { polluted: true }]]);
            const output = pick(record, '__proto__');

            expect(Object.keys(output)).toStrictEqual(['__proto__']);
            expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
        });
    });
});

describe(recordWithPicked, () => {
    describe('recordWithPicked(...properties)', () => {
        it('creates a copy of a record with the given properties', async () => {
            const output: Pick<Example, 'a' | 'b'> = await Promise.resolve(input).then(recordWithPicked('a', 'b'));

            expect(output).toStrictEqual({
                a: '',
                b: 0,
            });
        });
    });
});

describe(omit, () => {
    describe('omit(record, ...properties)', () => {
        it('creates a copy of a record without the given properties', () => {
            const output: Omit<Example, 'a' | 'b'> = omit(input, 'a', 'b');

            expect(output).toStrictEqual({
                c: false,
                d: [],
            });
        });

        describe('when the given properties are number keys', () => {
            it('omits the properties', () => {
                const output = omit<Record<number | 'b', unknown>, 1>({ 1: 'a', b: 2 }, 1);

                expect(output).toStrictEqual({ b: 2 });
            });
        });

        describe('when the given properties are symbol keys', () => {
            it('omits the properties', () => {
                const key = Symbol('key');
                const output = omit({ [key]: 1, a: 2 }, key);

                expect(output).toStrictEqual({ a: 2 });
            });
        });

        it('keeps enumerable symbol keys and skips non-enumerable keys', () => {
            const key = Symbol('key');
            const hidden = Symbol('hidden');
            const record: Record<string | symbol, number> = { [key]: 1, a: 2 };
            Object.defineProperty(record, hidden, { value: 3, enumerable: false });

            expect(omit(record, 'a')).toStrictEqual({ [key]: 1 });
        });

        it('skips inherited keys', () => {
            const output: Omit<Date, 'getTime'> = omit(new Date(), 'getTime');

            expect(output).toStrictEqual({});
        });

        it('keeps the indexes of a string', () => {
            expect(omit('ab')).toStrictEqual({ 0: 'a', 1: 'b' });
        });
    });
});

describe(recordWithOmitted, () => {
    describe('recordWithOmitted(properties)', () => {
        it('creates a copy of a record without the given properties', async () => {
            const output: Omit<Example, 'a' | 'b'> = await Promise.resolve(input).then(recordWithOmitted('a', 'b'));

            expect(output).toStrictEqual({
                c: false,
                d: [],
            });
        });
    });
});

describe(ownEnumerableKeys, () => {
    it('returns the own enumerable string keys and then the own enumerable symbol keys', () => {
        const key = Symbol('key');
        const record = { [key]: 1, b: 2, 1: 3 };

        expect(ownEnumerableKeys(record)).toStrictEqual(['1', 'b', key]);
    });

    it('skips non-enumerable keys', () => {
        const key = Symbol('key');
        const record: Record<string | symbol, number> = { a: 1 };
        Object.defineProperties(record, {
            [key]: { value: 2, enumerable: false },
            b: { value: 3, enumerable: false },
        });

        expect(ownEnumerableKeys(record)).toStrictEqual(['a']);
    });

    it('skips inherited keys', () => {
        const record: { b?: number; } = Object.create({ a: 1 }) as { b?: number; };
        record.b = 2;

        expect(ownEnumerableKeys(record)).toStrictEqual(['b']);
    });

    it('returns the indexes of a string', () => {
        expect(ownEnumerableKeys('ab')).toStrictEqual(['0', '1']);
    });
});

describe(ownPropertyKey, () => {
    it('converts a number to a string', () => {
        expect(ownPropertyKey(1)).toBe('1');
    });

    it('returns a string as it is', () => {
        expect(ownPropertyKey('a')).toBe('a');
    });

    it('returns a symbol as it is', () => {
        const key = Symbol('key');

        expect(ownPropertyKey(key)).toBe(key);
    });
});

describe(copyOf, () => {
    it('creates a copy of a record only with the given keys, in the order of the keys', () => {
        const key = Symbol('key');
        const record = { a: 1, b: 2, [key]: 3 };
        const output = copyOf(record, [key, 'a']);

        expect(output).toStrictEqual({ a: 1, [key]: 3 });
        expect(Reflect.ownKeys(output)).toStrictEqual(['a', key]);
        expect(output).not.toBe(record);
    });

    it('defines writable, enumerable, and configurable properties', () => {
        const record: Record<string, number> = {};
        Object.defineProperty(record, 'a', { value: 1, enumerable: false, writable: false });

        expect(Object.getOwnPropertyDescriptor(copyOf(record, ['a']), 'a')).toStrictEqual({
            value: 1,
            writable: true,
            enumerable: true,
            configurable: true,
        });
    });

    it('reads the value of a getter', () => {
        let reads = 0;
        const record = {
            get a(): number {
                reads += 1;
                return reads;
            },
        };

        expect(copyOf(record, ['a'])).toStrictEqual({ a: 1 });
        expect(reads).toBe(1);
    });

    it('copies the indexes of a string', () => {
        expect(copyOf('ab', ['1'])).toStrictEqual({ 1: 'b' });
    });

    it('creates an own `__proto__` property and keeps the prototype', () => {
        const record = recordFromEntries([['__proto__', { polluted: true }]]);
        const output = copyOf(record, ['__proto__']);

        expect(Object.keys(output)).toStrictEqual(['__proto__']);
        expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
    });

    describe('when given no keys', () => {
        it('creates an empty object', () => {
            expect(copyOf({ a: 1 }, [])).toStrictEqual({});
        });
    });
});

describe(filter, () => {
    describe('filter(record, condition)', () => {
        it('keeps only values that pass the filter', () => {
            const output: Partial<Example> = filter(input, isTruthy);

            expect(output)
                .toStrictEqual({
                    d: [],
                });
        });

        it('skips symbol keys', () => {
            const key = Symbol('key');

            expect(filter({ [key]: 1, a: 2 }, isTruthy)).toStrictEqual({ a: 2 });
        });

        it('requires a condition that accepts the value of each property', () => {
            // @ts-expect-error -- TS2345: Argument of type '(value: string) => boolean' is not assignable.
            expect(() => filter(input, isNonBlank))
                .toThrow(TypeError);
        });

        it('requires a condition that accepts the value of each property of each union member', () => {
            const row = { name: 'Ada', count: 1 } as UnionRow;

            // @ts-expect-error -- TS2345: Argument of type '(value: string) => boolean' is not assignable.
            expect(() => filter(row, isNonBlank))
                .toThrow(TypeError);
        });
    });
});

describe(recordFiltered, () => {
    describe('recordFiltered(condition)', () => {
        it('keeps only values that pass the filter', async () => {
            const output: Partial<Example> = await Promise.resolve(input).then(recordFiltered(isTruthy));

            expect(output)
                .toStrictEqual({
                    d: [],
                });
        });

        it('requires a condition that accepts the value of each property', () => {
            // @ts-expect-error -- TS2345: Argument of type '(value: string) => boolean' is not assignable.
            expect(() => recordFiltered<Example>(isNonBlank)(input))
                .toThrow(TypeError);
        });

        it('requires a condition that accepts the value of each property of each union member', () => {
            const row = { name: 'Ada', count: 1 } as UnionRow;

            // @ts-expect-error -- TS2345: Argument of type '(value: string) => boolean' is not assignable.
            expect(() => recordFiltered<UnionRow | null>(isNonBlank)(row))
                .toThrow(TypeError);
        });
    });
});

describe(assigned, () => {
    describe('assigned(value, ...overrides)', () => {
        interface ExampleA {
            a: number;
            b: number;
        }
        const input: ExampleA = {
            a: 0,
            b: 1,
        };

        it('creates a shallow copy of the given value with the given overrides', () => {
            const output: ExampleA = assigned(input, {
                a: -1,
            });

            expect(output).toStrictEqual({
                a: -1,
                b: 1,
            });
            expect(output).not.toBe(input);
        });

        it('creates a record instead of the original object', () => {
            const output: Date & ExampleA = assigned(new Date(), {
                a: 0,
                b: 1,
            });

            expect(output).toBeInstanceOf(Object);
            expect(output).not.toBeInstanceOf(Date);
            expect(output).toStrictEqual({
                a: 0,
                b: 1,
            });
        });

        interface ExampleB {
            a: string;
            c: string;
        }

        it('extends a shallow copy of the given value with the given overrides', () => {
            const output: ExampleA & ExampleB = assigned(input, {
                a: '0',
                c: '1',
            });

            expect(output).toStrictEqual({
                a: '0',
                b: 1,
                c: '1',
            });
        });

        it('extends a shallow copy of the given value with the given multiple overrides', () => {
            const output: ExampleA & ExampleB = assigned(input, {
                a: '0',
                c: '1',
            }, {
                b: -1,
            });

            expect(output).toStrictEqual({
                a: '0',
                b: -1,
                c: '1',
            });
        });
    });
});

describe(recordWithAssigned, () => {
    interface ExampleA {
        a: number;
        b: number;
    }
    const input: ExampleA = {
        a: 0,
        b: 1,
    };

    describe('recordWithAssigned(...overrides)', () => {
        it('creates a shallow copy of the given value with the given overrides', () => {
            const output: ExampleA = recordWithAssigned<ExampleA>({
                a: -1,
            })(input);

            expect(output).toStrictEqual({
                a: -1,
                b: 1,
            });
            expect(output).not.toBe(input);
        });

        interface ExampleB {
            a: string;
            c: string;
        }

        it('extends a shallow copy of the given value with the given overrides', () => {
            const output: ExampleA & ExampleB = recordWithAssigned<ExampleA, ExampleB>({
                a: '0',
                c: '1',
            })(input);

            expect(output).toStrictEqual({
                a: '0',
                b: 1,
                c: '1',
            });
        });

        it('extends a shallow copy of the given value with the given multiple overrides', () => {
            const output: ExampleA & ExampleB = recordWithAssigned<ExampleA, ExampleB>({
                a: '0',
                c: '1',
            }, {
                b: -1,
            })(input);

            expect(output).toStrictEqual({
                a: '0',
                b: -1,
                c: '1',
            });
        });
    });
});

/**
 * A wrapper of the {@linkcode filter} function
 * that a consumer declares with the exported {@linkcode FilteredValue} type.
 */
function declaredFilter<T>(record: NonNullable<T>, condition: Predicate<FilteredValue<T>>): Partial<T> {
    return filter(record, condition);
}

describe('type FilteredValue', () => {
    it('is the type of the values that the condition of `filter()` gets', () => {
        const output: Partial<{ a: number; b: string; }> = declaredFilter(
            { a: 1, b: '' },
            (value: number | string) => value !== '',
        );

        expect(output).toStrictEqual({ a: 1 });
    });

    it('includes the value types of each union member', () => {
        const values: FilteredValue<{ a: number; } | { b: string; }>[] = [1, 'b'];

        expect(values).toStrictEqual([1, 'b']);
    });

    it('excludes the value types of symbol keys', () => {
        // @ts-expect-error -- TS2322: Type 'boolean' is not assignable to type 'number'.
        const value: FilteredValue<{ [Symbol.iterator]: boolean; a: number; }> = true;

        expect(value).toBe(true);
    });
});
