import { describe, expect, it } from '@jest/globals';

import { error } from '../../error/error/error';
import { causedBy, chained, Exception, exception } from '../../error/exception/exception';
import { panic } from '../../error/panic/panic';
import { same, Unary } from '../../function/function/unary';
import { isGreaterThan } from '../../number/number/order';
import { isNotNull } from '../../value/value';

import {
    AsFailure,
    AsNotFailure,
    Failure,
    failure,
    failureFrom,
    isFailure,
    isNotFailure,
    isNotResult,
    Result,
    Success,
    success,
} from './result';
import { appendTo, resultDecimal, strictErrorOutput, strictNumberOutput } from './result.mock';

// eslint-disable-next-line @typescript-eslint/no-restricted-types -- any object can be a container
function onlySuccess(input: object): unknown {
    if (isNotFailure(input) && !isNotResult(input)) {
        // @ts-expect-error -- TS2322: the input can be a `Success`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

describe(failure, () => {
    describe('when a given input is an instance of an Error', () => {
        const output: Failure<unknown> = failure(exception('Error'));

        it('creates an instance of a Failure', () => {
            expect(output).toBeInstanceOf(Failure);
            expect(output).toBeInstanceOf(Result);
            expect(output.value).toBeInstanceOf(Error);
            expect(output.value).toBeInstanceOf(Exception);
        });
    });

    describe('when a given input is not an instance of an Error', () => {
        it('throws a TypeError', () => {
            // @ts-expect-error -- TS2345: Argument of type 'number' is not assignable to parameter of type 'Error'.
            expect(() => failure(404))
                .toThrow(TypeError);
            // @ts-expect-error -- TS2345: Argument of type 'number' is not assignable to parameter of type 'Error'.
            expect(() => failure(404))
                .toThrow('The value of `Failure` must be an instance of an `Error`');
        });
    });
});

describe(failureFrom, () => {
    describe('failureFrom(map)', () => {
        it('creates a function that applies the `map` callback and returns the result as a `Failure`', () => {
            const output: Unary<string, Failure<string>> = failureFrom<string>(error);

            expect(output('Failure'))
                .toStrictEqual(failure(error('Failure')));
        });

        it('creates a function that returns a `Failure` with a type different from the input type', () => {
            const output: Unary<string, Result<number>> = failureFrom(error);

            expect(output('Failure'))
                .toStrictEqual(failure(error('Failure')));
        });
    });
});

/**
 * Returns a given `input`, if it passes the {@linkcode isFailure} check.
 * TSC must not assume that the content type of the type `T` is a `string`.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function stringFailure<T>(input: Result<string> | T): Failure<string> | null {
    // @ts-expect-error -- TS2322: The content type of the type `T` is unknown.
    return isFailure(input) ? input : null;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isFailure} check.
 */
function unlessIsFailure(input: Success<Error> | Failure<Error>): Success<Error> | null {
    return isFailure(input) ? null : input;
}

/**
 * An object type that does not declare the content type.
 */
interface Tagged {
    readonly tag: string;
}

/**
 * Returns a given `input`, if it passes the {@linkcode isFailure} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedFailure(input: Result<string> | Tagged): Failure<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isFailure(input) ? input : null;
}

/**
 * Reads the content of a given `input`, if it passes the {@linkcode isFailure} check.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function contentOfFailure<T>(input: Result<string> | T): unknown {
    return isFailure(input) ? input.value.message : null;
}

function textIsFailure(input: Result<number>): Failure<string> | null {
    return isFailure(input) ? input.to(String) : null;
}

function unknownFailure(input: unknown): Failure<string> | null {
    // @ts-expect-error -- The type of the content of an `unknown` value is unknown.
    return isFailure(input) ? input : null;
}

function otherThanFailure(input: Failure<number> | string): string | null {
    return isFailure(input) ? null : input;
}

function eitherOfFailure<T, U>(input: Failure<T> | Failure<U>): Failure<T> | Failure<U> | null {
    return isFailure(input) ? input : null;
}

function genericFailure<T>(input: Failure<T> | Success<T>): Failure<T> | null {
    return isFailure(input) ? input : null;
}

describe(isFailure, () => {
    describe('when the input is a union of a `Failure` and a `Success` of a type parameter', () => {
        it('narrows the input to a `Failure`', () => {
            const input = failure(new Error('Failure'));

            expect(genericFailure(input)).toBe(input);
            expect(genericFailure(success(1))).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not claim the type of the content', () => {
            const input = failure(new Error('Failure'));

            expect(unknownFailure(input)).toBe(input);
            expect(unknownFailure('other')).toBeNull();
        });
    });

    describe('when the input is a union of a `Failure` and a primitive', () => {
        it('excludes the `Failure` from the type in the false branch', () => {
            expect(otherThanFailure('other')).toBe('other');
            expect(otherThanFailure(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when the input is a union of `Failure` types with different type parameters', () => {
        it('keeps each type', () => {
            const input = failure(new Error('Failure'));

            expect(eitherOfFailure(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Failure`', () => {
            expect(textIsFailure(failure(new Error('Failure')))).toStrictEqual(failure(new Error('Failure')));
            expect(textIsFailure(success(1))).toBeNull();
        });
    });

    describe('when a given `value` is a `Failure`', () => {
        it('returns true', () => {
            expect(isFailure(failure(error('Failure')))).toBe(true);
        });
    });

    describe('when a given `value` is not a `Failure`', () => {
        it('returns false', () => {
            expect(isFailure(error('Failure'))).toBe(false);
            expect(isFailure(success(0))).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Result` and keeps its content type', () => {
            const input: Result<number>[] = [failure<number>(error('Failure')), success(0)];
            const output: Failure<number>[] = input.filter(isFailure);

            expect(output).toStrictEqual([failure<number>(error('Failure'))]);
        });

        it('does not claim the same content type for a union of `Result` types', () => {
            const input: (Result<number> | Result<string>)[] = [
                failure<number>(error('Failure')),
                failure<string>(error('Failure')),
                success(0),
            ];
            // @ts-expect-error -- TS2322: The content type can be a `string`.
            const output: Failure<number>[] = input.filter(value => isFailure(value));

            expect(output).toStrictEqual([failure<number>(error('Failure')), failure<string>(error('Failure'))]);
        });
    });

    describe('when the content type is given as a type argument', () => {
        it('does not accept an `unknown` value', () => {
            const input: unknown = failure<number>(error('Failure'));

            // @ts-expect-error -- TS2345: Argument of type 'unknown' is not assignable.
            expect(isFailure<string>(input)).toBe(true);
        });
    });

    describe('when given a union with a type that does not declare the content type', () => {
        it('does not claim the content type for a type parameter', () => {
            const input = failure<number>(error('Failure'));

            expect(stringFailure(input)).toBe(input);
            expect(stringFailure(0)).toBeNull();
        });

        it('does not claim the content type for an `object`', () => {
            // eslint-disable-next-line @typescript-eslint/no-restricted-types -- tests the `object` type
            const input: (Result<string> | object)[] = [failure<number>(error('Failure'))];
            // @ts-expect-error -- TS2322: The content type of the `object` is unknown.
            const output: Failure<string>[] = input.filter(value => isFailure(value));

            expect(output).toStrictEqual(input);
        });
    });

    describe('when given a union of different types and a primitive type', () => {
        it('keeps each content type', () => {
            const input: (Failure<number> | Failure<string> | boolean)[] = [
                failure<number>(error('Failure')),
                failure<string>(error('Failure')),
                true,
            ];
            const output: (Failure<number> | Failure<string>)[] = input.filter(value => isFailure(value));

            expect(output).toStrictEqual([failure<number>(error('Failure')), failure<string>(error('Failure'))]);
        });
    });

    describe('when given a union of a `Success` and a `Failure` of an `Error`', () => {
        it('narrows to one type in each branch', () => {
            const input: (Success<Error> | Failure<Error>)[] = [
                success<Error>(error('Success')),
                failure<Error>(error('Failure')),
            ];
            const output: Failure<Error>[] = input.filter(value => isFailure(value));
            const rest: (Success<Error> | null)[] = input.map(unlessIsFailure);

            expect(output).toStrictEqual([input[1]]);
            expect(rest).toStrictEqual([input[0], null]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type of the object', () => {
            const input = Object.assign(failure<number>(error('Failure')), { tag: 'id' });

            expect(taggedFailure(input)).toBe(input);
            expect(taggedFailure({ tag: 'id' })).toBeNull();
        });
    });

    describe('when the input type is a union with a type parameter', () => {
        it('gives access to the content as an unknown value', () => {
            expect(contentOfFailure(failure<number>(error('Failure')))).toBe('Failure');
            expect(contentOfFailure('other')).toBeNull();
        });
    });
});

/**
 * Uses a given `input` after the {@linkcode isNotFailure} check, so TSC must not narrow it to `never`.
 */
function incrementedFailure(input: Result<number>): Result<number> | null {
    if (isNotFailure(input)) {
        return null;
    }
    return input.to(number => number + 1);
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotFailure} check.
 */
function unlessIsNotFailure(input: Success<Error> | Failure<Error>): Failure<Error> | null {
    return isNotFailure(input) ? null : input;
}

/**
 * Returns a given `input`, unless it passes the {@linkcode isNotFailure} check.
 * TSC must not assume that the content type of a {@linkcode Tagged} value is a `string`.
 */
function taggedUnlessNotFailure(input: Result<string> | Tagged): Result<string> | null {
    // @ts-expect-error -- TS2322: The content type of a `Tagged` value is unknown.
    return isNotFailure(input) ? null : input;
}

function textIsNotFailure(input: Result<number>): Success<string> | null {
    return isNotFailure(input) ? input.to(String) : null;
}

function neverUnlessNotFailure(input: unknown): null {
    if (isNotFailure(input)) {
        // @ts-expect-error -- TS2322: the input can have any type except a `Failure`.
        const unreachable: never = input;
        return unreachable;
    }
    return null;
}

function primitiveNotFailure(input: Failure<number> | string): string | null {
    return isNotFailure(input) ? input : null;
}

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- tests a type parameter
function genericNotFailure<T>(input: T | string): string | null {
    // @ts-expect-error -- TS2322: the input can have the type `T`.
    return isNotFailure(input) ? input : null;
}

function tagOfNotFailure(input: Failure<number> | Tagged): string | null {
    return isNotFailure(input) ? input.tag : null;
}

function otherThanNotFailure<T, U>(input: Failure<T> | Failure<U>): Failure<T> | Failure<U> | null {
    return isNotFailure(input) ? null : input;
}

function genericSuccess<T>(input: Failure<T> | Success<T>): Success<T> | null {
    return isNotFailure(input) ? input : null;
}

describe(isNotFailure, () => {
    describe('when the input is a union of a `Failure` and a `Success` of a type parameter', () => {
        it('narrows the input to a `Success`', () => {
            const input = success(1);

            expect(genericSuccess(input)).toBe(input);
            expect(genericSuccess(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when the type of the input is `unknown`', () => {
        it('does not narrow the input to `never` in the true branch', () => {
            expect(neverUnlessNotFailure('other')).toBe('other');
            expect(neverUnlessNotFailure(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when the input is a union of a `Failure` and another type', () => {
        it('excludes only the `Failure` from the type', () => {
            expect(primitiveNotFailure('other')).toBe('other');
            expect(primitiveNotFailure(failure(new Error('Failure')))).toBeNull();
            expect(tagOfNotFailure({ tag: 'a' })).toBe('a');
            expect(tagOfNotFailure(failure(new Error('Failure')))).toBeNull();
        });

        it('keeps a type parameter', () => {
            expect(genericNotFailure(1)).toBe(1);
            expect(genericNotFailure(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when the input is a union of `Failure` types with different type parameters', () => {
        it('keeps each type in the false branch', () => {
            const input = failure(new Error('Failure'));

            expect(otherThanNotFailure(input)).toBe(input);
        });
    });

    describe('when a method of the narrowed value is called', () => {
        it('returns a `Success`', () => {
            expect(textIsNotFailure(success(1))).toStrictEqual(success('1'));
            expect(textIsNotFailure(failure(new Error('Failure')))).toBeNull();
        });
    });

    describe('when the input can still be a `Result`', () => {
        it('does not narrow the input to `never`', () => {
            const input = success(0);

            expect(onlySuccess(input)).toBe(input);
        });
    });

    describe('when a given `value` is not a `Failure`', () => {
        it('returns true', () => {
            expect(isNotFailure(error('Failure'))).toBe(true);
            expect(isNotFailure(success(0))).toBe(true);
        });
    });

    describe('when a given `value` is a `Failure`', () => {
        it('returns false', () => {
            expect(isNotFailure(failure(error('Failure')))).toBe(false);
        });
    });

    describe('when given a value of a known type', () => {
        it('narrows a `Result` to a `Success` and keeps its content type', () => {
            const input: Result<number>[] = [failure<number>(error('Failure')), success(0)];
            const output: Success<number>[] = input.filter(isNotFailure);

            expect(output).toStrictEqual([success(0)]);
        });

        it('does not exclude a `Failure` from a `Result` in the false branch', () => {
            expect(incrementedFailure(failure<number>(error('Failure'))))
                .toStrictEqual(failure<number>(error('Failure')));
            expect(incrementedFailure(success(0))).toBeNull();
        });

        it('excludes only a `Failure` from a union with other types', () => {
            const input: (Failure<number> | string)[] = [failure<number>(error('Failure')), '0'];
            const output: string[] = input.filter(value => isNotFailure(value));

            expect(output).toStrictEqual(['0']);
        });
    });

    describe('when given a union of a `Success` and a `Failure` of an `Error`', () => {
        it('narrows to one type in each branch', () => {
            const input: (Success<Error> | Failure<Error>)[] = [
                success<Error>(error('Success')),
                failure<Error>(error('Failure')),
            ];
            const output: Success<Error>[] = input.filter(value => isNotFailure(value));
            const rest: (Failure<Error> | null)[] = input.map(unlessIsNotFailure);

            expect(output).toStrictEqual([input[0]]);
            expect(rest).toStrictEqual([null, input[1]]);
        });
    });

    describe('when given a union with another object type', () => {
        it('does not claim the content type in the false branch', () => {
            const input = Object.assign(failure<number>(error('Failure')), { tag: 'id' });

            expect(taggedUnlessNotFailure(input)).toBe(input);
            expect(taggedUnlessNotFailure({ tag: 'id' })).toBeNull();
        });
    });
});

describe(Failure, () => {
    const input = failure<number>(error('Failure'));

    describe('onto', () => {
        it('ignores a given `flatMap` callback and returns itself', () => {
            const output: Failure<string> = input.onto(resultDecimal);

            expect(output).toBe(input);
        });
    });

    describe('to', () => {
        describe('to(mapValue)', () => {
            it('ignores a given `mapValue` callback and returns itself', () => {
                const output: Failure<string> = input.to(strictNumberOutput);

                expect(output).toBe(input);
            });
        });

        describe('to(mapValue, mapError)', () => {
            it('applies a given `mapError` callback and returns its result wrapped into a Failure', () => {
                const output: Failure<string> = input.to(strictNumberOutput, chained('Exceptional Failure'));

                expect(output).toStrictEqual(failure(causedBy(input.value, 'Exceptional Failure')));
            });
        });

        describe('to(maps)', () => {
            it('applies the second callback of a given maps pair to the Failure.value and returns a Failure', () => {
                const output: Failure<string> = input.to([strictNumberOutput, chained('Exceptional Failure')]);

                expect(output).toStrictEqual(failure(causedBy(input.value, 'Exceptional Failure')));
            });
        });
    });

    describe('into', () => {
        describe('into(reduceValue, reduceError)', () => {
            it('returns the result of a given `reduceError` callback applied to the Failure.value', () => {
                expect(input.into(strictNumberOutput, strictErrorOutput)).toBe('Failure');
            });

            describe('when the instance is typed as a `Result`', () => {
                it('requires a `reduceError`', () => {
                    const input: Result<number> = failure<number>(error('Failure'));

                    // @ts-expect-error -- TS2345: Argument is not assignable to type 'BiFoldResult<number>'.
                    expect(() => input.into(strictNumberOutput)).toThrow('Value is undefined');
                });
            });
        });

        describe('into(fold)', () => {
            it('returns the result of the second callback of the `fold` pair applied to the Failure.value', () => {
                expect(input.into([strictNumberOutput, strictErrorOutput])).toBe('Failure');
            });
        });
    });

    describe('that', () => {
        it('returns itself', () => {
            expect(input.that(isGreaterThan(0), error('Is not greater than 0'))).toBe(input);
            expect(input.that(isGreaterThan(0), 'Is not greater than 0')).toBe(input);
        });

        it('does not call a given `filter` and does not evaluate a lazy error', () => {
            expect(input.that(panic('Never'), panic('Never'))).toBe(input);
        });
    });

    describe('which', () => {
        const input: Failure<number | null> = failure(error('Failure'));

        describe('when given an Error fallback', () => {
            const output: Failure<number> = input.which(isNotNull, error('Value is null'));

            it('returns itself', () => {
                expect(output).toBe(input);
            });
        });

        describe('when given an error message fallback', () => {
            const output: Failure<number> = input.which(isNotNull, 'Value is null');

            it('returns itself', () => {
                expect(output).toBe(input);
            });
        });

        describe('when given a lazy error', () => {
            it('does not evaluate the error and returns itself', () => {
                expect(input.which(isNotNull, panic('Never'))).toBe(input);
            });
        });
    });

    describe('when', () => {
        const input: Failure<number> = failure(error('Failure'));

        describe('when condition is true', () => {
            describe('when given an error', () => {
                const output: Failure<number> = input.when(true, error('Never'));

                it('returns itself', () => {
                    expect(output).toBe(input);
                });
            });

            describe('when given a message', () => {
                const output: Failure<number> = input.when(true, 'Never');

                it('returns itself', () => {
                    expect(output).toBe(input);
                });
            });
        });

        describe('when condition is false', () => {
            describe('when given an error', () => {
                const output: Failure<number> = input.when(false, error('Never'));

                it('returns itself', () => {
                    expect(output).toBe(input);
                });
            });

            describe('when given a message', () => {
                const output: Failure<number> = input.when(false, 'Never');

                it('returns itself', () => {
                    expect(output).toBe(input);
                });
            });
        });

        describe('when condition and error are lazy', () => {
            it('does not evaluate the condition and the error and returns itself', () => {
                expect(input.when(panic('Never'), panic('Never'))).toBe(input);
            });
        });
    });

    describe('otherwise', () => {
        const input: Failure<number> = failure(error('Failure'));

        describe('when a given callback returns value', () => {
            const output: Success<number> = input.otherwise(() => 0);

            it('returns a Success with the result of the given callback', () => {
                expect(output).toStrictEqual(success(0));
            });

            it('passes the Failure.value to the given callback', () => {
                expect(failure<Error>(input.value).otherwise(same).value).toBe(input.value);
            });
        });

        describe('when a given callback throws an error', () => {
            it('throws an error', () => {
                expect(() => input.otherwise(panic('Rethrow Failure')))
                    .toThrow(causedBy(error('Failure'), 'Rethrow Failure'));
            });
        });
    });

    describe('or', () => {
        const input: Failure<number> = failure(error('Failure'));

        describe('when a given callback returns value', () => {
            const output: number = input.or(() => 0);

            it('returns the result of the given callback', () => {
                expect(output).toBe(0);
            });

            it('passes the Failure.value to the given callback', () => {
                expect(failure<Error>(input.value).or(same)).toBe(input.value);
            });
        });

        describe('when given a callback that throws an error', () => {
            it('throws an error', () => {
                expect(() => input.or(panic('Rethrow Failure')))
                    .toThrow(causedBy(error('Failure'), 'Rethrow Failure'));
            });
        });
    });

    describe('through', () => {
        describe('through(valueProcedure, errorProcedure)', () => {
            it('executes a given `errorProcedure`, ignores a `valueProcedure`, and returns itself', () => {
                const values: number[] = [];
                const errors: string[] = [];
                const input = failure<number>(error('Failure'));
                const output: Failure<number> = input.through(appendTo(values), (error): void => {
                    errors.push(error.message);
                });

                expect(output).toBe(input);
                expect(values).toStrictEqual([]);
                expect(errors).toStrictEqual(['Failure']);
            });

            describe('when the instance is typed as a `Result`', () => {
                it('requires an `errorProcedure`', () => {
                    const values: number[] = [];
                    const input: Result<number> = failure<number>(error('Failure'));

                    // @ts-expect-error -- TS2345: Argument is not assignable to type 'BiVoidResult<number>'.
                    expect(() => input.through(appendTo(values))).toThrow('Value is undefined');
                    expect(values).toStrictEqual([]);
                });
            });
        });

        describe('through(procedures)', () => {
            it('executes the second callback in a given `procedures` pair and returns itself', () => {
                const values: number[] = [];
                const errors: string[] = [];
                const input = failure<number>(error('Failure'));
                const output: Failure<number> = input.through([
                    appendTo(values),
                    (error: Error): void => {
                        errors.push(error.message);
                    },
                ]);

                expect(output).toBe(input);
                expect(values).toStrictEqual([]);
                expect(errors).toStrictEqual(['Failure']);
            });
        });
    });
});

/**
 * A return type that a consumer declares with the exported {@linkcode AsFailure} type.
 */
function declaredFailure(input: Failure<number> | string): AsFailure<Failure<number> | string> | null {
    return isFailure(input) ? input : null;
}

/**
 * A return type that a consumer declares with the exported {@linkcode AsNotFailure} type.
 */
function declaredNotFailure(input: Failure<number> | string): AsNotFailure<Failure<number> | string> | null {
    return isNotFailure(input) ? input : null;
}

describe('type AsFailure', () => {
    it('is the type of a value that passes the `isFailure()` guard', () => {
        const value: Failure<number> = failure<number>(error('Failure'));
        const output: Failure<number> | null = declaredFailure(value);

        expect(output).toBe(value);
        expect(declaredFailure('a')).toBeNull();
    });
});

describe('type AsNotFailure', () => {
    it('is the type of a value that passes the `isNotFailure()` guard', () => {
        const output: string | null = declaredNotFailure('a');

        expect(output).toBe('a');
        expect(declaredNotFailure(failure<number>(error('Failure')))).toBeNull();
    });
});
