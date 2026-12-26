import { describe, expect, it } from '@jest/globals';

import { isTruthy } from '../../boolean/predicate/predicate';

import {
    assigned,
    filter,
    omit,
    pick,
    recordFiltered,
    recordFromArray,
    recordFromEntries,
    recordWithAssigned,
    recordWithOmitted,
    recordWithPicked,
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

        it('creates an own property for the `__proto__` value', () => {
            const output = recordFromArray(['__proto__', 'a']);

            expect(Object.keys(output))
                .toStrictEqual(['__proto__', 'a']);
            expect(Object.getPrototypeOf(output))
                .toBe(Object.prototype);
        });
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

describe(pick, () => {
    it('creates a copy of a record with the given properties', () => {
        const output: Pick<Example, 'a' | 'b'> = pick(input, 'a', 'b');

        expect(output).toStrictEqual({
            a: '',
            b: 0,
        });
    });

    it('picks number keys', () => {
        const output = pick<Record<number | 'b', unknown>, 1 | 'b'>({ 1: 'a', 2: 'c', b: 2 }, 1, 'b');

        expect(output).toStrictEqual({ 1: 'a', b: 2 });
    });

    it('picks symbol keys', () => {
        const key = Symbol('key');
        const output = pick({ [key]: 1, a: 2 }, key);

        expect(output).toStrictEqual({ [key]: 1 });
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
    it('creates a copy of a record without the given properties', () => {
        const output: Omit<Example, 'a' | 'b'> = omit(input, 'a', 'b');

        expect(output).toStrictEqual({
            c: false,
            d: [],
        });
    });

    it('omits number keys', () => {
        const output = omit<Record<number | 'b', unknown>, 1>({ 1: 'a', b: 2 }, 1);

        expect(output).toStrictEqual({ b: 2 });
    });

    it('omits symbol keys', () => {
        const key = Symbol('key');
        const output = omit({ [key]: 1, a: 2 }, key);

        expect(output).toStrictEqual({ a: 2 });
    });

    it('keeps enumerable symbol keys and skips non-enumerable keys', () => {
        const key = Symbol('key');
        const hidden = Symbol('hidden');
        const record: Record<string | symbol, number> = { [key]: 1, a: 2 };
        Object.defineProperty(record, hidden, { value: 3, enumerable: false });

        expect(omit(record, 'a')).toStrictEqual({ [key]: 1 });
    });

    it('keeps the indexes of a string', () => {
        expect(omit('ab')).toStrictEqual({ 0: 'a', 1: 'b' });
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

describe(filter, () => {
    it('keeps only values that pass the filter', () => {
        const output: Partial<Example> = filter(input, isTruthy);

        expect(output)
            .toStrictEqual({
                d: [],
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
    });
});

describe(assigned, () => {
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
