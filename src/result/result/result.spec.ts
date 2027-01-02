/* eslint-disable @typescript-eslint/no-unsafe-class-instance-assignment -- tests of assignments that TS rejects */
import { describe, expect, it } from '@jest/globals';

import { array } from '../../array/array/array';
import { error, ExcludeError } from '../../error/error/error';
import { typeError } from '../../error/error/type-error';
import { chained, Exception, exception } from '../../error/exception/exception';
import { panic } from '../../error/panic/panic';
import { same, Unary } from '../../function/function/unary';
import { present } from '../../value/value';

import { failureWith, successWith } from './arguments';
import {
    AsNotResult,
    AsResult,
    ErrorLike as ResultErrorLike,
    Failure,
    failure,
    isNotResult,
    isResult,
    Result,
    result,
    ResultFor,
    resultFrom,
    resultOf,
    Success,
    success,
} from './result';
import {
    eitherResult,
    resultDecimal,
    resultNumber,
    revokedProxy,
    strictErrorOutput,
    strictExceptionOutput,
    strictNumberOutput,
    successErrorMessage,
} from './result.mock';

/**
 * Returns a given `value` with the declared type `T`, so TSC does not narrow it down.
 */
function unionOf<T>(value: T): T {
    return value;
}

// eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
type AnyObject = object;

/**
 * Has the required properties of an `Error`, so TSC can assign it to an `Error`.
 */
interface ErrorLike {
    name: string;
    message: string;
}

function parsed(value: string): number | Error {
    return value === '' ? error('Empty') : Number(value);
}

describe('type ResultFor', () => {
    describe('when the type is a union with an Error type', () => {
        it('resolves to a Result of the non-error types', () => {
            const output: ResultFor<number | Error> = failure<number>(error('Failure'));

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('cannot be a Success', () => {
            const input: ResultFor<number | Error> = success(0);
            // @ts-expect-error -- TS2322:
            //  Type 'Result<number>' is not assignable to type 'Success<number | Error>'.
            const output: Success<number | Error> = input;

            expect(output).toStrictEqual(success(0));
        });
    });

    describe('when the type is a broad type that can hold an Error', () => {
        it('resolves to a Result', () => {
            const inputUnknown: ResultFor<unknown> = failure<unknown>(error('Failure'));
            const inputNullable: ResultFor<AnyObject | null> = failure<AnyObject | null>(error('Failure'));
            // @ts-expect-error -- TS2322: Type 'Result<unknown>' is not assignable to type 'Success<unknown>'.
            const outputUnknown: Success<unknown> = inputUnknown;
            // @ts-expect-error -- TS2322:
            //  Type 'Result<AnyObject | null>' is not assignable to type 'Success<AnyObject | null>'.
            const outputNullable: Success<AnyObject | null> = inputNullable;

            expect(outputUnknown).toStrictEqual(failure(error('Failure')));
            expect(outputNullable).toStrictEqual(failure(error('Failure')));
        });
    });

    describe('when the type is an object type that is not an Error', () => {
        it('resolves to a Success', () => {
            const input: ResultFor<{ status?: string; }> = success<{ status?: string; }>({});
            const output: Success<{ status?: string; }> = input;

            expect(output).toStrictEqual(success({}));
        });
    });

    describe('when the type is an error-like type', () => {
        it('resolves to a Success', () => {
            const input: ResultFor<ErrorLike> = success<ErrorLike>({ name: 'Error', message: 'Error' });
            const output: Success<ErrorLike> = input;

            expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
        });
    });

    describe('when the type is a union of an error-like type and an Error type', () => {
        it('resolves to a Result of the error-like type', () => {
            const input: ResultFor<ErrorLike | Error> = failure<ErrorLike>(error('Failure'));
            // @ts-expect-error -- TS2322:
            //  Type 'Result<ErrorLike>' is not assignable to type 'Success<ErrorLike | Error>'.
            const output: Success<ErrorLike | Error> = input;

            expect(output).toStrictEqual(failure(error('Failure')));
        });
    });

    describe('when the type is an Error type', () => {
        it('resolves to a Result', () => {
            const input: ResultFor<Error> = failure<Error>(error('Failure'));
            // @ts-expect-error -- TS2322: Type 'Result<Error>' is not assignable to type 'Success<Error>'.
            const output: Success<Error> = input;

            expect(output).toStrictEqual(failure(error('Failure')));
        });
    });

    describe('when the type is a union without an Error type', () => {
        it('resolves to a Success', () => {
            const input: ResultFor<string | number> = success<string | number>(0);
            const output: Success<string | number> = input;

            expect(output).toStrictEqual(success(0));
        });
    });

    describe('when the type is not a union', () => {
        it('resolves to a Success', () => {
            const input: ResultFor<boolean> = success<boolean>(true);
            const output: Success<boolean> = input;

            expect(output).toStrictEqual(success(true));
        });
    });
});

describe(result, () => {
    describe('when a given value is either an Error or not an Error', () => {
        it('cannot be assigned to type Success', () => {
            // @ts-expect-error -- TS2322:
            //  Type 'Result<string>' is not assignable to type 'Success<string>'.
            const output: Success<string> = result<string>(eitherResult('Success'));

            expect(output).toStrictEqual(success('Success'));
        });

        it('cannot be assigned to type Failure', () => {
            // @ts-expect-error -- TS2322:
            //  Type 'Result<string>' is not assignable to type 'Failure<string>'.
            const output: Failure<string> = result<string>(eitherResult<string>(error('Failure')));

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('infers a Result of the non-error types without a type argument', () => {
            const value = unionOf<number | Error>(error('Failure'));
            const output: Result<number> = result(value);

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('cannot be assigned to type Success without a type argument', () => {
            const value = unionOf<number | Error>(0);
            // @ts-expect-error -- TS2322:
            //  Type 'Result<number>' is not assignable to type 'Success<number | Error>'.
            const output: Success<number | Error> = result(value);

            expect(output).toStrictEqual(success(0));
        });

        it('infers a Result of the non-error types for a union with an Error subtype', () => {
            const value = unionOf<TypeError | boolean>(true);
            const output: Result<boolean> = result(value);

            expect(output).toStrictEqual(success(true));
        });
    });

    describe('when a given value has a broad type that can hold an Error', () => {
        it('returns a Result for an `unknown` value', () => {
            const output: Result<unknown> = result(unionOf<unknown>(error('Failure')));

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('returns a Result for an `object` value', () => {
            const output: Result<AnyObject> = result(unionOf<AnyObject>(error('Failure')));

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('cannot be assigned to type Success', () => {
            // @ts-expect-error -- TS2322: Type 'Result<unknown>' is not assignable to type 'Success<unknown>'.
            const outputUnknown: Success<unknown> = result(unionOf<unknown>(0));
            // @ts-expect-error -- TS2322: Type 'Result<object>' is not assignable to type 'Success<object>'.
            const outputObject: Success<AnyObject> = result(unionOf<AnyObject>([]));

            expect(outputUnknown).toStrictEqual(success(0));
            expect(outputObject).toStrictEqual(success([]));
        });
    });

    describe('when a given value is not an Error', () => {
        it('returns an instance of type Success', () => {
            const output: Success<string> = result('Success');

            expect(output).toStrictEqual(success('Success'));
        });

        it('returns an instance of type Success for a union without an Error', () => {
            const value = unionOf<string | number>(0);
            const output: Success<string | number> = result(value);

            expect(output).toStrictEqual(success(0));
        });

        it('returns an instance of type Success for a boolean', () => {
            const value = unionOf<boolean>(true);
            const output: Success<boolean> = result(value);

            expect(output).toStrictEqual(success(true));
        });
    });

    describe('when a given value is an error-like object', () => {
        it('returns an instance of type Success for an object literal', () => {
            const output: Success<ErrorLike> = result({ name: 'Error', message: 'Error' });

            expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
        });

        it('returns an instance of type Success for an object literal with a given type argument', () => {
            const output: Success<ErrorLike> = result<ErrorLike>({ name: 'Error', message: 'Error' });

            expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
        });

        it('returns an instance of type Success for a declared type', () => {
            const value = unionOf<ErrorLike>({ name: 'Error', message: 'Error' });
            const output: Success<ErrorLike> = result(value);

            expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
        });

        it('returns an instance of type Success for a union without an Error', () => {
            const value = unionOf<ErrorLike | number>({ name: 'Error', message: 'Error' });
            const output: Success<ErrorLike | number> = result(value);

            expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
        });

        it('returns a Result of the error-like type for a union with an Error', () => {
            const value = unionOf<ErrorLike | Error>(error('Failure'));
            // @ts-expect-error -- TS2322:
            //  Type 'Result<ErrorLike>' is not assignable to type 'Success<ErrorLike | Error>'.
            const outputSuccess: Success<ErrorLike | Error> = result(value);
            const output: Result<ErrorLike> = result(value);

            expect(outputSuccess).toStrictEqual(failure(error('Failure')));
            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('returns a Failure typed as a Success for an Error assigned to an error-like type', () => {
            const value: ErrorLike = error('Failure');
            const output: Success<ErrorLike> = result(value);

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('returns a Success typed as a Failure for an object literal with the `stack` property', () => {
            const output: Failure<unknown> = result({ name: 'Error', message: 'Error', stack: '' });

            expect(output).toStrictEqual(success({ name: 'Error', message: 'Error', stack: '' }));
        });
    });

    describe('when a given value is an Error', () => {
        it('returns an instance of type Failure', () => {
            const output: Failure<unknown> = result(error('Failure'));

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('returns an instance of type Failure for an Error subtype', () => {
            const output: Failure<unknown> = result(typeError('Failure'));

            expect(output).toStrictEqual(failure(typeError('Failure')));
        });

        it('returns an instance of type Failure with a given type argument', () => {
            const output: Failure<string> = result<string>(error('Failure'));

            expect(output).toStrictEqual(failure(error('Failure')));
        });

        it('returns an instance of type Failure with a given error-like type argument', () => {
            const output: Failure<ErrorLike> = result<ErrorLike>(error('Failure'));

            expect(output).toStrictEqual(failure(error('Failure')));
        });
    });
});

describe(resultOf, () => {
    describe('when given a callback that returns a value', () => {
        it('returns the result of the callback as a `Success`', () => {
            const output: Result<string> = resultOf(() => strictNumberOutput(0));

            expect(output).toStrictEqual(success('0'));
        });

        describe('when the callback returns an `Error`', () => {
            it('returns the `Error` as a `Failure`', () => {
                const output: Result<never> = resultOf(() => error('Returned'));

                expect(output).toStrictEqual(failure(error('Returned')));
            });
        });

        describe('when the callback returns either a value or an `Error`', () => {
            it('infers a `Result` of the non-error types', () => {
                const output: Result<number>[] = [0, error('Returned')]
                    .map(value => resultOf(() => unionOf<number | Error>(value)));

                expect(output).toStrictEqual([success(0), failure(error('Returned'))]);
            });

            it('passes only the non-error types to the next callback', () => {
                const output: Result<string> = resultOf(() => unionOf<number | Error>(0))
                    .to(value => value.toFixed(1));

                expect(output).toStrictEqual(success('0.0'));
            });
        });

        describe('when the callback returns an `unknown` value', () => {
            it('returns an `Error` as a `Failure`', () => {
                const output: Result<unknown> = resultOf(() => unionOf<unknown>(error('Returned')));

                expect(output).toStrictEqual(failure(error('Returned')));
            });
        });
    });

    describe('when given a callback that throws an error', () => {
        it('catches the error and returns it as a `Failure`', () => {
            const output: Result<unknown> = resultOf(panic('Failure'));

            expect(output).toStrictEqual(failure(exception('Failure')));
        });
    });

    describe('when given a callback that throws a value that cannot be coerced to a string', () => {
        it('returns a `Failure` with an `Exception` that keeps the value in the context', () => {
            const reason: unknown = Object.create(null);
            const output: Result<unknown> = resultOf(() => {
                // eslint-disable-next-line @typescript-eslint/only-throw-error -- tests a non-Error value
                throw reason;
            });

            expect(output).toStrictEqual(failure(exception('Caught {{error}}', { error: '[object Object]' })));
            expect((output.value as Exception).context).toStrictEqual({ error: reason });
        });
    });

    describe('when given a callback that throws a revoked Proxy', () => {
        it('returns a `Failure` with an `Exception` that keeps the Proxy in the context', () => {
            const reason = revokedProxy();
            const output: Result<unknown> = resultOf(() => {
                // eslint-disable-next-line @typescript-eslint/only-throw-error -- tests a non-Error value
                throw reason;
            });

            expect(output.value).toBeInstanceOf(Exception);
            expect((output.value as Exception).context['error']).toBe(reason);
        });
    });
});

describe(resultFrom, () => {
    describe('resultFrom(map)', () => {
        const output: Unary<string | null | undefined, Result<string>> = resultFrom(present);

        describe('when a given callback does not throw', () => {
            it('returns a Success', () => {
                expect(output('')).toStrictEqual(success(''));
            });

            describe('when the callback returns an Error', () => {
                it('returns a Failure', () => {
                    const failed: Result<never> = resultFrom(typeError)('Returned');

                    expect(failed).toStrictEqual(failure(typeError('Returned')));
                });
            });

            describe('when the callback returns either a value or an Error', () => {
                it('infers a Result of the non-error types', () => {
                    const results: Result<number>[] = ['1', ''].map(resultFrom(parsed));

                    expect(results).toStrictEqual([success(1), failure(error('Empty'))]);
                });

                it('can be passed to the `Result.onto()` method', () => {
                    const chain: Result<number> = result('').onto(resultFrom(parsed));

                    expect(chain).toStrictEqual(failure(error('Empty')));
                });
            });
        });

        describe('when a given callback throws an error', () => {
            it('returns a Failure', () => {
                expect(output(null)).toStrictEqual(failure(typeError('Value is null')));
                expect(output(undefined)).toStrictEqual(failure(typeError('Value is undefined')));
            });
        });

        describe('when a given callback throws a value that cannot be coerced to a string', () => {
            it('returns a Failure with an Exception that keeps the value in the context', () => {
                const reason: unknown = Object.create(null);
                const output: Result<number> = resultFrom((): number => {
                    // eslint-disable-next-line @typescript-eslint/only-throw-error -- tests a non-Error value
                    throw reason;
                })(123);

                expect(output).toStrictEqual(failure(exception('Caught {{error}}', { error: '[object Object]' })));
                expect((output.value as Exception).context).toStrictEqual({ error: reason });
            });
        });

        describe('when a given callback throws a revoked Proxy', () => {
            it('returns a Failure with an Exception that keeps the Proxy in the context', () => {
                const reason = revokedProxy();
                const output: Result<number> = resultFrom((): number => {
                    // eslint-disable-next-line @typescript-eslint/only-throw-error -- tests a non-Error value
                    throw reason;
                })(123);

                expect(output.value).toBeInstanceOf(Exception);
                expect((output.value as Exception).context['error']).toBe(reason);
            });
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isResult} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringResult<T>(input: Result<string> | T): Result<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isResult(input) ? input : null;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isResult} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedResult(input: Result<string> | Tagged): Result<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isResult(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isResult} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfResult<T>(input: Result<string> | T): unknown {
    return isResult(input) ? input.value : null;
}

/**
 * TSC must not assume that the content type is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function textOfResult<T>(input: Result<string> | T): string | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isResult(input) ? input.value : null;
}

function unknownResult(input: unknown): Result<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isResult(input) ? input : null;
}

function otherThanResult(input: Failure<number> | Result<number> | Success<number> | string): string | null {
    return isResult(input) ? null : input;
}

function eitherOfResult<T, U>(input: Result<T> | Result<U>): Result<T> | Result<U> | null {
    return isResult(input) ? input : null;
}

/**
 * The documented alternative to {@linkcode isResult} for an object type that is never a {@linkcode Result}.
 */
function exactResult(input: Result<number> | Tagged): Result<number> | null {
    return input instanceof Result ? input : null;
}

describe(isResult, () => {
    describe('when `instanceof` is used instead for a union with another object type', () => {
        it('excludes the other object type', () => {
            const input = success(1);

            expect(exactResult(input)).toBe(input);
            expect(exactResult({ tag: 'a' })).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = success(1);

            expect(unknownResult(input)).toBe(input);
            expect(unknownResult('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Result` and a primitive', () => {
        it('excludes the `Result` from the type in the false branch', () => {
            expect(otherThanResult('other')).toBe('other');
            expect(otherThanResult(success(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Result` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = success(1);

            expect(eitherOfResult(input)).toBe(input);
        });
    });

    describe('when a given `value` is a `Result`', () => {
        it('returns true', () => {
            expect(isResult(result(0))).toBe(true);
            expect(isResult(result(error('Failure')))).toBe(true);
        });
    });

    describe('when a given `value` is not a `Result`', () => {
        it('returns false', () => {
            expect(isResult(0)).toBe(false);
            expect(isResult(error('Failure'))).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('keeps the content type', () => {
            const value: Result<number> = success(0);
            const input: (Result<number> | string)[] = [value, '0'];
            const output: Result<number>[] = input.filter(item => isResult(item));

            expect(output).toStrictEqual([value]);
        });

        it('keeps each content type of a union', () => {
            const input: (Result<number> | Result<string>)[] = [success(0), success('0')];
            const output: (Result<number> | Result<string>)[] = input.filter(item => isResult(item));
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const outputNumber: Result<number>[] = input.filter(item => isResult(item));

            expect(output).toStrictEqual(input);
            expect(outputNumber).toStrictEqual(input);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = success(0);

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isResult<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = success(0);

            expect(stringResult(input)).toBe(input);
            expect(stringResult(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Result<string> | object)[] = [success(0)];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Result<string>[] = input.filter(value => isResult(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Result<number> | Result<string> | boolean)[] = [
                success(0),
                success('0'),
                true,
            ];
            const output: (Result<number> | Result<string>)[] = input.filter(value => isResult(value));

            expect(output).toStrictEqual([success(0), success('0')]);
        });
    });

    describe('when given a union of a `Success` and a primitive type', () => {
        it('keeps the `Success` type', () => {
            const input: (Success<number> | string)[] = [success(0), '0'];
            const output: Success<number>[] = input.filter(value => isResult(value));

            expect(output).toStrictEqual([success(0)]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(success(0), { tag: 'id' });

            expect(taggedResult(input)).toBe(input);
            expect(taggedResult({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfResult(success(0))).toBe(0);
            expect(contentOfResult('other')).toBeNull();
            expect(textOfResult(success(0))).toBe(0);
        });
    });
});

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotResult} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringUnlessNotResult<T>(input: Result<string> | T): Result<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isNotResult(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotResult} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotResult(input: Result<string> | Tagged): Result<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotResult(input) ? null : input;
}

function neverUnlessNotResult(input: unknown): null {
    if (isNotResult(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Result`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotResult(input: Failure<number> | Result<number> | Success<number> | string): string | null {
    return isNotResult(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotResult<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotResult(input) ? input : null;
}

function tagOfNotResult(input: Result<number> | Tagged): string | null {
    return isNotResult(input) ? input.tag : null;
}

function otherThanNotResult<T, U>(input: Result<T> | Result<U>): Result<T> | Result<U> | null {
    return isNotResult(input) ? null : input;
}

describe(isNotResult, () => {
    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotResult('other')).toBe('other');
            expect(neverUnlessNotResult(success(1))).toBeNull();
        });
    });

    describe('when the input is a union of a `Result` and another type', () => {
        it('excludes only the `Result` from the type', () => {
            expect(primitiveNotResult('other')).toBe('other');
            expect(primitiveNotResult(success(1))).toBeNull();
            expect(tagOfNotResult({ tag: 'a' })).toBe('a');
            expect(tagOfNotResult(success(1))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotResult(1)).toBe(1);
            expect(genericNotResult(success(1))).toBeNull();
        });
    });

    describe('when the input is a union of `Result` types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input = success(1);

            expect(otherThanNotResult(input)).toBe(input);
        });
    });

    describe('when a given `value` is not a `Result`', () => {
        it('returns true', () => {
            expect(isNotResult(0)).toBe(true);
            expect(isNotResult(error('Failure'))).toBe(true);
        });
    });

    describe('when a given `value` is a `Result`', () => {
        it('returns false', () => {
            expect(isNotResult(result(0))).toBe(false);
            expect(isNotResult(result(error('Failure')))).toBe(false);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = success(0);

            expect(stringUnlessNotResult(input)).toBe(input);
            expect(stringUnlessNotResult(0)).toBeNull();
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('excludes each `Result` type', () => {
            const input: (Result<number> | Result<string> | boolean)[] = [success(0), true];
            const output: boolean[] = input.filter(isNotResult);

            expect(output).toStrictEqual([true]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = Object.assign(success(0), { tag: 'id' });

            expect(taggedUnlessNotResult(input)).toBe(input);
            expect(taggedUnlessNotResult({ tag: 'id' })).toBeNull();
        });

        it('excludes only the other types in the true branch', () => {
            const input: (Result<number> | Tagged)[] = [success(0), { tag: 'id' }];
            const output: Tagged[] = input.filter(value => isNotResult(value));

            expect(output).toStrictEqual([{ tag: 'id' }]);
        });
    });
});

/**
 * The {@linkcode Result} is an abstract class, so the tests for it use {@linkcode Success} and {@linkcode Failure}.
 * The purpose of each test is only to show any relations between methods.
 * Each test should use at least three inputs:
 * - a {@linkcode Success} with a non-error value,
 * - a {@linkcode Success} with an {@linkcode Error} value,
 * - and a {@linkcode Failure}.
 *
 * Some parameters are duplicated to preserve generic form.
 */
describe.each([
    // Success with a non-error value
    [success(0), resultDecimal, resultNumber, strictNumberOutput, array, strictNumberOutput],
    // Success with an error value
    [success(error('Success')), successErrorMessage, resultNumber, strictErrorOutput, array, strictExceptionOutput],
    // Failure (with an error value)
    [failure<number>(error('Failure')), resultDecimal, resultNumber, strictNumberOutput, array, strictNumberOutput],
    // @ts-expect-error -- TSC creates a union of all types, while only each row arguments have to match.
])(Result.name, <T, U1, V1, U2, V2>(
    result: Result<T>,
    flatMap1: Unary<T, Result<U1>>,
    flatMap2: Unary<U1, Result<V1>>,
    mapValue1: Unary<T, U2>,
    mapValue2: Unary<U2, V2>,
    reduce1: Unary<T, string>,
) => {
    const mapError1 = chained('Exceptional');

    describe('onto', () => {
        describe('is a "bind" (>>=) operator for the Result monad', () => {
            it('is associative', () => {
                // Associativity: ma >>= (\x -> f x >>= g)  ===  (ma >>= f) >>= g
                expect(result.onto(x => flatMap1(x).onto(flatMap2)))
                    .toStrictEqual(result.onto(flatMap1).onto(flatMap2));
            });
        });
    });

    describe('to(mapValue)', () => {
        describe('is an "fmap" method for the Result functor and a "second" method for the Result bifunctor', () => {
            it('preserves identity morphisms', () => {
                // Identity:
                // - fmap id  ===  id
                // - second id  ===  id
                expect(result.to(same))
                    .toStrictEqual(same(result));
            });

            it('preserves composition of morphisms', () => {
                // Composition:
                // - fmap (f . g)  ===  fmap f . fmap g
                // - second (f . g)  ===  second f . second g
                expect(result.to(x => mapValue2(mapValue1(x))))
                    .toStrictEqual(result.to(mapValue1).to(mapValue2));
            });
        });
    });

    describe('to(maps)', () => {
        it('is the same as applying the first callback as `mapValue` and the second callback as `mapError`', () => {
            expect(result.to([mapValue1, mapError1]))
                .toStrictEqual(result.to(mapValue1, mapError1));
        });

        describe('is a "bimap" method for the Result bifunctor', () => {
            it('preserves identity morphisms', () => {
                // Identity: bimap id id = id
                expect(result.to([same, same]))
                    .toStrictEqual(same(result));
            });

            it('the same as applying the "first" and "second" methods', () => {
                // Ensure: bimap f g  =  first f . second g
                expect(result.to([mapValue1, mapError1]))
                    .toStrictEqual(result.to(successWith(mapValue1)).to(failureWith(mapError1)));
            });
        });
    });

    describe('into(fold)', () => {
        it('is an equivalent of applying a `reduceValue` and `reduceError` as separate arguments', () => {
            expect(result.into([reduce1, strictErrorOutput]))
                .toBe(result.into(reduce1, strictErrorOutput));
        });
    });
});
/* eslint-enable @typescript-eslint/no-unsafe-class-instance-assignment */

/**
 * A return type that a consumer declares with the exported {@linkcode AsResult} type.
 */
function declaredResult(input: Result<number> | string): AsResult<Result<number> | string> | null {
    return isResult(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotResult} type.
 */
function declaredNotResult(input: Result<number> | string): AsNotResult<Result<number> | string> | null {
    return isNotResult(input) ? input : null;
}

describe('type AsResult', () => {
    it('is the type of a value that passes the `isResult()` guard', () => {
        const value: Result<number> = success(1);
        const output: Result<number> | null = declaredResult(value);

        expect(output).toBe(value);
        expect(declaredResult('a')).toBeNull();
    });
});

describe('type AsNotResult', () => {
    it('is the type of a value that passes the `isNotResult()` guard', () => {
        const output: string | null = declaredNotResult('a');

        expect(output).toBe('a');
        expect(declaredNotResult(success(1))).toBeNull();
    });
});

/**
 * A wrapper of the {@linkcode result} function
 * that a consumer declares with the exported {@linkcode ErrorLike} type.
 */
function declaredErrorLike<T extends ResultErrorLike>(value: T): ResultFor<T> {
    return result(value);
}

/**
 * A wrapper of the {@linkcode resultOf} function
 * that a consumer declares with the exported {@linkcode ExcludeError} type.
 */
function declaredExcludeError<T>(callback: () => T): Result<ExcludeError<T>> {
    return resultOf(callback);
}

describe('type ErrorLike', () => {
    it('is the type of an object with the required properties of an `Error`', () => {
        const output: Success<ErrorLike> = declaredErrorLike({ name: 'Error', message: 'Error' });

        expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
    });

    it('is a type of a `Success` value', () => {
        const value: ResultErrorLike = { name: 'Error', message: 'Error' };
        const output: Success<ResultErrorLike> = result(value);

        expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
    });

    it('is a type of a `Success` value in a union with a type that is not an `Error`', () => {
        const value = unionOf<ResultErrorLike | number>({ name: 'Error', message: 'Error' });
        const output: Success<ResultErrorLike | number> = result(value);
        // @ts-expect-error -- TS2322:
        //  Type 'Success<number | ErrorLike>' is not assignable to type 'Result<number>'.
        const outputNumber: Result<number> = result(value);

        expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
        expect(outputNumber).toStrictEqual(output);
    });

    it('is a type of a `Success` value for a union given as a type argument', () => {
        const output: Success<ResultErrorLike | number> = result<ResultErrorLike | number>({
            name: 'Error',
            message: 'Error',
        });

        expect(output).toStrictEqual(success({ name: 'Error', message: 'Error' }));
    });

    it('is a type of a `Result` value in a union with an `Error`', () => {
        const value = unionOf<ResultErrorLike | Error>(error('Failure'));
        const output: Result<ResultErrorLike> = result(value);

        expect(output).toStrictEqual(failure(error('Failure')));
    });

    it('is not the type of an `Error`', () => {
        const value: Error = error('Failure');
        // @ts-expect-error -- TS2322: Type 'Error' is not assignable to type 'ErrorLike'.
        const output: ResultErrorLike = value;

        expect(output).toBe(value);
    });
});

describe('type ExcludeError', () => {
    it('excludes the `Error` types from the type of a returned value', () => {
        const output: Result<number> = declaredExcludeError(() => parsed('1'));

        expect(output).toStrictEqual(success(1));
        expect(declaredExcludeError(() => parsed(''))).toStrictEqual(failure(error('Empty')));
    });
});
