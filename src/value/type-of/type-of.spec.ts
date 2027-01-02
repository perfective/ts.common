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

    describe('when given a value that is not an `EcmaType`', () => {
        it('does not compile and throws a runtime error', () => {
            // @ts-expect-error -- TS2345:
            //  Argument of type '"null"' is not assignable to parameter of type 'EcmaType'.
            expect(() => ecmaType('null')).toThrow(new TypeError('Input "null" is not an EcmaType'));

            // @ts-expect-error -- TS2345:
            //  Argument of type 'undefined' is not assignable to parameter of type 'EcmaType'.
            expect(() => ecmaType(undefined)).toThrow(new TypeError('Input "undefined" is not an EcmaType'));
        });
    });
});

describe(isEcmaType, () => {
    describe('when the given input is an EcmaType', () => {
        it('returns true', () => {
            expect(ecmaTypes.filter(type => isEcmaType(type))).toStrictEqual(ecmaTypes);
        });
    });

    describe('when the given input is not an EcmaType', () => {
        it('returns false', () => {
            expect(isEcmaType('UNDEFINED')).toBe(false);
            expect(isEcmaType('null')).toBe(false);
            expect(isEcmaType('array')).toBe(false);
            expect(isEcmaType('unknown')).toBe(false);
        });
    });
});

describe(tsType, () => {
    it('returns the given TsType value', () => {
        expect(tsTypes.map(type => tsType(type))).toStrictEqual(tsTypes);
    });

    describe('when given a value that is not a `TsType`', () => {
        it('does not compile and throws a runtime error', () => {
            // @ts-expect-error -- TS2345: Argument of type '"any"' is not assignable to parameter of type 'TsType'.
            expect(() => tsType('any')).toThrow(new TypeError('Input "any" is not a TsType'));

            // @ts-expect-error -- TS2345: Argument of type 'undefined' is not assignable to parameter of type 'TsType'.
            expect(() => tsType(undefined)).toThrow(new TypeError('Input "undefined" is not a TsType'));
        });
    });
});

describe(isTsType, () => {
    describe('when the given input is a TsType', () => {
        it('returns true', () => {
            expect(tsTypes.filter(type => isTsType(type))).toStrictEqual(tsTypes);
        });
    });

    describe('when the given input is not a TsType', () => {
        it('returns false', () => {
            expect(isTsType('any')).toBe(false);
            expect(isTsType('never')).toBe(false);
        });
    });
});

// NOTE: Explicitly defining each constant with a type to verify correct TypeOf<T> type
describe(typeOf, () => {
    describe('typeOf<T>(value)', () => {
        describe('when the type argument is `any`', () => {
            it('is of type TsType', () => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any -- testing types
                const output: TsType = typeOf<any>({});

                expect(output).toBe('object');
            });
        });

        describe('when the type argument is `unknown`', () => {
            it('is of type TsType without "unknown"', () => {
                const output: Exclude<TsType, 'unknown'> = typeOf<unknown>(null);

                expect(output).toBe('null');
            });

            it('cannot be assigned to a single type name', () => {
                const value: unknown = 42;
                // @ts-expect-error -- TS2322: Type 'Exclude<TsType, "unknown">' is not assignable to type '"unknown"'.
                const output: 'unknown' = typeOf(value);

                expect(output).toBe('number');
            });
        });

        describe('when the type is `object`', () => {
            it('is a union of "array", "function", and "object"', () => {
                // eslint-disable-next-line @typescript-eslint/no-restricted-types -- testing types
                const value: object = [];
                const output: 'array' | 'function' | 'object' = typeOf(value);
                // @ts-expect-error -- TS2322: The result can also be "function" or "array".
                const objectOnly: 'object' = typeOf(value);

                expect(output).toBe('array');
                expect(objectOnly).toBe('array');
            });
        });

        describe('when a string is assignable to the type', () => {
            it('is a union of the present types', () => {
                const value = 'abc' as { length: number; };
                const output: Exclude<TsType, 'undefined' | 'null' | 'unknown'> = typeOf(value);
                // @ts-expect-error -- TS2322: The union type is not assignable to type '"object"'.
                const objectOnly: 'object' = typeOf(value);

                expect(output).toBe('string');
                expect(objectOnly).toBe('string');
            });
        });

        describe('when the object type declares properties', () => {
            it('is "object"', () => {
                const required: 'object' = typeOf<{ a: number; }>({ a: 1 });
                const optional: 'object' = typeOf<{ a?: number; }>({});

                expect(required).toBe('object');
                expect(optional).toBe('object');
            });
        });

        describe('when the type is a union', () => {
            it('returns a union type', () => {
                const output: 'undefined' | 'null' = typeOf<undefined | null>(undefined);

                expect(output).toBe('undefined');
            });

            it('keeps null and undefined of the inferred type', () => {
                const value = null as string | null | undefined;
                const output: 'string' | 'null' | 'undefined' = typeOf(value);
                // @ts-expect-error -- TS2322: The result can also be "null" or "undefined".
                const nonNullable: 'string' = typeOf(value);

                expect(output).toBe('null');
                expect(nonNullable).toBe('null');
            });
        });

        describe('when the type argument excludes the null input', () => {
            it('rejects the call', () => {
                // @ts-expect-error -- TS2345: Argument of type 'null' is not assignable to parameter of type 'string'.
                const output: 'string' = typeOf<string>(null);

                expect(output).toBe('null');
            });
        });

        describe('when the input is undefined', () => {
            it('cannot be assigned to a different type', () => {
                // @ts-expect-error -- TS2322: Type '"undefined"' is not assignable to type '"null"'.
                const output: 'null' = typeOf(undefined);

                expect(output).toBe('undefined');
            });
        });
    });

    describe('typeOf(undefined)', () => {
        describe('when the value is undefined', () => {
            it('returns "undefined"', () => {
                const output: 'undefined' = typeOf(undefined);

                expect(output).toBe('undefined');
            });
        });

        describe('when the value is void', () => {
            it('returns "undefined"', () => {
                // eslint-disable-next-line no-void -- testing undefined value
                const output: 'undefined' = typeOf(void 0);

                expect(output).toBe('undefined');
            });
        });
    });

    describe('typeOf(null)', () => {
        describe('when the value is null', () => {
            it('returns "null"', () => {
                const output: 'null' = typeOf(null);

                expect(output).toBe('null');
            });
        });
    });

    describe('typeOf(boolean)', () => {
        describe('when the value is false', () => {
            it('returns "boolean"', () => {
                const output: 'boolean' = typeOf(false);

                expect(output).toBe('boolean');
            });
        });

        describe('when the value is true', () => {
            it('returns "boolean"', () => {
                const output: 'boolean' = typeOf(true);

                expect(output).toBe('boolean');
            });
        });
    });

    describe('typeOf(number)', () => {
        describe('when the value is NaN', () => {
            it('returns "number"', () => {
                const output: 'number' = typeOf(Number.NaN);

                expect(output).toBe('number');
            });
        });

        describe('when the value is a number', () => {
            it('returns "number"', () => {
                const output: 'number' = typeOf(0);

                expect(output).toBe('number');
            });
        });

        describe('when the value is +Infinity', () => {
            it('returns "number"', () => {
                const output: 'number' = typeOf(Number.POSITIVE_INFINITY);

                expect(output).toBe('number');
            });
        });

        describe('when the value is -Infinity', () => {
            it('returns "number"', () => {
                expect(typeOf(Number.NEGATIVE_INFINITY)).toBe('number');
            });
        });

        describe('when the value is MIN_SAFE_INTEGER', () => {
            it('returns "number"', () => {
                expect(typeOf(Number.MIN_SAFE_INTEGER)).toBe('number');
            });
        });

        describe('when the value is MAX_SAFE_INTEGER', () => {
            it('returns "number"', () => {
                expect(typeOf(Number.MAX_SAFE_INTEGER)).toBe('number');
            });
        });

        describe('when the value is MIN_VALUE', () => {
            it('returns "number"', () => {
                expect(typeOf(Number.MIN_VALUE)).toBe('number');
            });
        });

        describe('when the value is MAX_VALUE', () => {
            it('returns "number"', () => {
                expect(typeOf(Number.MAX_VALUE)).toBe('number');
            });
        });

        describe('when the value is EPSILON', () => {
            it('returns "number"', () => {
                expect(typeOf(Number.EPSILON)).toBe('number');
            });
        });
    });

    describe('typeOf(bigint)', () => {
        describe('when the value is a BigInt', () => {
            it('returns "bigint"', () => {
                // eslint-disable-next-line unicorn/prefer-bigint-literals -- bigint literals require the ES2020 target
                const output: 'bigint' = typeOf(BigInt(0));

                expect(output).toBe('bigint');
            });
        });
    });

    describe('typeOf(string)', () => {
        describe('when the value is a string', () => {
            it('returns "string"', () => {
                const output: 'string' = typeOf('');

                expect(output).toBe('string');
            });
        });
    });

    describe('typeOf(symbol)', () => {
        describe('when the value is a symbol', () => {
            it('returns "symbol"', () => {
                const output: 'symbol' = typeOf(Symbol('TypeOf'));

                expect(output).toBe('symbol');
            });
        });
    });

    describe('typeOf(function)', () => {
        describe('when the value is a function', () => {
            it('returns "function"', () => {
                const output: 'function' = typeOf(typeOf);

                expect(output).toBe('function');
            });
        });
    });

    describe('typeOf(array)', () => {
        describe('when the value is an array', () => {
            it('returns "array"', () => {
                const output: 'array' = typeOf([]);

                expect(output).toBe('array');
            });
        });

        describe('when the value is a readonly array', () => {
            it('returns "array"', () => {
                const value: readonly number[] = [1, 2];
                const output: 'array' = typeOf(value);

                expect(output).toBe('array');
            });
        });

        describe('when the value is a readonly tuple', () => {
            it('returns "array"', () => {
                const output: 'array' = typeOf([1, 2] as const);

                expect(output).toBe('array');
            });
        });
    });

    describe('typeOf(object)', () => {
        describe('when the value is not an array', () => {
            it('returns "object"', () => {
                const output: 'object' = typeOf(new Date());

                expect(output).toBe('object');
            });
        });

        describe('when the value is a null object', () => {
            it('returns TsType', () => {
                const output: TsType = typeOf(Object.create(null));

                expect(output).toBe('object');
            });
        });
    });
});

describe(isTypeOf, () => {
    describe('isTypeOf(type)', () => {
        describe('when the type of the given value matches the given type', () => {
            it('returns true', async () => {
                const isNull: boolean = await Promise.resolve(null).then(isTypeOf('null'));

                expect(isNull).toBe(true);

                const isArray: boolean = await Promise.resolve(Array.from({ length: 1 })).then(isTypeOf('array'));

                expect(isArray).toBe(true);

                const isObject: boolean = await Promise.resolve(new Date()).then(isTypeOf('object'));

                expect(isObject).toBe(true);
            });
        });

        describe('when the type of the given value does not match the given type', () => {
            it('returns false', async () => {
                const isUndefined: boolean = await Promise.resolve(null).then(isTypeOf('undefined'));

                expect(isUndefined).toBe(false);

                const isString: boolean = await Promise.resolve(0).then(isTypeOf('string'));

                expect(isString).toBe(false);
            });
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

describe(isNotTypeOf, () => {
    describe('isNotTypeOf(type)', () => {
        describe('when the type of the given value matches the given type', () => {
            it('returns false', async () => {
                const isNull: boolean = await Promise.resolve(null).then(isNotTypeOf('null'));

                expect(isNull).toBe(false);

                const isArray: boolean = await Promise.resolve(Array.from({ length: 1 })).then(isNotTypeOf('array'));

                expect(isArray).toBe(false);

                const isObject: boolean = await Promise.resolve(new Date()).then(isNotTypeOf('object'));

                expect(isObject).toBe(false);
            });
        });

        describe('when the type of the given value does not match the given type', () => {
            it('returns true', async () => {
                const isUndefined: boolean = await Promise.resolve(null).then(isNotTypeOf('undefined'));

                expect(isUndefined).toBe(true);

                const isString: boolean = await Promise.resolve(0).then(isNotTypeOf('string'));

                expect(isString).toBe(true);
            });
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
