/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- tests of assignments that TS rejects */
import { describe, expect, it } from '@jest/globals';

import { error, isError } from '../../error/error/error';
import { chained, Exception, exception } from '../../error/exception/exception';
import { panic } from '../../error/panic/panic';
import { constant } from '../../function/function/nullary';
import { same } from '../../function/function/unary';
import { isEqualTo, isGreaterThan } from '../../number/number/order';
import { isNotNull, isNull } from '../../value/value';

import {
    AsNotSuccess,
    AsSuccess,
    Failure,
    failure,
    isNotResult,
    isNotSuccess,
    isSuccess,
    Result,
    Success,
    success,
    successFrom,
} from './result';
import {
    appendTo,
    failureDecimal,
    resultDecimal,
    strictErrorOutput,
    strictExceptionOutput,
    strictNumberOutput,
    successDecimal,
    successErrorMessage,
} from './result.mock';

// eslint-disable-next-line @typescript-eslint/no-restricted-types -- any object can be a container
function onlyFailure(input: object): unknown {
    if (isNotSuccess(input) && !isNotResult(input)) {
        // @ts-expect-error -- TS2322: the input can be a `Failure`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

describe(success, () => {
    it('creates an instance of Success', () => {
        expect(success('Result')).toBeInstanceOf(Success);
        expect(success('Result')).toBeInstanceOf(Result);
    });

    it('creates an instance of Success even for an Error value', () => {
        const input: Exception = exception('Expected');
        const output: Success<Exception> = success(input);

        expect(output.value).toBe(input);
    });

    describe('when used as a unit function for the Result monad', () => {
        it('is a left identity for the "bind" (Result.onto)', () => {
            // Left identity: unit a >>= f  ===  fa
            expect(success(0).onto(resultDecimal))
                .toStrictEqual(resultDecimal(0));
            expect(success(error('Success')).onto(successErrorMessage))
                .toStrictEqual(successErrorMessage(error('Success')));
        });

        it('is a right identity for the "bind" (Result.onto)', () => {
            // Right identity: ma >>= unit  ===  ma

            // Success with a non-error value
            const sa = success(0);

            expect(sa.onto(success)).toStrictEqual(sa);

            // Success with an error value
            const sb = success(error('Success'));

            expect(sb.onto(success))
                .toStrictEqual(success(error('Success')));

            // Failure (with an error value)
            const fa = failure(error('Failure'));

            expect(fa.onto(success)).toStrictEqual(fa);
        });
    });
});

describe(successFrom, () => {
    describe('successFrom(map)', () => {
        it('creates a function that applies the `map` callback and returns the result as a `Success`', () => {
            const outputNumber = successFrom(strictNumberOutput);
            const outputError = successFrom(strictErrorOutput);

            expect(outputNumber(0)).toStrictEqual(success('0'));
            expect(outputError(error('Success'))).toStrictEqual(success('Success'));
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isSuccess} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringSuccess<T>(input: Result<string> | T): Success<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isSuccess(input) ? input : null;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isSuccess} check.
 */
function unlessIsSuccess(input: Success<Error> | Failure<Error>): Failure<Error> | null {
    return isSuccess(input) ? null : input;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isSuccess} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedSuccess(input: Result<string> | Tagged): Success<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isSuccess(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isSuccess} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfSuccess<T>(input: Result<string> | T): unknown {
    return isSuccess(input) ? input.value : null;
}

/**
 * TSC must not assume that the content type is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function textOfSuccess<T>(input: Result<string> | T): string | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isSuccess(input) ? input.value : null;
}

interface Circle {
    readonly type: 'circle';
}

/**
 * TSC must not exclude a {@linkcode Circle}, because its `type` is a literal.
 */
function circleSuccess(input: Circle | Result<string>): Success<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Circle` value is unknown.
    return isSuccess(input) ? input : null;
}

function textIsSuccess(input: Result<number>): Success<string> | null {
    return isSuccess(input) ? input.to(String) : null;
}

function unknownSuccess(input: unknown): Success<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isSuccess(input) ? input : null;
}

function otherThanSuccess(input: Success<number> | string): string | null {
    return isSuccess(input) ? null : input;
}

function eitherOfSuccess<T, U>(input: Success<T> | Success<U>): Success<T> | Success<U> | null {
    return isSuccess(input) ? input : null;
}

function genericSuccess<T>(input: Failure<T> | Success<T>): Success<T> | null {
    return isSuccess(input) ? input : null;
}

describe(isSuccess, () => {
    describe('when the input is a union of a `Failure` and a `Success` of a type parameter', () => {
        it('narrows the input to a `Success`', () => {
            const input = success(1);

            expect(genericSuccess(input)).toBe(input);
            expect(genericSuccess(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = success(1);

            expect(unknownSuccess(input)).toBe(input);
            expect(unknownSuccess('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Success` and a primitive', () => {
        it('excludes the `Success` from the type in the false branch', () => {
            expect(otherThanSuccess('other')).toBe('other');
            expect(otherThanSuccess(success(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Success` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = success(1);

            expect(eitherOfSuccess(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Success`', () => {
            expect(textIsSuccess(success(1))).toStrictEqual(success('1'));
            expect(textIsSuccess(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when an object type of the input has a literal `type` property', () => {
        it('keeps the object type', () => {
            const input = Object.assign(success(1), { type: 'circle' as const });

            expect(circleSuccess(input)).toBe(input);
            expect(circleSuccess({ type: 'circle' })).toBeNull();
        });
    });

    describe('when a given `value` is a `Success`', () => {
        it('returns true', () => {
            expect(isSuccess(success(0))).toBe(true);
            expect(isSuccess(success(error('Failure')))).toBe(true);
        });
    });

    describe('when a given `value` is not a `Success`', () => {
        it('returns false', () => {
            expect(isSuccess(0)).toBe(false);
            expect(isSuccess(error('Failure'))).toBe(false);
            expect(isSuccess(failure(error('Failure')))).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Result` and keeps its content type', () => {
            const input: Result<number>[] = [success(0), failure<number>(error('Failure'))];
            const output: Success<number>[] = input.filter(isSuccess);

            expect(output).toStrictEqual([success(0)]);
        });

        it('does not claim the same content type for a union of `Result` types', () => {
            const input: (Result<number> | Result<string>)[] = [
                success(0),
                success('0'),
                failure<number>(error('Failure')),
            ];
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const output: Success<number>[] = input.filter(value => isSuccess(value));

            expect(output).toStrictEqual([success(0), success('0')]);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = success(0);

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isSuccess<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = success(0);

            expect(stringSuccess(input)).toBe(input);
            expect(stringSuccess(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Result<string> | object)[] = [success(0)];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Success<string>[] = input.filter(value => isSuccess(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Success<number> | Success<string> | boolean)[] = [
                success(0),
                success('0'),
                true,
            ];
            const output: (Success<number> | Success<string>)[] = input.filter(value => isSuccess(value));

            expect(output).toStrictEqual([success(0), success('0')]);
        });
    });

    describe('when given a union of a `Success` and a `Failure`', () => {
        it('narrows to the `Success`', () => {
            const input: (Success<number> | Failure<string>)[] = [success(0), failure<string>(error('Failure'))];
            const output: Success<number>[] = input.filter(value => isSuccess(value));

            expect(output).toStrictEqual([success(0)]);
        });
    });

    describe('when given a union of a `Success` and a `Failure` of an `Error`', () => {
        it('narrows to one type in each branch', () => {
            const input: (Success<Error> | Failure<Error>)[] = [
                success<Error>(error('Success')),
                failure<Error>(error('Failure')),
            ];
            const output: Success<Error>[] = input.filter(value => isSuccess(value));
            const rest: (Failure<Error> | null)[] = input.map(unlessIsSuccess);

            expect(output).toStrictEqual([input[0]]);
            expect(rest).toStrictEqual([null, input[1]]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(success(0), { tag: 'id' });

            expect(taggedSuccess(input)).toBe(input);
            expect(taggedSuccess({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfSuccess(success(0))).toBe(0);
            expect(contentOfSuccess('other')).toBeNull();
            expect(textOfSuccess(success(0))).toBe(0);
        });
    });
});

/**
 * Uses a given `input` after the {@linkcode isNotSuccess} check, so TSC must not narrow it to `never`.
 */
function incrementedSuccess(input: Result<number>): Result<number> | null {
    if (isNotSuccess(input)) {
        return null;
    }
    return input.to(number => number + 1);
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotSuccess} check.
 */
function unlessIsNotSuccess(input: Success<Error> | Failure<Error>): Success<Error> | null {
    return isNotSuccess(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotSuccess} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotSuccess(input: Result<string> | Tagged): Result<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotSuccess(input) ? null : input;
}

function textIsNotSuccess(input: Result<number>): Failure<string> | null {
    return isNotSuccess(input) ? input.to(String) : null;
}

function neverUnlessNotSuccess(input: unknown): null {
    if (isNotSuccess(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Success`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotSuccess(input: Success<number> | string): string | null {
    return isNotSuccess(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotSuccess<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotSuccess(input) ? input : null;
}

function tagOfNotSuccess(input: Success<number> | Tagged): string | null {
    return isNotSuccess(input) ? input.tag : null;
}

function otherThanNotSuccess<T, U>(input: Success<T> | Success<U>): Success<T> | Success<U> | null {
    return isNotSuccess(input) ? null : input;
}

function genericFailure<T>(input: Failure<T> | Success<T>): Failure<T> | null {
    return isNotSuccess(input) ? input : null;
}

describe(isNotSuccess, () => {
    describe('when the input is a union of a `Failure` and a `Success` of a type parameter', () => {
        it('narrows the input to a `Failure`', () => {
            const input = failure(new Error('Failure'));

            expect(genericFailure(input)).toBe(input);
            expect(genericFailure(success(1))).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotSuccess('other')).toBe('other');
            expect(neverUnlessNotSuccess(success(1))).toBeNull();
        });
    });

    describe('when the input is a union of a `Success` and another type', () => {
        it('excludes only the `Success` from the type', () => {
            expect(primitiveNotSuccess('other')).toBe('other');
            expect(primitiveNotSuccess(success(1))).toBeNull();
            expect(tagOfNotSuccess({ tag: 'a' })).toBe('a');
            expect(tagOfNotSuccess(success(1))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotSuccess(1)).toBe(1);
            expect(genericNotSuccess(success(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Success` types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input = success(1);

            expect(otherThanNotSuccess(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Failure`', () => {
            expect(textIsNotSuccess(failure(new Error('Failure')))).toStrictEqual(failure(new Error('Failure')));
            expect(textIsNotSuccess(success(1))).toBeNull();
        });
    });

    describe('when the input can still be a `Result`', () => {
        it('does not narrow the input to `never`', () => {
            const input = failure(new Error('Failure'));

            expect(onlyFailure(input)).toBe(input);
        });
    });

    describe('when a given `value` is not a `Success`', () => {
        it('returns true', () => {
            expect(isNotSuccess(0)).toBe(true);
            expect(isNotSuccess(error('Failure'))).toBe(true);
            expect(isNotSuccess(failure(error('Failure')))).toBe(true);
        });
    });

    describe('when a given `value` is a `Success`', () => {
        it('returns false', () => {
            expect(isNotSuccess(success(0))).toBe(false);
            expect(isNotSuccess(success(error('Failure')))).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Result` to a `Failure` and keeps its content type', () => {
            const input: Result<number>[] = [success(0), failure<number>(error('Failure'))];
            const output: Failure<number>[] = input.filter(isNotSuccess);

            expect(output).toStrictEqual([failure<number>(error('Failure'))]);
        });

        it('does not exclude a `Success` from a `Result` in the false branch', () => {
            expect(incrementedSuccess(success(0))).toStrictEqual(success(0).to(number => number + 1));
            expect(incrementedSuccess(failure<number>(error('Failure')))).toBeNull();
        });

        it('excludes only a `Success` from a union with other types', () => {
            const input: (Success<number> | string)[] = [success(0), '0'];
            const output: string[] = input.filter(value => isNotSuccess(value));

            expect(output).toStrictEqual(['0']);
        });
    });

    describe('when given a union of a `Success` and a `Failure` of an `Error`', () => {
        it('narrows to one type in each branch', () => {
            const input: (Success<Error> | Failure<Error>)[] = [
                success<Error>(error('Success')),
                failure<Error>(error('Failure')),
            ];
            const output: Failure<Error>[] = input.filter(value => isNotSuccess(value));
            const rest: (Success<Error> | null)[] = input.map(unlessIsNotSuccess);

            expect(output).toStrictEqual([input[1]]);
            expect(rest).toStrictEqual([input[0], null]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = Object.assign(success(0), { tag: 'id' });

            expect(taggedUnlessNotSuccess(input)).toBe(input);
            expect(taggedUnlessNotSuccess({ tag: 'id' })).toBeNull();
        });
    });
});

describe(Success, () => {
    describe('when the Success.value is an Error', () => {
        const input: Success<Error> = success(error('Success'));

        it('is processed as a Success by the methods that return a Result', () => {
            expect(input.to(same)).toStrictEqual(input);
            expect(input.that(isError, 'Never')).toBe(input);
            expect(input.which(isError, 'Never')).toBe(input);
            expect(input.when(true, 'Never')).toBe(input);
        });

        it('is not recovered', () => {
            expect(input.otherwise(panic('Never'))).toBe(input);
            expect(input.or(panic('Never'))).toBe(input.value);
        });

        it('is passed through the `valueProcedure`', () => {
            const values: Error[] = [];

            expect(input.through(appendTo(values), panic('Never'))).toBe(input);
            expect(values).toStrictEqual([error('Success')]);
        });
    });

    describe('onto', () => {
        it('applies a given `flatMap` callback to the Success.value. and returns the result', () => {
            expect(success(0).onto(successDecimal)).toStrictEqual(success('0'));
        });

        it('does not catch an error thrown in the `flatMap` callback', () => {
            expect(() => success(0).onto(panic('Thrown'))).toThrow('Thrown');
        });

        describe('when a given `flatMap` callback has a return type of Failure', () => {
            it('can be assigned to type Failure', () => {
                const output: Failure<unknown> = success(0).onto(failureDecimal);

                expect(output).toStrictEqual(failure(error('0')));
            });
        });

        describe('when a given `flatMap` callback has a return type of Success', () => {
            it('can be assigned to type Success', () => {
                const output: Success<string> = success(0).onto(successDecimal);

                expect(output).toStrictEqual(success('0'));
            });
        });

        describe('when a given `flatMap` callback has a return type of Result', () => {
            it('cannot be assigned to type Success', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Result<string>' is not assignable to type 'Success<string>'.
                const output: Success<string> = success(0).onto(resultDecimal);

                expect(output).toStrictEqual(success('0'));
            });

            it('cannot be assigned to type Failure', () => {
                // @ts-expect-error -- TS2322:
                //  Type 'Result<string>' is not assignable to type 'Failure<string>'.
                const output: Failure<string> = success(Math.PI).onto(resultDecimal);

                expect(output).toStrictEqual(failure(error('3.141592653589793')));
            });
        });
    });

    describe('to', () => {
        describe('to(mapValue)', () => {
            it('applies a given `mapValue` callback to the Success.value and returns a Success', () => {
                const output: Success<string> = success(0).to(strictNumberOutput);

                expect(output).toStrictEqual(success('0'));
            });

            it('does not catch an error thrown in the `mapValue` callback', () => {
                expect(() => success(0).to(panic('Thrown'))).toThrow('Thrown');
            });
        });

        describe('to(mapValue, mapError)', () => {
            it('applies a given `mapValue` callback and ignores a given `mapError` callback', () => {
                const output: Success<string> = success(0)
                    .to(strictNumberOutput, chained('Exceptional Failure'));

                expect(output).toStrictEqual(success('0'));
            });
        });

        describe('to(maps)', () => {
            it('applies the first callback of a given maps pair to the Success.value and returns a Success', () => {
                const output: Success<string> = success(0)
                    .to([strictNumberOutput, chained('Exceptional Failure')]);

                expect(output).toStrictEqual(success('0'));
            });
        });
    });

    describe('into', () => {
        describe('into(reduceValue)', () => {
            it('applies a given `reduceValue` callback to the Success.value and returns the result', () => {
                expect(success(0).into(strictNumberOutput)).toBe('0');

                const sb = success(exception('Success of {{number}}', { number: '0' }));

                expect(sb.into(strictExceptionOutput)).toBe('Success of {{number}}');
            });
        });

        describe('into(reduceValue, reduceError)', () => {
            it('returns a result of applying a given `reduceValue` callback to the Success.value', () => {
                expect(success(0).into(strictNumberOutput, strictErrorOutput)).toBe('0');

                const sb = success(exception('Success of {{number}}', { number: '0' }));

                expect(sb.into(strictExceptionOutput, strictErrorOutput))
                    .toBe('Success of {{number}}');
            });
        });

        describe('into(fold)', () => {
            it('returns a result of applying the first callback of the `fold` pair to the Success.value', () => {
                expect(success(0).into([strictNumberOutput, strictErrorOutput])).toBe('0');

                const sb = success(exception('Success of {{number}}', { number: '0' }));

                expect(sb.into([strictExceptionOutput, strictErrorOutput]))
                    .toBe('Success of {{number}}');
            });
        });
    });

    describe('that', () => {
        const input = success(0);

        describe('when the Success.value satisfies a given Predicate', () => {
            it('returns itself', () => {
                expect(input.that(isEqualTo(0), 'Is not zero')).toBe(input);
            });

            it('does not evaluate a lazy error', () => {
                expect(input.that(isEqualTo(0), panic('Never'))).toBe(input);
            });
        });

        describe('when the Success.value does not satisfy a given Predicate', () => {
            describe('when a given error is an Error', () => {
                const errorInput = error('Is not greater than zero');

                it('returns a Failure with the given error', () => {
                    expect(input.that(isGreaterThan(0), errorInput))
                        .toStrictEqual(failure(errorInput));
                });
            });

            describe('when a given error is a string', () => {
                const errorInput = 'Value {{value}} is not greater than zero';

                it('returns a Failure with an Exception with the given message', () => {
                    expect(input.that(isGreaterThan(0), errorInput))
                        .toStrictEqual(failure(exception(errorInput, {
                            value: '0',
                        }, {
                            value: 0,
                        })));
                });
            });

            describe('when a given error is lazy', () => {
                it('returns a Failure with the evaluated error', () => {
                    expect(input.that(isGreaterThan(0), () => error('Is not greater than zero')))
                        .toStrictEqual(failure(error('Is not greater than zero')));
                });

                it('returns a Failure with an Exception with the evaluated message', () => {
                    expect(input.that(isGreaterThan(0), () => 'Value {{value}} is not greater than zero').value)
                        .toHaveProperty('message', 'Value `0` is not greater than zero');
                });
            });

            describe('when the Success.value cannot be coerced to a string', () => {
                const value: unknown = Object.create(null);
                const output: Result<unknown> = success(value).that(() => false, 'Invalid {{value}}');

                it('returns a Failure with an Exception that keeps the value in the context', () => {
                    expect(output).toStrictEqual(failure(exception('Invalid {{value}}', { value: '[object Object]' })));
                    expect((output.value as Exception).context).toStrictEqual({ value });
                });
            });
        });
    });

    describe('which', () => {
        const input = success<number | null>(0);

        describe('when the Success.value satisfies a given TypeGuard', () => {
            const output: Result<number> = input.which(isNotNull, 'The value is null');

            it('returns itself', () => {
                expect(output).toBe(input);
            });

            it('does not evaluate a lazy error', () => {
                expect(input.which(isNotNull, panic('Never'))).toBe(input);
            });
        });

        describe('when the Success.value does not satisfy a given TypeGuard', () => {
            describe('when given an Error', () => {
                const output: Result<null> = input.which(isNull, error('The value is null'));

                it('returns a Failure with a given error', () => {
                    expect(output).toStrictEqual(failure(error('The value is null')));
                });
            });

            describe('when given an error message', () => {
                const output: Result<null> = input.which(isNull, 'The value is {{value}}');

                it('returns a Failure with an Exception with the given message', () => {
                    expect(output).toStrictEqual(failure(exception('The value is {{value}}', {
                        value: '0',
                    }, {
                        value: 0,
                    })));
                    expect((output.value as Exception).tokens).toStrictEqual({ value: '0' });
                    expect((output.value as Exception).context).toStrictEqual({ value: 0 });
                });
            });

            describe('when a given error is lazy', () => {
                it('returns a Failure with the evaluated error', () => {
                    expect(input.which(isNull, () => error('The value is not null')))
                        .toStrictEqual(failure(error('The value is not null')));
                });

                it('returns a Failure with an Exception with the evaluated message', () => {
                    expect(input.which(isNull, () => 'The value is {{value}}').value)
                        .toHaveProperty('message', 'The value is `0`');
                });
            });

            describe('when the Success.value cannot be coerced to a string', () => {
                const value: unknown = Object.create(null);
                const output: Result<null> = success(value).which(isNull, 'Invalid {{value}}');

                it('returns a Failure with an Exception that keeps the value in the context', () => {
                    expect(output).toStrictEqual(failure(exception('Invalid {{value}}', { value: '[object Object]' })));
                    expect((output.value as Exception).context).toStrictEqual({ value });
                });
            });
        });
    });

    describe('when', () => {
        const input: Result<number> = success(0);

        describe('when a given `condition` is true', () => {
            const output: Result<number> = input.when(true, error('Never'));

            it('returns itself', () => {
                expect(input).toBe(output);
            });

            it('does not evaluate a lazy error', () => {
                expect(input.when(true, panic('Never'))).toBe(input);
            });
        });

        describe('when a given `condition` is lazy', () => {
            describe('when the `condition` returns true', () => {
                it('returns itself', () => {
                    expect(input.when(() => true, error('Never'))).toBe(input);
                });
            });

            describe('when the `condition` returns false', () => {
                it('returns a Failure', () => {
                    expect(input.when(() => false, error('Condition is false')))
                        .toStrictEqual(failure(error('Condition is false')));
                });
            });
        });

        describe('when a given `condition` is false', () => {
            describe('when given an Error', () => {
                const output: Result<number> = input.when(false, error('Condition is false'));

                it('returns a Failure with a given error', () => {
                    expect(output).toStrictEqual(failure(error('Condition is false')));
                });
            });

            describe('when given an error message', () => {
                const output: Result<number> = input.when(false, 'Condition is false');

                it('returns a Failure with an Exception with a given error message', () => {
                    expect(output).toStrictEqual(failure(exception('Condition is false')));
                });
            });

            describe('when a given error is lazy', () => {
                it('returns a Failure with the evaluated error', () => {
                    expect(input.when(false, () => error('Condition is false')))
                        .toStrictEqual(failure(error('Condition is false')));
                });

                it('returns a Failure with an Exception with the evaluated message', () => {
                    expect(input.when(false, () => 'Condition is false'))
                        .toStrictEqual(failure(exception('Condition is false')));
                });
            });
        });
    });

    describe('otherwise', () => {
        const input: Success<number> = success(0);

        describe('when a given callback that returns value', () => {
            const output: Success<number> = input.otherwise(constant(1));

            it('returns itself', () => {
                expect(input).toBe(output);
            });
        });
    });

    describe('or', () => {
        const input: Success<number> = success(0);

        describe('when a given callback that returns value', () => {
            const output: number = input.or(constant(1));

            it('returns its own value', () => {
                expect(output).toBe(input.value);
            });
        });
    });

    describe('through', () => {
        describe('through(valueProcedure)', () => {
            it('executes a given `valueProcedure` and returns itself', () => {
                const values: number[] = [];
                const input = success(0);
                const output: Success<number> = input.through(appendTo(values));

                expect(output).toBe(input);
                expect(values).toStrictEqual([0]);
            });
        });

        describe('through(valueProcedure, errorProcedure)', () => {
            it('executes a given `valueProcedure`, ignores an `errorProcedure`, and returns itself', () => {
                const values: number[] = [];
                const errors: string[] = [];
                const input = success(0);
                const output: Success<number> = input.through(appendTo(values), (error): void => {
                    errors.push(error.message);
                });

                expect(output).toBe(input);
                expect(values).toStrictEqual([0]);
                expect(errors).toStrictEqual([]);
            });
        });

        describe('through(procedures)', () => {
            it('executes the first callback in a given `procedures` pair and returns itself', () => {
                const values: number[] = [];
                const errors: string[] = [];
                const input = success(0);
                const output: Success<number> = input.through([
                    appendTo(values),
                    (error: Error): void => {
                        errors.push(error.message);
                    },
                ]);

                expect(output).toBe(input);
                expect(values).toStrictEqual([0]);
                expect(errors).toStrictEqual([]);
            });
        });
    });

    it('cannot be assigned from a Failure of an Error', () => {
        const input: Failure<Error> = failure<Error>(error('Failure'));
        // @ts-expect-error -- TS2741: Property '[brand]' is missing in type 'Failure<Error>'.
        const output: Success<Error> = input;

        expect(output).toBe(input);
    });

    it('does not have the `type` property at runtime', () => {
        expect(Object.keys(success(0))).toStrictEqual(['value']);
    });
});
/* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */

/**
 * A return type that a consumer declares with the exported {@linkcode AsSuccess} type.
 */
function declaredSuccess(input: Success<number> | string): AsSuccess<Success<number> | string> | null {
    return isSuccess(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotSuccess} type.
 */
function declaredNotSuccess(input: Success<number> | string): AsNotSuccess<Success<number> | string> | null {
    return isNotSuccess(input) ? input : null;
}

describe('type AsSuccess', () => {
    it('is the type of a value that passes the `isSuccess()` guard', () => {
        const value: Success<number> = success(1);
        const output: Success<number> | null = declaredSuccess(value);

        expect(output).toBe(value);
        expect(declaredSuccess('a')).toBeNull();
    });
});

describe('type AsNotSuccess', () => {
    it('is the type of a value that passes the `isNotSuccess()` guard', () => {
        const output: string | null = declaredNotSuccess('a');

        expect(output).toBe('a');
        expect(declaredNotSuccess(success(1))).toBeNull();
    });
});
