import { describe, expect, it } from '@jest/globals';

import { isFunction } from './function';
import { hasName, name } from './name';

class Example {
    public readonly value: number = 0;
}

describe(name, () => {
    describe('when given a function', () => {
        it('returns the name of the function', () => {
            expect(name(isFunction)).toBe('isFunction');
        });
    });

    describe('when given an arrow function assigned to a property', () => {
        it('returns the name of the property', () => {
            const math = { increment: (value: number): number => value + 1 };

            expect(name(math.increment)).toBe('increment');
        });
    });

    describe('when given an anonymous function', () => {
        it('returns an empty string', () => {
            expect(name((value: number): number => value)).toBe('');
        });
    });

    describe('when given a bound function', () => {
        it('returns the function name with the "bound" prefix', () => {
            expect(name(isFunction.bind(null))).toBe('bound isFunction');
        });
    });

    describe('when given a class', () => {
        it('returns the name of the class', () => {
            expect(name(Example)).toBe('Example');
        });
    });

    describe('when given an object with the `name` property', () => {
        it('returns the value of the property', () => {
            expect(name(new TypeError('Failure'))).toBe('TypeError');
            expect(name({ name: 'example' })).toBe('example');
        });
    });

    it('can be used as a callback', () => {
        expect([isFunction, Example].map(name))
            .toStrictEqual(['isFunction', 'Example']);
    });
});

describe(hasName, () => {
    describe('hasName(name)', () => {
        describe('when the input value has a given `name`', () => {
            it('returns true', () => {
                expect(hasName('isFunction')(isFunction))
                    .toBe(true);
                expect(hasName('Example')(Example))
                    .toBe(true);
                expect(hasName('')(() => null))
                    .toBe(true);
            });
        });

        describe('when the input value does not have a given `name`', () => {
            it('returns false', () => {
                expect(hasName('Example')(isFunction))
                    .toBe(false);
                expect(hasName('isfunction')(isFunction))
                    .toBe(false);
                expect(hasName('')(isFunction))
                    .toBe(false);
            });
        });
    });
});
