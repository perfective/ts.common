import { runInNewContext } from 'node:vm';

import { describe, expect, it } from '@jest/globals';

import { error } from '../error/error';
import { rangeError } from '../error/range-error';
import { referenceError } from '../error/reference-error';
import { typeError } from '../error/type-error';
import { Exception, exception } from '../exception/exception';

import { panic, rethrows, throws } from './panic';

/**
 * Returns the error that a given `callback` throws.
 */
function thrown(callback: () => never): unknown {
    try {
        return callback();
    }
    catch (error: unknown) {
        return error;
    }
}

/**
 * Creates an {@linkcode Error} of another realm, which is not an instance of the `Error` of this realm.
 */
function foreignError(): Error {
    return runInNewContext('new Error("Foreign")') as Error;
}

describe(throws, () => {
    describe('throws(String)', () => {
        it('throws an Exception with the given message', () => {
            expect(() => throws('Failure'))
                .toThrow(exception('Failure'));
        });
    });

    describe('throws(String, ExceptionTokens)', () => {
        it('throws an Exception with the given message template and tokens', () => {
            expect(() => throws('Failed to load user {{id}}', {
                id: '42',
            })).toThrow('Failed to load user `42`');
        });
    });

    describe('throws(String, ExceptionTokens, ExceptionContext)', () => {
        it('throws an Exception with the given message template and tokens and given context', () => {
            const output = thrown(() => throws('Failed to load user {{id}}', {
                id: '42',
            }, {
                id: 42,
            })) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Failed to load user `42`');
            expect(output.tokens).toStrictEqual({ id: '42' });
            expect(output.context).toStrictEqual({ id: 42 });
            expect(output.previous).toBeNull();
        });
    });

    describe('throws(Error)', () => {
        it('throws a given error', () => {
            expect(() => throws(typeError('Error')))
                .toThrow(TypeError);
        });

        it('throws a given error of another realm', () => {
            const input = foreignError();

            expect(input).not.toBeInstanceOf(Error);
            expect(thrown(() => throws(input))).toBe(input);
        });
    });

    describe('throws(Nullary<Error>)', () => {
        it('throws an error returned by a given callback', () => {
            expect(() => throws(() => referenceError('Error')))
                .toThrow(ReferenceError);
        });
    });
});

describe(panic, () => {
    describe('panic(String)', () => {
        const input = panic('Failure');
        const cause = error('Previous');

        describe('when `cause` is undefined', () => {
            it('throws an Exception with a message', () => {
                expect(input).toThrow(exception('Failure'));
            });
        });

        describe('when `cause` is defined', () => {
            it('throws an Exception with a message and the previous error', () => {
                const output = thrown(() => input(cause)) as Exception;

                expect(output).toBeInstanceOf(Exception);
                expect(output.message).toBe('Failure');
                expect(output.previous).toBe(cause);
            });
        });

        describe('when `cause` is null', () => {
            const output = thrown(() => input(null)) as Exception;

            it('throws an Exception with a message', () => {
                expect(output).toBeInstanceOf(Exception);
                expect(output.message).toBe('Failure');
            });

            it('sets the caught `null` as the previous error', () => {
                const previous = output.previous as Exception;

                expect(previous).toBeInstanceOf(Exception);
                expect(previous.message).toBe('Caught `null`');
                expect(previous.tokens).toStrictEqual({ error: 'null' });
                expect(previous.context).toStrictEqual({ error: null });
            });
        });
    });

    describe('panic(String, ExceptionTokens)', () => {
        const input = panic('Failed to load user {{id}}', {
            id: '42',
        });

        it('throws an Exception with a tokenized message', () => {
            expect(input).toThrow('Failed to load user `42`');
        });
    });

    describe('panic(String, ExceptionTokens, ExceptionContext)', () => {
        const input = panic('Failed to load user {{id}}', {
            id: '42',
        }, {
            id: 42,
        });

        it('throws an Exception with a tokenized message and context', () => {
            const output = thrown(input) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Failed to load user `42`');
            expect(output.tokens).toStrictEqual({ id: '42' });
            expect(output.context).toStrictEqual({ id: 42 });
            expect(output.previous).toBeNull();
        });
    });

    describe('panic(Error)', () => {
        const output = typeError('Error');

        it('throws a given error', () => {
            expect(thrown(panic(output))).toBe(output);
        });

        it('ignores a defined `cause`', () => {
            expect(thrown(() => panic(output)(error('Previous')))).toBe(output);
        });

        it('throws a given error of another realm', () => {
            const foreign = foreignError();

            expect(thrown(panic(foreign))).toBe(foreign);
        });
    });

    describe('panic(Function)', () => {
        const output = rangeError('Error');

        it('throws an error created by a given function', () => {
            expect(thrown(panic(() => output))).toBe(output);
        });

        it('ignores a defined `cause`', () => {
            expect(thrown(() => panic(() => output)(error('Previous')))).toBe(output);
        });
    });
});

describe(rethrows, () => {
    const previous = rangeError('Invalid code point -1');

    describe('rethrows(Error, String)', () => {
        it('throws an Exception with given previous error and message', () => {
            const output = thrown(() => rethrows(previous, 'Failed to process input')) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Failed to process input');
            expect(output.previous).toBe(previous);
        });
    });

    describe('rethrows(Error, String, ExceptionTokens)', () => {
        it('throws an Exception with given previous error and tokenized message', () => {
            expect(() => rethrows(
                previous,
                'Failed to process input {{value}}',
                {
                    value: '-1',
                },
            )).toThrow('Failed to process input `-1`');
        });
    });

    describe('rethrows(Error, String, ExceptionTokens, ExceptionContext)', () => {
        it('throws an Exception with given previous error, tokenized message and context', () => {
            const output = thrown(() => rethrows(
                previous,
                'Failed to process input {{value}}',
                {
                    value: '-1',
                },
                {
                    value: -1,
                },
            )) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Failed to process input `-1`');
            expect(output.tokens).toStrictEqual({ value: '-1' });
            expect(output.context).toStrictEqual({ value: -1 });
            expect(output.previous).toBe(previous);
        });
    });
});
