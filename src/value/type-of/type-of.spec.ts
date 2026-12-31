import { describe, expect, it } from '@jest/globals';

import { EcmaType, ecmaType, isEcmaType, isNotTypeOf, isTsType, isTypeOf, TsType, tsType, typeOf } from './type-of';

const ecmaTypes: EcmaType[] = [
    'undefined',
    'boolean',
    'number',
    'bigint',
    'string',
    'symbol',
    'function',
    'object',
];
const tsTypes: TsType[] = [...ecmaTypes, 'null', 'array', 'unknown'];

describe(ecmaType, () => {
    it('returns the given EcmaType value', () => {
        expect(ecmaTypes.map(type => ecmaType(type))).toStrictEqual(ecmaTypes);
    });

    it('does not compile and throws a runtime error with a non-EcmaType value', () => {
        // @ts-expect-error --TS2345: Argument of type '"null"' is not assignable to parameter of type 'EcmaType'.
        expect(() => ecmaType('null')).toThrow(new TypeError('Input "null" is not an EcmaType'));

        // @ts-expect-error -- TS2345: Argument of type 'undefined' is not assignable to parameter of type 'EcmaType'.
        expect(() => ecmaType(undefined)).toThrow(new TypeError('Input "undefined" is not an EcmaType'));
    });
});

describe(isEcmaType, () => {
    it('returns true if the given input is an EcmaType', () => {
        expect(ecmaTypes.filter(type => isEcmaType(type))).toStrictEqual(ecmaTypes);
    });

    it('returns false if the given input is not an EcmaType', () => {
        expect(isEcmaType('UNDEFINED')).toBe(false);
        expect(isEcmaType('null')).toBe(false);
        expect(isEcmaType('array')).toBe(false);
        expect(isEcmaType('unknown')).toBe(false);
    });
});

describe(tsType, () => {
    it('returns the given TsType value', () => {
        expect(tsTypes.map(type => tsType(type))).toStrictEqual(tsTypes);
    });

    it('does not compile and throws a runtime error with a non-TsType value', () => {
        // @ts-expect-error -- TS2345: Argument of type '"any"' is not assignable to parameter of type 'TsType'.
        expect(() => tsType('any')).toThrow(new TypeError('Input "any" is not a TsType'));

        // @ts-expect-error -- TS2345: Argument of type 'undefined' is not assignable to parameter of type 'TsType'.
        expect(() => tsType(undefined)).toThrow(new TypeError('Input "undefined" is not a TsType'));
    });
});

describe(isTsType, () => {
    it('returns true if the given input is a TsType', () => {
        expect(tsTypes.filter(type => isTsType(type))).toStrictEqual(tsTypes);
    });

    it('returns false if the given input is not a TsType', () => {
        expect(isTsType('any')).toBe(false);
        expect(isTsType('never')).toBe(false);
    });
});

// NOTE: Explicitly defining each constant with a type to verify correct TypeOf<T> type
describe(typeOf, () => {
    describe('typeOf<T>', () => {
        it('is of type TsType for the "any" type', () => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any -- testing types
            const output: TsType = typeOf<any>({});

            expect(output).toBe('object');
        });

        it('is of type TsType without "unknown" for the "unknown" type', () => {
            const output: Exclude<TsType, 'unknown'> = typeOf<unknown>(null);

            expect(output).toBe('null');
        });

        it('cannot be assigned to a single type name for the "unknown" type', () => {
            const value: unknown = 42;
            // @ts-expect-error -- TS2322: Type 'Exclude<TsType, "unknown">' is not assignable to type '"unknown"'.
            const output: 'unknown' = typeOf(value);

            expect(output).toBe('number');
        });

        it('is a union of "array", "function", and "object" for the "object" type', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- testing types
            const value: object = [];
            const output: 'array' | 'function' | 'object' = typeOf(value);
            // @ts-expect-error -- TS2322: Type '"object" | "function" | "array"' is not assignable to type '"object"'.
            const objectOnly: 'object' = typeOf(value);

            expect(output).toBe('array');
            expect(objectOnly).toBe('array');
        });

        it('is a union of the present types for a type that a string is assignable to', () => {
            const value = 'abc' as { length: number; };
            const output: Exclude<TsType, 'undefined' | 'null' | 'unknown'> = typeOf(value);
            // @ts-expect-error -- TS2322: The union type is not assignable to type '"object"'.
            const objectOnly: 'object' = typeOf(value);

            expect(output).toBe('string');
            expect(objectOnly).toBe('string');
        });

        it('is "object" for an object type with properties', () => {
            const required: 'object' = typeOf<{ a: number; }>({ a: 1 });
            const optional: 'object' = typeOf<{ a?: number; }>({});

            expect(required).toBe('object');
            expect(optional).toBe('object');
        });

        it('returns a union type for a union type', () => {
            const output: 'undefined' | 'null' = typeOf<undefined | null>(undefined);

            expect(output).toBe('undefined');
        });

        it('keeps null and undefined of the inferred type', () => {
            const value = null as string | null | undefined;
            const output: 'string' | 'null' | 'undefined' = typeOf(value);
            // @ts-expect-error -- TS2322: Type '"string" | "null" | "undefined"' is not assignable to type '"string"'.
            const nonNullable: 'string' = typeOf(value);

            expect(output).toBe('null');
            expect(nonNullable).toBe('null');
        });

        it('does not compile with null for a non-nullable type argument', () => {
            // @ts-expect-error -- TS2345: Argument of type 'null' is not assignable to parameter of type 'string'.
            const output: 'string' = typeOf<string>(null);

            expect(output).toBe('null');
        });

        it('cannot be assigned to a different Type', () => {
            // @ts-expect-error -- TS2322: Type '"undefined"' is not assignable to type '"null"'.
            const output: 'null' = typeOf(undefined);

            expect(output).toBe('undefined');
        });
    });

    describe('typeOf(undefined)', () => {
        it('returns "undefined" when value is undefined', () => {
            const output: 'undefined' = typeOf(undefined);

            expect(output).toBe('undefined');
        });

        it('returns "undefined" when value is void', () => {
            // eslint-disable-next-line no-void -- testing undefined value
            const output: 'undefined' = typeOf(void 0);

            expect(output).toBe('undefined');
        });
    });

    describe('typeOf(null)', () => {
        it('returns "null" when value is null', () => {
            const output: 'null' = typeOf(null);

            expect(output).toBe('null');
        });
    });

    describe('typeOf(boolean)', () => {
        it('returns "boolean" when value is false', () => {
            const output: 'boolean' = typeOf(false);

            expect(output).toBe('boolean');
        });

        it('returns "boolean" when value is true', () => {
            const output: 'boolean' = typeOf(true);

            expect(output).toBe('boolean');
        });
    });

    describe('typeOf(number)', () => {
        it('returns "number" when value is NaN', () => {
            const output: 'number' = typeOf(Number.NaN);

            expect(output).toBe('number');
        });

        it('returns "number" when value is a number', () => {
            const output: 'number' = typeOf(0);

            expect(output).toBe('number');
        });

        it('returns "number" when value is +Infinity', () => {
            const output: 'number' = typeOf(Number.POSITIVE_INFINITY);

            expect(output).toBe('number');
        });

        it('returns "number" when value is -Infinity', () => {
            expect(typeOf(Number.NEGATIVE_INFINITY)).toBe('number');
        });

        it('returns "number" when value is MIN_SAFE_INTEGER', () => {
            expect(typeOf(Number.MIN_SAFE_INTEGER)).toBe('number');
        });

        it('returns "number" when value is MAX_SAFE_INTEGER', () => {
            expect(typeOf(Number.MAX_SAFE_INTEGER)).toBe('number');
        });

        it('returns "number" when value is MIN_VALUE', () => {
            expect(typeOf(Number.MIN_VALUE)).toBe('number');
        });

        it('returns "number" when value is MAX_VALUE', () => {
            expect(typeOf(Number.MAX_VALUE)).toBe('number');
        });

        it('returns "number" when value is EPSILON', () => {
            expect(typeOf(Number.EPSILON)).toBe('number');
        });
    });

    describe('typeOf(bigint)', () => {
        it('returns "bigint" when value is a BigInt', () => {
            // eslint-disable-next-line unicorn/prefer-bigint-literals -- bigint literals require the ES2020 target
            const output: 'bigint' = typeOf(BigInt(0));

            expect(output).toBe('bigint');
        });
    });

    describe('typeOf(string)', () => {
        it('returns "string" when value is a string', () => {
            const output: 'string' = typeOf('');

            expect(output).toBe('string');
        });
    });

    describe('typeOf(symbol)', () => {
        it('returns "symbol" when value is a symbol', () => {
            const output: 'symbol' = typeOf(Symbol('TypeOf'));

            expect(output).toBe('symbol');
        });
    });

    describe('typeOf(function)', () => {
        it('returns "function" when value is a function', () => {
            const output: 'function' = typeOf(typeOf);

            expect(output).toBe('function');
        });
    });

    describe('typeOf(array)', () => {
        it('returns "array" when value is an array', () => {
            const output: 'array' = typeOf([]);

            expect(output).toBe('array');
        });

        it('returns "array" when value is a readonly array', () => {
            const value: readonly number[] = [1, 2];
            const output: 'array' = typeOf(value);

            expect(output).toBe('array');
        });

        it('returns "array" when value is a readonly tuple', () => {
            const output: 'array' = typeOf([1, 2] as const);

            expect(output).toBe('array');
        });
    });

    describe('typeOf(object)', () => {
        it('returns "object" when value is not an array', () => {
            const output: 'object' = typeOf(new Date());

            expect(output).toBe('object');
        });

        it('returns TsType when value is a null object', () => {
            const output: TsType = typeOf(Object.create(null));

            expect(output).toBe('object');
        });
    });
});

describe('isTypeOf', () => {
    describe('isTypeOf(type)', () => {
        it('returns true when the type of the given value matches the given type', async () => {
            const isNull: boolean = await Promise.resolve(null).then(isTypeOf('null'));

            expect(isNull).toBe(true);

            const isArray: boolean = await Promise.resolve(Array.from({ length: 1 })).then(isTypeOf('array'));

            expect(isArray).toBe(true);

            const isObject: boolean = await Promise.resolve(new Date()).then(isTypeOf('object'));

            expect(isObject).toBe(true);
        });

        it('returns false when the type of the given value does not match the given type', async () => {
            const isUndefined: boolean = await Promise.resolve(null).then(isTypeOf('undefined'));

            expect(isUndefined).toBe(false);

            const isString: boolean = await Promise.resolve(0).then(isTypeOf('string'));

            expect(isString).toBe(false);
        });

        describe('when the given type is "unknown"', () => {
            it('returns false for each value', () => {
                expect(isTypeOf('unknown')(undefined)).toBe(false);
                expect(isTypeOf('unknown')('unknown')).toBe(false);
                expect(isTypeOf('unknown')({})).toBe(false);
            });
        });
    });
});

describe('isNotTypeOf', () => {
    describe('isNotTypeOf(type)', () => {
        it('returns false when the type of the given value matches the given type', async () => {
            const isNull: boolean = await Promise.resolve(null).then(isNotTypeOf('null'));

            expect(isNull).toBe(false);

            const isArray: boolean = await Promise.resolve(Array.from({ length: 1 })).then(isNotTypeOf('array'));

            expect(isArray).toBe(false);

            const isObject: boolean = await Promise.resolve(new Date()).then(isNotTypeOf('object'));

            expect(isObject).toBe(false);
        });

        it('returns true when the type of the given value does not match the given type', async () => {
            const isUndefined: boolean = await Promise.resolve(null).then(isNotTypeOf('undefined'));

            expect(isUndefined).toBe(true);

            const isString: boolean = await Promise.resolve(0).then(isNotTypeOf('string'));

            expect(isString).toBe(true);
        });

        describe('when the given type is "unknown"', () => {
            it('returns true for each value', () => {
                expect(isNotTypeOf('unknown')(undefined)).toBe(true);
                expect(isNotTypeOf('unknown')('unknown')).toBe(true);
                expect(isNotTypeOf('unknown')({})).toBe(true);
            });
        });
    });
});
