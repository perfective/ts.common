import { runInNewContext } from 'node:vm';

import { describe, expect, it } from '@jest/globals';

import { isEmpty, isEmptyArray, isEmptyRecord, isObject, isObjectPrototype, isRecord } from './predicate';

interface Titled {
    title: string;
}

/**
 * Compiles only if the type guard keeps the function in the false branch.
 */
function titleOf(value: Titled | (() => string)): string {
    return isObject(value) ? value.title : value();
}

describe(isObject, () => {
    describe('when the value is a plain object', () => {
        it('returns true', () => {
            expect(isObject({})).toBe(true);
        });
    });

    describe('when the value is an array', () => {
        it('returns true', () => {
            expect(isObject(['a', 'b', 'c'])).toBe(true);
            expect(isObject(Array.from({ length: 3 }))).toBe(true);
        });
    });

    describe('when the value is a Date', () => {
        it('returns true', () => {
            expect(isObject(new Date())).toBe(true);
        });
    });

    describe('when the value is a RegExp', () => {
        it('returns true', () => {
            expect(isObject(/^/u)).toBe(true);
        });
    });

    describe('when the value is undefined', () => {
        it('returns false', () => {
            expect(isObject(undefined)).toBe(false);
        });
    });

    describe('when the value is null', () => {
        it('returns false', () => {
            expect(isObject(null)).toBe(false);
        });
    });

    describe('when the value is boolean', () => {
        it('returns false', () => {
            expect(isObject(false)).toBe(false);
            expect(isObject(true)).toBe(false);
        });
    });

    describe('when the value is a string', () => {
        it('returns false', () => {
            expect(isObject('')).toBe(false);
        });
    });

    describe('when the value is a number', () => {
        it('returns false', () => {
            expect(isObject(0)).toBe(false);
            expect(isObject(Number.NaN)).toBe(false);
            expect(isObject(Number.POSITIVE_INFINITY)).toBe(false);
            expect(isObject(Number.NEGATIVE_INFINITY)).toBe(false);
        });
    });

    describe('when the value is a function', () => {
        it('returns false', () => {
            expect(isObject(() => null)).toBe(false);
            expect(isObject(Date)).toBe(false);
        });

        it('keeps the function type in the false branch', () => {
            expect(titleOf(() => 'function')).toBe('function');
            expect(titleOf({ title: 'object' })).toBe('object');
        });
    });
});

describe(isRecord, () => {
    describe('when the value is a plain object', () => {
        it('returns true', () => {
            expect(isRecord({})).toBe(true);
            expect(isRecord({
                pi: Math.PI,
                euler: 2.71,
            })).toBe(true);
            expect(isRecord(JSON.parse('{"name":"x"}'))).toBe(true);
        });
    });

    describe('when the value is a plain object with an own `constructor` property', () => {
        it('returns true', () => {
            expect(isRecord({ constructor: 42 })).toBe(true);
            expect(isRecord({ constructor: Date })).toBe(true);
            expect(isRecord(JSON.parse('{"constructor":"x"}'))).toBe(true);
        });
    });

    describe('when the value is a plain object from another realm', () => {
        it('returns true', () => {
            expect(isRecord(runInNewContext('({ pi: 3.14 })'))).toBe(true);
            expect(isRecord(runInNewContext('JSON.parse(\'{"constructor":"x"}\')'))).toBe(true);
        });
    });

    describe('when the value is an instance of a class', () => {
        it('returns false', () => {
            class Example {
                public readonly value: number = 0;
            }

            expect(isRecord(new Example())).toBe(false);
        });
    });

    describe('when the value is null', () => {
        it('returns false', () => {
            expect(isRecord(null)).toBe(false);
        });
    });

    describe('when the value is a null-prototype object', () => {
        it('returns false', () => {
            expect(isRecord(Object.create(null))).toBe(false);
        });
    });

    describe('when the value is not a plain object', () => {
        it('returns false', () => {
            expect(isRecord(new Date())).toBe(false);
            expect(isRecord(new RegExp('', 'u'))).toBe(false);
        });
    });

    describe('when the value is an array', () => {
        it('returns false', () => {
            expect(isRecord([])).toBe(false);
        });
    });

    describe('when the value is undefined', () => {
        it('returns false', () => {
            expect(isRecord(undefined)).toBe(false);
        });
    });

    describe('when the value is a string', () => {
        it('returns false', () => {
            expect(isRecord('')).toBe(false);
        });
    });

    describe('when the value is boolean', () => {
        it('returns false', () => {
            expect(isRecord(false)).toBe(false);
            expect(isRecord(true)).toBe(false);
        });
    });

    describe('when the value type is not object', () => {
        it('returns false', () => {
            expect(isRecord(0)).toBe(false);
        });
    });
});

describe(isEmpty, () => {
    describe('when the value is undefined', () => {
        it('returns true', () => {
            expect(isEmpty(undefined)).toBe(true);
        });
    });

    describe('when the value is null', () => {
        it('returns true', () => {
            expect(isEmpty(null)).toBe(true);
        });
    });

    describe('when the value is false', () => {
        it('returns true', () => {
            expect(isEmpty(false)).toBe(true);
        });
    });

    describe('when the value is an empty string', () => {
        it('returns true', () => {
            expect(isEmpty('')).toBe(true);
        });
    });

    describe('when the value is a zero', () => {
        it('returns true', () => {
            expect(isEmpty(0)).toBe(true);
            // eslint-disable-next-line unicorn/prefer-bigint-literals -- bigint literals require the ES2020 target
            expect(isEmpty(BigInt(0))).toBe(true);
        });
    });

    describe('when the value is a NaN', () => {
        it('returns true', () => {
            expect(isEmpty(Number.NaN)).toBe(true);
        });
    });

    describe('when the value is an empty array', () => {
        it('returns true', () => {
            expect(isEmpty([])).toBe(true);
            expect(isEmpty(Array.from({ length: 0 }))).toBe(true);
        });
    });

    describe('when the value is an empty object', () => {
        it('returns true', () => {
            expect(isEmpty({})).toBe(true);
        });
    });

    describe('when the value is an object with only symbol keys or non-enumerable keys', () => {
        it('returns true', () => {
            expect(isEmpty({ [Symbol('key')]: 1 })).toBe(true);
            expect(isEmpty(Object.defineProperty({}, 'a', { value: 1, enumerable: false }))).toBe(true);
        });
    });

    describe('when the value is true', () => {
        it('returns false', () => {
            expect(isEmpty(true)).toBe(false);
        });
    });

    describe('when the value is a non-empty array', () => {
        it('returns false', () => {
            expect(isEmpty([0])).toBe(false);
            expect(isEmpty(Array.from({ length: 1 }))).toBe(false);
        });
    });

    describe('when the value is a non-empty object', () => {
        it('returns false', () => {
            expect(isEmpty({ constructor: 42 })).toBe(false);
        });
    });

    describe('when the value is an object that is not a record or an array', () => {
        it('returns false', () => {
            expect(isEmpty(new Date())).toBe(false);
            expect(isEmpty(new RegExp('', 'u'))).toBe(false);
            expect(isEmpty(new Map())).toBe(false);
            expect(isEmpty(new Set())).toBe(false);
            expect(isEmpty(Object.create(null))).toBe(false);
        });
    });
});

describe(isEmptyArray, () => {
    describe('when the value is an empty array', () => {
        it('returns true', () => {
            expect(isEmptyArray([])).toBe(true);
        });
    });

    describe('when the value is a non-empty array', () => {
        it('returns false', () => {
            expect(isEmptyArray([undefined])).toBe(false);
        });
    });

    describe('when the value is not an array', () => {
        it('returns false', () => {
            expect(isEmptyArray('')).toBe(false);
            expect(isEmptyArray({ length: 0 })).toBe(false);
        });
    });
});

describe(isEmptyRecord, () => {
    describe('when the value is a record without properties', () => {
        it('returns true', () => {
            expect(isEmptyRecord({})).toBe(true);
        });
    });

    describe('when the value is a record with properties', () => {
        it('returns false', () => {
            expect(isEmptyRecord({ a: undefined })).toBe(false);
        });
    });

    describe('when the value is not a record', () => {
        it('returns false', () => {
            expect(isEmptyRecord(null)).toBe(false);
            expect(isEmptyRecord([])).toBe(false);
            expect(isEmptyRecord(new Date())).toBe(false);
        });
    });
});

describe(isObjectPrototype, () => {
    describe('when the prototype is `Object.prototype`', () => {
        it('returns true', () => {
            expect(isObjectPrototype(Object.prototype)).toBe(true);
            expect(isObjectPrototype(Object.getPrototypeOf({}))).toBe(true);
        });
    });

    describe('when the prototype is `Object.prototype` of another realm', () => {
        it('returns true', () => {
            expect(isObjectPrototype(runInNewContext('Object.prototype'))).toBe(true);
        });
    });

    describe('when the prototype is an object with a null prototype', () => {
        it('returns true', () => {
            expect(isObjectPrototype(Object.create(null))).toBe(true);
        });
    });

    describe('when the prototype is null', () => {
        it('returns false', () => {
            expect(isObjectPrototype(null)).toBe(false);
        });
    });

    describe('when the prototype is undefined', () => {
        it('returns false', () => {
            expect(isObjectPrototype(undefined)).toBe(false);
        });
    });

    describe('when the prototype is a primitive', () => {
        it('returns false', () => {
            expect(isObjectPrototype(0)).toBe(false);
            expect(isObjectPrototype('')).toBe(false);
            expect(isObjectPrototype(false)).toBe(false);
        });
    });

    describe('when the prototype has a prototype', () => {
        it('returns false', () => {
            expect(isObjectPrototype({})).toBe(false);
            expect(isObjectPrototype(Array.prototype)).toBe(false);
            expect(isObjectPrototype(Date.prototype)).toBe(false);
            expect(isObjectPrototype(Function.prototype)).toBe(false);
        });
    });
});
