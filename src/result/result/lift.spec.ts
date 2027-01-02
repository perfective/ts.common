/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- tests of assignments that TS rejects */
import { describe, expect, it } from '@jest/globals';

import { error } from '../../error/error/error';
import { chained, exception } from '../../error/exception/exception';
import { constant } from '../../function/function/nullary';
import { isGreaterThan } from '../../number/number/order';
import { isNotNull } from '../../value/value';

import { into, onto, or, otherwise, that, through, to, when, which } from './lift';
import { Failure, failure, Result, Success, success } from './result';
import { appendTo, resultString, safeNumberOutput, strictErrorOutput, successFailure } from './result.mock';

const successNumber: Success<number> = success(0);
const successError: Success<Error> = success(error('Success'));
const failureNumber: Failure<number> = failure<number>(error('Failure'));

const results: Result<number | Error>[] = [successNumber, successError, failureNumber];

describe(onto, () => {
    describe('onto(Failure)', () => {
        it('applies a given `flatMap` callback to the `Result.onto()` method', () => {
            const output: Failure<string>[] = results.map(onto(successFailure));

            expect(output).toStrictEqual([
                failure<string>(error('0')),
                failure<string>(error('Error: Success')),
                failureNumber,
            ]);
        });

        it('cannot be assigned to an array of `Success`', () => {
            // @ts-expect-error -- TS2322: Type 'Failure<string>[]' is not assignable to type 'Success<string>[]'.
            const output: Success<string>[] = results.map(onto(successFailure));

            expect(output).toStrictEqual([
                failure<string>(error('0')),
                failure<string>(error('Error: Success')),
                failureNumber,
            ]);
        });
    });

    describe('onto(Result)', () => {
        it('applies a given `flatMap` callback to the `Result.onto()` method', () => {
            const output: Result<string>[] = results.map(onto(resultString));

            expect(output).toStrictEqual([
                success('0'),
                failure<string>(error('Success')),
                failureNumber,
            ]);
        });
    });
});

describe(to, () => {
    describe('to(mapValue)', () => {
        it('applies a given `mapValue` callback to the `Result.to()` method', () => {
            const output: Result<string>[] = results.map(to(safeNumberOutput));

            expect(output).toStrictEqual([
                success('0'),
                success('Error: Success'),
                failureNumber,
            ]);
        });
    });

    describe('to(mapValue, mapError)', () => {
        it('applies given `mapValue` and `mapError` callbacks to the `Result.to()` method', () => {
            const output: Result<string>[] = results.map(to(safeNumberOutput, chained('Exceptional Failure')));

            expect(output).toStrictEqual([
                success('0'),
                success('Error: Success'),
                failure(exception('Exceptional Failure')),
            ]);
        });
    });

    describe('to(maps)', () => {
        it('applies a given `maps` callbacks pair to the `Result.to()` method', () => {
            const output: Result<string>[] = results.map(to([safeNumberOutput, chained('Exceptional Failure')]));

            expect(output).toStrictEqual([
                success('0'),
                success('Error: Success'),
                failure(exception('Exceptional Failure')),
            ]);
        });
    });
});

describe(into, () => {
    describe('into(reduceValue, reduceError)', () => {
        it('applies given `reduceValue` and `reduceError` callbacks to the `Result.into()` method', () => {
            const output: string[] = results.map(into(safeNumberOutput, strictErrorOutput));

            expect(output).toStrictEqual([
                '0',
                'Error: Success',
                'Failure',
            ]);
        });
    });

    describe('into(fold)', () => {
        it('applies a given `fold` callbacks pair to the `Result.into()` method', () => {
            const output: string[] = results.map(into([safeNumberOutput, strictErrorOutput]));

            expect(output).toStrictEqual([
                '0',
                'Error: Success',
                'Failure',
            ]);
        });
    });
});

describe(that, () => {
    const inputs: Result<number>[] = [successNumber, success(1), failureNumber];

    describe('that(filter, error)', () => {
        it('applies given `filter` predicate and `error` to the `Result.that()` method', () => {
            const output: Result<number>[] = inputs
                .map(that(isGreaterThan(0), error('Value must be greater than zero')));

            expect(output).toStrictEqual([
                failure(error('Value must be greater than zero')),
                success(1),
                failureNumber,
            ]);
        });
    });

    describe('that(filter, message)', () => {
        it('applies given `filter` predicate and `message` to the `Result.that()` method', () => {
            const output: Result<number>[] = inputs
                .map(that(isGreaterThan(0), 'Value {{value}} must be greater than zero'));

            expect(output).toStrictEqual([
                failure(exception('Value {{value}} must be greater than zero', {
                    value: '0',
                }, {
                    value: 0,
                })),
                success(1),
                failureNumber,
            ]);
        });
    });
});

describe(which, () => {
    const inputs: Result<number | null>[] = [successNumber, success(null), failureNumber];

    describe('which(typeGuard, error)', () => {
        it('applies given `typeGuard` and `error` to the `Result.which()` method', () => {
            const output: Result<number>[] = inputs
                .map(which<number | null, number>(isNotNull, error('Value is null')));

            expect(output).toStrictEqual([
                successNumber,
                failure(error('Value is null')),
                failureNumber,
            ]);
        });
    });

    describe('which(typeGuard, message)', () => {
        it('applies given `typeGuard` and `message` to the `Result.which()` method', () => {
            const output: Result<number>[] = inputs
                .map(which<number | null, number>(isNotNull, 'Value is {{value}}'));

            expect(output).toStrictEqual([
                successNumber,
                failure(exception('Value is {{value}}', {
                    value: 'null',
                }, {
                    value: null,
                })),
                failureNumber,
            ]);
        });
    });
});

describe(when, () => {
    describe('when(condition, error)', () => {
        it('applies given `condition` and `error` to the `Result.when()` method', () => {
            const outputTrue: Result<number | Error>[] = results.map(when(true, error('Never')));
            const outputFalse: Result<number | Error>[] = results.map(when(false, error('Denied')));

            expect(outputTrue).toStrictEqual(results);
            expect(outputFalse).toStrictEqual([
                failure(error('Denied')),
                failure(error('Denied')),
                failureNumber,
            ]);
        });
    });

    describe('when(condition, message)', () => {
        it('applies given `condition` and `message` to the `Result.when()` method', () => {
            const outputTrue: Result<number | Error>[] = results.map(when(true, 'Never'));
            const outputFalse: Result<number | Error>[] = results.map(when(false, 'Denied'));

            expect(outputTrue).toStrictEqual(results);
            expect(outputFalse).toStrictEqual([
                failure(exception('Denied')),
                failure(exception('Denied')),
                failureNumber,
            ]);
        });
    });
});

describe(otherwise, () => {
    describe('otherwise(recovery)', () => {
        it('applies a given `recovery` callback to the `Result.otherwise()` method', () => {
            const output: Success<number | Error>[] = results.map(otherwise<number | Error>(constant(1)));

            expect(output).toStrictEqual([successNumber, successError, success(1)]);
        });
    });
});

describe(or, () => {
    describe('or(recovery)', () => {
        it('applies a given `recovery` callback to the `Result.or()` method', () => {
            const output: (number | Error)[] = results.map(or<number | Error>(constant(-1)));

            expect(output).toStrictEqual([0, error('Success'), -1]);
        });
    });
});

describe(through, () => {
    describe('through(valueProcedure, errorProcedure)', () => {
        it('applies given `valueProcedure` and `errorProcedure` callbacks to the `Result.through()` method', () => {
            const values: (number | Error)[] = [];
            const output: Result<number | Error>[] = results.map(through(appendTo(values), appendTo(values)));

            expect(output).toStrictEqual(results);
            expect(values).toStrictEqual([0, error('Success'), error('Failure')]);
        });
    });

    describe('through(procedures)', () => {
        it('applies a given `procedures` callbacks pair to the `Result.through()` method', () => {
            const values: (number | Error)[] = [];
            const output: Result<number | Error>[] = results.map(through([appendTo(values), appendTo(values)]));

            expect(output).toStrictEqual(results);
            expect(values).toStrictEqual([0, error('Success'), error('Failure')]);
        });
    });
});
/* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */
