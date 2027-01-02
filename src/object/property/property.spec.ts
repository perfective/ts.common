import { describe, expect, it } from '@jest/globals';

import { Predicate } from '../../boolean/predicate/predicate';
import { Unary } from '../../function/function/unary';
import { ascending } from '../../number/number/order';
import { isPresent } from '../../value/value';

import {
    by,
    hasAbsentProperty,
    hasDefinedProperty,
    hasNotNullProperty,
    hasNullProperty,
    hasPresentProperty,
    hasPropertiesThat,
    hasUndefinedProperty,
    property,
} from './property';

interface Pair {
    first: number | null | undefined;
    second?: string | null;
}

interface Options {
    a?: string;
    b?: string;
}

/**
 * Returns a key with a union type, as a function parameter has.
 */
function key(): 'a' | 'b' {
    return 'a';
}

/**
 * Reads the `b` property after a union key guard (the example of the issue #142).
 */
function upperB(value: Options): string | undefined {
    if (hasPresentProperty<Options, ['a' | 'b']>(key())(value)) {
        // @ts-expect-error -- TS18048: 'value.b' is possibly 'undefined'.
        return value.b.toUpperCase();
    }
    return undefined;
}

describe(property, () => {
    describe('property(property)', () => {
        const output: Unary<Pair, number | null | undefined> = property<Pair, 'first'>('first');

        it('returns a value of a given property from a object', () => {
            expect(output({
                first: 0,
            })).toBe(0);
        });
    });

    describe('property(property, condition)', () => {
        const output: Predicate<Pair> = property<Pair, 'first'>('first', isPresent);

        describe('when the `property` of a given argument satisfies the `condition`', () => {
            it('returns true', () => {
                expect(output({
                    first: 0,
                })).toBe(true);
            });
        });

        describe('when the `property` of a given argument fails the `condition`', () => {
            it('returns false', () => {
                expect(output({
                    first: null,
                })).toBe(false);
            });
        });
    });
});

describe(by, () => {
    describe('by(property, order)', () => {
        const comparator = by<{ first: number; }, 'first'>('first', ascending);

        it('sorts given values with the given `order` callback applied to the given `property`', () => {
            expect([{ first: 1 }, { first: 0 }, { first: -1 }].sort(comparator))
                .toStrictEqual([{ first: -1 }, { first: 0 }, { first: 1 }]);
        });
    });
});

describe(hasDefinedProperty, () => {
    describe('hasDefinedProperty(property)', () => {
        const typeGuard = hasDefinedProperty<Pair, ['first']>('first');

        describe('when a given argument has defined `property`', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(true);
            });
        });

        describe('when a given argument has undefined `property`', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: undefined,
                })).toBe(false);
            });
        });
    });

    describe('hasDefinedProperty(property, ...properties)', () => {
        const typeGuard = hasDefinedProperty<Pair, ['first', 'second']>('first', 'second');

        describe('when a given argument has all given `properties` defined', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: null,
                    second: null,
                })).toBe(true);
            });
        });

        describe('when a given argument has at least one of the `properties` undefined', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(false);
            });
        });
    });
});

describe(hasUndefinedProperty, () => {
    describe('hasUndefinedProperty(property)', () => {
        const typeGuard = hasUndefinedProperty<Pair, ['first']>('first');

        describe('when a given argument has undefined `property`', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: undefined,
                })).toBe(true);
            });
        });

        describe('when a given argument has defined `property`', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(false);
            });
        });
    });

    describe('hasUndefinedProperty(property, ...properties)', () => {
        const typeGuard = hasUndefinedProperty<Pair, ['first', 'second']>('first', 'second');

        describe('when a given argument has all `properties` undefined', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: undefined,
                })).toBe(true);
            });
        });

        describe('when a given argument has at least one of the `properties` defined', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(false);
            });
        });
    });
});

describe(hasNotNullProperty, () => {
    describe('hasNotNullProperty(property)', () => {
        const typeGuard = hasNotNullProperty<Pair, ['first']>('first');

        describe('when a given argument has the `property` not null', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: undefined,
                })).toBe(true);
            });
        });

        describe('when a given argument has the `property` equal null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(false);
            });
        });
    });

    describe('hasNotNullProperty(property, ...properties)', () => {
        const typeGuard = hasNotNullProperty<Pair, ['first', 'second']>('first', 'second');

        describe('when a given argument has all `properties` not null', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: undefined,
                    second: '',
                })).toBe(true);
            });
        });

        describe('when a given argument has at least one of the `properties` equal null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: 0,
                    second: null,
                })).toBe(false);
            });
        });
    });
});

describe(hasNullProperty, () => {
    describe('hasNullProperty(property)', () => {
        const typeGuard = hasNullProperty<Pair, ['first']>('first');

        describe('when a given argument has the `property` equal null', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(true);
            });
        });

        describe('when a given argument has the `property` not null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: 0,
                })).toBe(false);
            });
        });
    });

    describe('hasNullProperty(property, ...properties)', () => {
        const typeGuard = hasNullProperty<Pair, ['first', 'second']>('first', 'second');

        describe('when a given argument has all `properties` equal null', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: null,
                    second: null,
                })).toBe(true);
            });
        });

        describe('when a given argument has at least one of the `properties` not null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(false);
            });
        });
    });
});

describe(hasPresentProperty, () => {
    describe('hasPresentProperty(property)', () => {
        const typeGuard = hasPresentProperty<Pair, ['first']>('first');

        describe('when a given argument has the `property` defined', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: 0,
                })).toBe(true);
            });
        });

        describe('when a given argument has the `property` undefined', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: undefined,
                })).toBe(false);
            });
        });

        describe('when a given argument has the `property` equal null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(false);
            });
        });
    });

    describe('hasPresentProperty(property, ...properties)', () => {
        const typeGuard = hasPresentProperty<Pair, ['first', 'second']>('first', 'second');

        describe('when a given argument has all `properties` defined', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: 0,
                    second: '',
                })).toBe(true);
            });
        });

        describe('when a given argument has one of the `properties` undefined', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: undefined,
                    second: '',
                })).toBe(false);
            });
        });

        describe('when a given argument has one of the `properties` equal null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: null,
                    second: '',
                })).toBe(false);
            });
        });
    });

    describe('hasPresentProperty(property) with a union `property` type', () => {
        const values: readonly Options[] = [{ a: 'a' }, { b: 'b' }, {}];

        it('narrows only one of the keys of the union', () => {
            const output: (Options & ({ a: string; } | { b: string; }))[] = values.filter(hasPresentProperty(key()));

            expect(output).toStrictEqual([{ a: 'a' }]);
        });

        it('does not narrow all the keys of the union', () => {
            // @ts-expect-error -- TS2322: Type '...' is not assignable to type '{ a: string; b: string; }[]'.
            const output: { a: string; b: string; }[] = values.filter(hasPresentProperty(key()));

            expect(output).toStrictEqual([{ a: 'a' }]);
        });

        it('does not narrow a key of the union that the guard did not check', () => {
            expect(hasPresentProperty<Options, ['a' | 'b']>(key())({ a: 'a' })).toBe(true);
            expect(() => upperB({ a: 'a' })).toThrow(TypeError);
            expect(upperB({})).toBeUndefined();
        });
    });

    describe('hasPresentProperty(property, ...properties) with literal `properties`', () => {
        const values: readonly Options[] = [{ a: 'a', b: 'b' }, { a: 'a' }, {}];

        it('narrows all given `properties`', () => {
            const output: { a: string; b: string; }[] = values.filter(hasPresentProperty('a', 'b'));

            expect(output).toStrictEqual([{ a: 'a', b: 'b' }]);
        });

        it('narrows only the given `properties`', () => {
            const output: { a: string; }[] = values.filter(hasPresentProperty('a'));

            expect(output).toStrictEqual([{ a: 'a', b: 'b' }, { a: 'a' }]);

            // @ts-expect-error -- TS2322: Type '...' is not assignable to type '{ a: string; b: string; }[]'.
            const invalid: { a: string; b: string; }[] = values.filter(hasPresentProperty('a'));

            expect(invalid).toStrictEqual(output);
        });

        it('narrows a literal property and one of the keys of a union property', () => {
            const output: { a: string; }[] = values.filter(hasPresentProperty('a', key()));

            expect(output).toStrictEqual([{ a: 'a', b: 'b' }, { a: 'a' }]);

            // @ts-expect-error -- TS2322: Type '...' is not assignable to type '{ a: string; b: string; }[]'.
            const invalid: { a: string; b: string; }[] = values.filter(hasPresentProperty('a', key()));

            expect(invalid).toStrictEqual(output);
        });
    });
});

describe(hasAbsentProperty, () => {
    describe('hasAbsentProperty(property)', () => {
        const typeGuard = hasAbsentProperty<Pair, ['first']>('first');

        describe('when a given argument has the `property` undefined', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: undefined,
                })).toBe(true);
            });
        });

        describe('when a given argument has the `property` equal null', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: null,
                })).toBe(true);
            });
        });

        describe('when a given argument has the `property` defined', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: 0,
                })).toBe(false);
            });
        });
    });

    describe('hasAbsentProperty(property, ...properties)', () => {
        const typeGuard = hasAbsentProperty<Pair, ['first', 'second']>('first', 'second');

        describe('when a given argument has all the `properties` null or undefined', () => {
            it('returns true', () => {
                expect(typeGuard({
                    first: undefined,
                    second: null,
                })).toBe(true);
            });
        });

        describe('when a given argument has at least one of the `properties` defined and not null', () => {
            it('returns false', () => {
                expect(typeGuard({
                    first: undefined,
                    second: '',
                })).toBe(false);
                expect(typeGuard({
                    first: 0,
                    second: null,
                })).toBe(false);
            });
        });
    });
});

describe(hasPropertiesThat, () => {
    describe('when each of the `properties` satisfies the `condition`', () => {
        it('returns true', () => {
            expect(hasPropertiesThat<Pair, keyof Pair>(isPresent, { first: 0, second: '' }, ['first', 'second']))
                .toBe(true);
        });
    });

    describe('when one of the `properties` fails the `condition`', () => {
        it('returns false', () => {
            expect(hasPropertiesThat<Pair, keyof Pair>(isPresent, { first: 0 }, ['first', 'second']))
                .toBe(false);
        });
    });

    describe('when the `properties` are empty', () => {
        it('returns true', () => {
            expect(hasPropertiesThat<Pair, 'first'>(isPresent, { first: null }, [])).toBe(true);
        });
    });
});
