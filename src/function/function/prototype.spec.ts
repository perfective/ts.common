import { describe, expect, it } from '@jest/globals';

import { hasPrototype, prototype } from './prototype';

class Base {
    public readonly value: number = 0;
}

describe(prototype, () => {
    describe('when given a class', () => {
        it('returns the prototype of the class instances', () => {
            const output: Base = prototype(Base);

            expect(output).toBe(Base.prototype);
            expect(output).toBe(Object.getPrototypeOf(new Base()));
        });
    });

    describe('when given a derived class', () => {
        it('returns the own prototype of the derived class', () => {
            expect(prototype(TypeError)).toBe(TypeError.prototype);
            expect(prototype(TypeError)).not.toBe(Error.prototype);
        });
    });

    describe('when given a built-in constructor', () => {
        it('returns the prototype of the built-in type', () => {
            expect(prototype(Date)).toBe(Date.prototype);
            expect(prototype(Array)).toBe(Array.prototype);
        });
    });

    describe('when given an arrow function', () => {
        it('returns undefined', () => {
            expect(prototype(() => null)).toBeUndefined();
        });
    });

    describe('when given an object with the `prototype` property', () => {
        it('returns the value of the property', () => {
            expect(prototype({ prototype: 'example' })).toBe('example');
        });
    });

    it('can be used as a callback', () => {
        const output = [Error, TypeError].map(prototype);

        expect(output).toHaveLength(2);
        expect(output[0]).toBe(Error.prototype);
        expect(output[1]).toBe(TypeError.prototype);
    });
});

describe(hasPrototype, () => {
    describe('hasPrototype(prototype)', () => {
        describe('when the input value has a given `prototype`', () => {
            it('returns true', () => {
                expect(hasPrototype(Base.prototype)(Base))
                    .toBe(true);
                expect(hasPrototype(Date.prototype)(Date))
                    .toBe(true);
            });
        });

        describe('when the input value does not have a given `prototype`', () => {
            it('returns false', () => {
                expect(hasPrototype(Date.prototype)(Base))
                    .toBe(false);
                expect(hasPrototype(Base.prototype)(() => null))
                    .toBe(false);
            });
        });

        describe('when a given `prototype` is only in the prototype chain of the input value', () => {
            it('returns false', () => {
                expect(hasPrototype(Error.prototype)(TypeError))
                    .toBe(false);
            });
        });
    });
});
