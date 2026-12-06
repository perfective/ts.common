import { describe, expect, it } from '@jest/globals';

import { constant } from '../../function/function/nullary';
import { decimal } from '../../number/number/base';
import { isGreaterThan } from '../../number/number/order';
import {
    hasAbsentProperty,
    hasDefinedProperty,
    hasNotNullProperty,
    hasNullProperty,
    hasPresentProperty,
    hasUndefinedProperty,
} from '../../object/property/property';
import { isPresent } from '../../value/value';

import { into, onto, or, otherwise, pick, that, through, to, when, which } from './lift';
import { just, Maybe, maybeFrom, nil, nothing } from './maybe';
import { TypeGuardCheck } from './type-guard-check.mock';

const list: Maybe<number>[] = [just(2.71), just(Math.PI), nothing(), nil()];

function maybeDecimal(value: number): Maybe<string> {
    return just(value).to<string>(decimal);
}

const checkEuler: Maybe<TypeGuardCheck> = just<TypeGuardCheck>({
    required: 2.71,
    optional: 2.5,
    option: undefined,
    nullable: 2.25,
    maybe: 2.75,
});

const checkPi: Maybe<TypeGuardCheck> = just<TypeGuardCheck>({
    required: Math.PI,
    option: 3.5,
    nullable: null,
    maybe: 3.25,
    possible: 3.75,
});

const checks: Maybe<TypeGuardCheck>[] = [checkEuler, checkPi, nothing(), nil()];

describe('onto', () => {
    it('lifts the bind function to the Maybe.onto()', () => {
        expect(list.map(onto(maybeDecimal)))
            .toStrictEqual([just('2.71'), just('3.141592653589793'), nothing(), nil()]);
    });
});

describe('to', () => {
    it('lifts the map function to the Maybe.to()', () => {
        expect(list.map(to<number, string>(decimal)))
            .toStrictEqual([just('2.71'), just('3.141592653589793'), nothing(), nil()]);
        expect(list.map(to((): string | undefined => undefined)))
            .toStrictEqual([nothing(), nothing(), nothing(), nil()]);
        expect(list.map(to((): string | null => null)))
            .toStrictEqual([nil(), nil(), nothing(), nil()]);
    });
});

describe(into, () => {
    it('lifts the given `reduce` callback to the Maybe.into()', () => {
        expect(list.map(into(isPresent)))
            .toStrictEqual([true, true, false, false]);
    });

    it('can be used with into(maybeFrom) to lift values', () => {
        const intoMaybe = into<number, Maybe<boolean>>(maybeFrom(isPresent));

        expect(list.map(intoMaybe))
            .toStrictEqual([just(true), just(true), just(false), just(false)]);
    });
});

describe('that', () => {
    it('lifts the filter function to the Maybe.that()', () => {
        const isGreaterThanThree = isGreaterThan(3);

        expect(list.map(that(isGreaterThanThree)))
            .toStrictEqual([nothing(), just(Math.PI), nothing(), nil()]);
    });
});

describe('which', () => {
    it('lifts the filter function to the Maybe.which()', () => {
        const presentRequired = checks.map(which(hasPresentProperty('required')));
        const absentRequired = checks.map(which(hasAbsentProperty('required')));
        const definedOption = checks.map(which(hasDefinedProperty('option')));
        const undefinedOption = checks.map(which(hasUndefinedProperty('option')));
        const definedOptional = checks.map(which(hasDefinedProperty('optional')));
        const undefinedOptional = checks.map(which(hasUndefinedProperty('optional')));
        const notNullNullable = checks.map(which(hasNotNullProperty('nullable')));
        const nullNullable = checks.map(which(hasNullProperty('nullable')));
        const presentMaybe = checks.map(which(hasPresentProperty('maybe')));
        const absentMaybe = checks.map(which(hasAbsentProperty('maybe')));
        const presentPossible = checks.map(which(hasPresentProperty('possible')));
        const absentPossible = checks.map(which(hasAbsentProperty('possible')));

        /* eslint-disable jest/max-expects -- check all test properties */
        expect(presentRequired.map(pick('required')))
            .toStrictEqual([just(2.71), just(Math.PI), nothing(), nil()]);
        expect(absentRequired.map(pick('required')))
            .toStrictEqual([nothing(), nothing(), nothing(), nil()]);
        expect(definedOption.map(pick('required')))
            .toStrictEqual([nothing(), just(Math.PI), nothing(), nil()]);
        expect(undefinedOption.map(pick('required')))
            .toStrictEqual([just(2.71), nothing(), nothing(), nil()]);
        expect(definedOptional.map(pick('required')))
            .toStrictEqual([just(2.71), nothing(), nothing(), nil()]);
        expect(undefinedOptional.map(pick('required')))
            .toStrictEqual([nothing(), just(Math.PI), nothing(), nil()]);
        expect(notNullNullable.map(pick('required')))
            .toStrictEqual([just(2.71), nothing(), nothing(), nil()]);
        expect(nullNullable.map(pick('required')))
            .toStrictEqual([nothing(), just(Math.PI), nothing(), nil()]);
        expect(presentMaybe.map(pick('maybe')))
            .toStrictEqual([just(2.75), just(3.25), nothing(), nil()]);
        expect(absentMaybe.map(pick('maybe')))
            .toStrictEqual([nothing(), nothing(), nothing(), nil()]);
        expect(presentPossible.map(pick('required')))
            .toStrictEqual([nothing(), just(Math.PI), nothing(), nil()]);
        expect(absentPossible.map(pick('required')))
            .toStrictEqual([just(2.71), nothing(), nothing(), nil()]);
        /* eslint-enable jest/max-expects */
    });
});

describe('when', () => {
    it('lifts the filter function to the Maybe.when()', () => {
        expect(list.map(when(false)))
            .toStrictEqual([nothing(), nothing(), nothing(), nil()]);
    });
});

describe('pick', () => {
    it('lifts the property selector to the Maybe.pick()', () => {
        expect(checks.map(pick('maybe')))
            .toStrictEqual([just(2.75), just(3.25), nothing(), nil()]);
        expect(checks.map(pick(() => 'maybe')))
            .toStrictEqual([just(2.75), just(3.25), nothing(), nil()]);

        const maybeKey = constant<keyof TypeGuardCheck>('maybe');

        expect(checks.map(pick(maybeKey)))
            .toStrictEqual([just(2.75), just(3.25), nothing(), nil()]);
    });
});

describe('otherwise', () => {
    it('lifts a fallback function to the Maybe.otherwise()', () => {
        const negativeInfinity = constant(Number.NEGATIVE_INFINITY);
        const nullValue = constant(null);
        const undefinedValue = constant(undefined);

        expect(list.map(otherwise(negativeInfinity)).map(v => v.value))
            .toStrictEqual([2.71, Math.PI, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY]);
        expect(list.map(otherwise<number>(nullValue)).map(v => v.value))
            .toStrictEqual([2.71, Math.PI, null, null]);
        expect(list.map(otherwise<number>(undefinedValue)).map(v => v.value))
            .toStrictEqual([2.71, Math.PI, undefined, undefined]);
    });

    it('lifts a fallback constant to the Maybe.otherwise()', () => {
        expect(list.map(otherwise(Number.POSITIVE_INFINITY)).map(v => v.value))
            .toStrictEqual([2.71, Math.PI, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]);
        expect(list.map(otherwise<number>(null)).map(v => v.value))
            .toStrictEqual([2.71, Math.PI, null, null]);
        expect(list.map(otherwise<number>(undefined)).map(v => v.value))
            .toStrictEqual([2.71, Math.PI, undefined, undefined]);
    });
});

describe('or', () => {
    it('lifts a fallback constant to the Maybe.or()', () => {
        expect(list.map(or(-0)))
            .toStrictEqual([2.71, Math.PI, -0, -0]);
    });

    it('lifts a fallback function to the Maybe.or()', () => {
        const positiveInfinity = constant(Number.POSITIVE_INFINITY);

        expect(list.map(or(positiveInfinity)))
            .toStrictEqual([2.71, Math.PI, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]);
        expect(list.map(or<number>((): number | null | undefined => Number.POSITIVE_INFINITY)))
            .toStrictEqual([2.71, Math.PI, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]);
        expect(list.map(or<number>((): number | null => Number.POSITIVE_INFINITY)))
            .toStrictEqual([2.71, Math.PI, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]);
        expect(list.map(or<number>((): number | undefined => Number.POSITIVE_INFINITY)))
            .toStrictEqual([2.71, Math.PI, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]);
    });

    it('lifts a fallback to null to the Maybe.or()', () => {
        expect(list.map(or<number>(null)))
            .toStrictEqual([2.71, Math.PI, null, null]);
    });

    it('lifts a fallback that returns null to the Maybe.or()', () => {
        expect(list.map(or<number>((): null | undefined => null)))
            .toStrictEqual([2.71, Math.PI, null, null]);
        expect(list.map(or<number>(() => null)))
            .toStrictEqual([2.71, Math.PI, null, null]);
    });

    it('lifts a fallback to undefined to the Maybe.or()', () => {
        expect(list.map(or<number>(undefined)))
            .toStrictEqual([2.71, Math.PI, undefined, undefined]);
    });

    it('lifts a fallback that returns undefined to the Maybe.or()', () => {
        expect(list.map(or<number>(() => undefined)))
            .toStrictEqual([2.71, Math.PI, undefined, undefined]);
    });
});

describe('through', () => {
    it('lifts a procedure to the Maybe.through()', () => {
        const a: (number | null | undefined)[] = [];

        expect(list.map(through((v): void => {
            a.push(v);
        })))
            .toStrictEqual([just(2.71), just(Math.PI), nothing(), nil()]);
        expect(a)
            .toStrictEqual([2.71, Math.PI]);
    });
});
