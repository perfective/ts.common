import { describe, expect, it } from '@jest/globals';

import { clone, copy, hasMethod, hasNoMethod } from './object';

describe(copy, () => {
    describe('copy(value)', () => {
        describe('when the value is an array', () => {
            it('creates a shallow copy', () => {
                interface Example {
                    real: string;
                    imaginary?: string;
                }

                const input: Example[] = [{
                    real: 'real',
                    imaginary: '-1',
                }];
                const output: Example[] = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output[0]).toBe(input[0]);

                delete output[0].imaginary;

                expect(output).toStrictEqual(input);
                expect(output[0]).toBe(input[0]);
            });
        });

        describe('when the value is a plain object', () => {
            it('creates a shallow copy', () => {
                interface Example {
                    array: string[];
                    name?: string;
                }

                const input: Example = {
                    array: ['a', 'b', 'c'],
                };
                const output: Example = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output.array).toBe(input.array);

                input.name = 'example';

                expect(output).not.toStrictEqual(input);

                input.array.pop();

                expect(output.array).toBe(input.array);
            });
        });

        describe('when the value is a plain object with an own `constructor` property', () => {
            it('creates a shallow copy', () => {
                const input: Record<string, unknown> = JSON.parse('{"constructor":"x"}') as Record<string, unknown>;
                const output: Record<string, unknown> = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
            });
        });

        describe('when the value is a string', () => {
            it('returns the original string', () => {
                let input: string = '3.14';
                const output: string = copy(input);

                expect(output).toBe(input);

                input += '15';

                expect(output).not.toStrictEqual(input);
                expect(output).not.toBe(input);
            });
        });

        describe('when the value is a Date', () => {
            it('returns a copy', () => {
                const input: Date = new Date('2020-01-01T00:00:00Z');
                const output: Date = copy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.setFullYear(2021);

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a Map', () => {
            it('returns a copy', () => {
                const input: Map<string, number> = new Map([['pi', Math.PI]]);
                const output: Map<string, number> = copy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.delete('pi');

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a Set', () => {
            it('returns a copy', () => {
                const input: Set<number> = new Set([0, 1, Math.PI]);
                const output: Set<number> = copy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.delete(0);

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is undefined', () => {
            it('returns undefined', () => {
            // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- testing undefined value
                expect(copy(undefined)).toBeUndefined();
            });
        });

        describe('when the value is null', () => {
            it('returns null', () => {
                expect(copy(null)).toBeNull();
            });
        });

        describe('when the value is boolean true', () => {
            it('returns true', () => {
                expect(copy(true)).toBe(true);
            });
        });

        describe('when the value is boolean false', () => {
            it('returns false', () => {
                expect(copy(false)).toBe(false);
            });
        });

        describe('when the value is a number', () => {
            it('returns the original number', () => {
                expect(copy(Math.PI)).toBe(Math.PI);
                expect(copy(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
                expect(copy(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
            });
        });

        describe('when the value is a NaN', () => {
            it('returns NaN', () => {
                expect(copy(Number.NaN)).toBe(Number.NaN);
            });
        });
    });
});

describe(clone, () => {
    it('creates a deep copy of an array', () => {
        interface Example {
            real: string;
            imaginary?: string;
        }

        const input: Example[] = [{
            real: 'real',
            imaginary: '-1',
        }];
        const output: Example[] = clone(input);

        expect(output).not.toBe(input);
        expect(output).toStrictEqual(input);
        expect(output[0]).not.toBe(input[0]);

        delete output[0].imaginary;

        expect(output).not.toStrictEqual(input);
    });

    it('creates a deep copy of a plain object', () => {
        interface Example {
            array: string[];
            name?: string;
        }

        const input: Example = {
            array: ['a', 'b', 'c'],
        };
        const output: Example = clone(input);

        expect(output).not.toBe(input);
        expect(output).toStrictEqual(input);
        expect(output.array).not.toBe(input.array);

        input.name = 'example';

        expect(output).not.toStrictEqual(input);

        input.array.pop();

        expect(output.array).not.toStrictEqual(input.array);
    });

    it('creates a deep copy of a plain object with an own `constructor` property', () => {
        const input: Record<string, unknown> = JSON.parse('{"constructor":{"name":"x"}}') as Record<string, unknown>;
        const output: Record<string, unknown> = clone(input);

        expect(output).not.toBe(input);
        expect(Object.keys(output)).toStrictEqual(['constructor']);
        expect(output.constructor).toStrictEqual({ name: 'x' });
        expect(output.constructor).not.toBe(input.constructor);
    });
});

describe(hasMethod, () => {
    describe('when a given `value` implements a given `method`', () => {
        it('returns true', () => {
            expect(hasMethod(true, 'toString')).toBe(true);
            expect(hasMethod(0, 'toPrecision')).toBe(true);
            expect(hasMethod(new Date(), 'toLocaleString')).toBe(true);
        });
    });

    describe('when a given `value` does not implement a given `method`', () => {
        it('returns false', () => {
            expect(hasMethod(undefined, 'toString')).toBe(false);
            expect(hasMethod(null, 'toString')).toBe(false);
            expect(hasMethod({}, 'toPrecision')).toBe(false);
        });
    });
});

describe(hasNoMethod, () => {
    describe('when a given `value` does not implement a given `method`', () => {
        it('returns true', () => {
            expect(hasNoMethod(undefined, 'toString')).toBe(true);
            expect(hasNoMethod(null, 'toString')).toBe(true);
            expect(hasNoMethod({}, 'toPrecision')).toBe(true);
        });
    });

    describe('when a given `value` implements a given `method`', () => {
        it('returns false', () => {
            expect(hasNoMethod(true, 'toString')).toBe(false);
            expect(hasNoMethod(0, 'toPrecision')).toBe(false);
            expect(hasNoMethod(new Date(), 'toLocaleString')).toBe(false);
        });
    });
});
