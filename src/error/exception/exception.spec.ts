import { describe, expect, it } from '@jest/globals';

import { error } from '../error/error';
import { rangeError } from '../error/range-error';
import { syntaxError } from '../error/syntax-error';
import { typeError } from '../error/type-error';

import {
    caughtError,
    causedBy,
    chained,
    chainStack,
    Exception,
    exception,
    fault,
    isException,
    isNotException,
    typeException,
    unchained,
    valueOutput,
} from './exception';

describe(exception, () => {
    describe('exception(message)', () => {
        const error: Exception = exception('User not found');

        it('creates an instance of an Exception', () => {
            expect(error).toBeInstanceOf(Exception);
            expect(error.name).toBe('Exception');
        });

        it('has message that matches a given template', () => {
            expect(error.message).toBe('User not found');
        });

        it('has a given template', () => {
            expect(error.template).toBe('User not found');
        });

        it('has empty tokens', () => {
            expect(error.tokens).toStrictEqual({});
        });

        it('has empty context', () => {
            expect(error.context).toStrictEqual({});
        });

        it('has no previous error', () => {
            expect(error.previous).toBeNull();
        });

        it('provides an error stack', () => {
            expect(error.stack).toBeDefined();
        });

        describe('toString()', () => {
            it('returns error name and message', () => {
                expect(error.toString()).toBe('Exception: User not found');
            });
        });
    });

    describe('exception(message, tokens)', () => {
        const error: Exception = exception('User {{id}} not found', {
            id: '42',
        });

        it('has message with given tokens inlined into a given template', () => {
            expect(error.message).toBe('User `42` not found');
        });

        it('has given tokens', () => {
            expect(error.tokens).toStrictEqual({
                id: '42',
            });
        });

        it('has empty context', () => {
            expect(error.context).toStrictEqual({});
        });

        describe('toString()', () => {
            it('returns error name and tokenized message', () => {
                expect(error.toString()).toBe('Exception: User `42` not found');
            });
        });
    });

    describe('exception(message, tokens, context)', () => {
        const error: Exception = exception('User {{id}} not found', {
            id: '42',
        }, {
            user: {
                id: 42,
            },
        });

        it('has given context', () => {
            expect(error.context).toStrictEqual({
                user: {
                    id: 42,
                },
            });
        });

        describe('toString()', () => {
            it('returns error name and tokenized message without context', () => {
                expect(error.toString()).toBe('Exception: User `42` not found');
            });
        });
    });
});

describe(typeException, () => {
    const exception: Exception = typeException('id', 'string', 'number');

    it('creates an instance of Exception', () => {
        expect(exception).toBeInstanceOf(Exception);
        expect(exception.name).toBe('Exception');
    });

    it('has a properly formatted message', () => {
        const errorMessage = '`id` must be `string`, but was `number`';

        expect(exception.message).toBe(errorMessage);
    });

    it('does not replace the tokens in a given name', () => {
        expect(typeException('{{actual}}', 'number', 'NaN').message)
            .toBe('`{{actual}}` must be `number`, but was `NaN`');
    });

    it('has the correct template', () => {
        const template = '{{name}} must be {{expected}}, but was {{actual}}';

        expect(exception.template).toBe(template);
    });

    it('has correct tokens', () => {
        expect(exception.tokens).toStrictEqual({
            name: 'id',
            expected: 'string',
            actual: 'number',
        });
    });

    it('has correct context', () => {
        expect(exception.context).toStrictEqual({});
    });

    it('does not have a previous error', () => {
        expect(exception.previous).toBeNull();
    });
});

describe(chained, () => {
    const previous = error('Previous');

    describe('chained(message)', () => {
        const chainedCausedBy = chained('Exception {{code}}');
        const output = chainedCausedBy(previous);

        it('creates an instance of Exception', () => {
            expect(output).toBeInstanceOf(Exception);
            expect(output.name).toBe('Exception');
        });

        it('has a given template as a message', () => {
            expect(output.message).toBe('Exception {{code}}');
        });

        it('has a given template', () => {
            expect(output.template).toBe('Exception {{code}}');
        });

        it('has empty tokens', () => {
            expect(output.tokens).toStrictEqual({});
        });

        it('has empty context by default', () => {
            expect(output.context).toStrictEqual({});
        });

        it('has previous error', () => {
            expect(output.previous).toBe(previous);
        });
    });

    describe('chained(message, tokens)', () => {
        const chainedCausedBy = chained('Exception {{code}}', {
            code: '0',
        });
        const output = chainedCausedBy(previous);

        it('has message with a given template and inlined tokens', () => {
            expect(output.message).toBe('Exception `0`');
        });

        it('has given tokens', () => {
            expect(output.tokens).toStrictEqual({
                code: '0',
            });
        });
    });

    describe('chained(message, tokens, context)', () => {
        const chainedCausedBy = chained('Exception {{code}}', {
            code: '0',
        }, {
            context: 'spec',
        });
        const output = chainedCausedBy(previous);

        it('has given context', () => {
            expect(output.context).toStrictEqual({
                context: 'spec',
            });
        });
    });
});

describe(causedBy, () => {
    const cause = error('Resource not found');

    describe('causedBy(previous, message)', () => {
        const output: Exception = causedBy(cause, 'API request failed');

        it('creates an instance of an Exception', () => {
            expect(output).toBeInstanceOf(Exception);
            expect(output.name).toBe('Exception');
        });

        it('has a message from a given template', () => {
            expect(output.message).toBe('API request failed');
        });

        it('has a given template', () => {
            expect(output.template).toBe('API request failed');
        });

        it('has empty tokens', () => {
            expect(output.tokens).toStrictEqual({});
        });

        it('has empty context', () => {
            expect(output.context).toStrictEqual({});
        });

        it('has a given previous error', () => {
            expect(output.previous).toBe(cause);
        });

        it('provides an error stack', () => {
            expect(output.stack).toBeDefined();
        });

        describe('toString()', () => {
            const chain = causedBy(output, 'Internal Server Error');

            it('returns messages for all chained errors', () => {
                expect(output.toString()).toStrictEqual([
                    'Exception: API request failed',
                    '\t- Error: Resource not found',
                ].join('\n'));
                expect(chain.toString())
                    .toStrictEqual([
                        'Exception: Internal Server Error',
                        '\t- Exception: API request failed',
                        '\t- Error: Resource not found',
                    ].join('\n'));
            });
        });
    });

    describe('causedBy(previous, message, tokens)', () => {
        const output: Exception = causedBy(cause, '{{api}} request failed', {
            api: 'User API',
        }, {
            user: {
                id: '42',
            },
        });

        it('has a message with inlined tokens into a given template', () => {
            expect(output.message).toBe('`User API` request failed');
        });

        it('has a given template', () => {
            expect(output.template).toBe('{{api}} request failed');
        });

        it('has given tokens', () => {
            expect(output.tokens).toStrictEqual({
                api: 'User API',
            });
        });
    });

    describe('causedBy(previous, message, tokens, context)', () => {
        const output: Exception = causedBy(cause, '{{api}} request failed', {
            api: 'User API',
        }, {
            user: {
                id: 42,
            },
        });

        it('has given context', () => {
            expect(output.context).toStrictEqual({
                user: {
                    id: 42,
                },
            });
        });
    });
});

describe(caughtError, () => {
    describe('when given an Error', () => {
        it('returns the given Error as is', () => {
            const input = typeError('Type error');

            expect(caughtError(input)).toBe(input);
        });
    });

    describe('when given a value that can be coerced to a string', () => {
        it('returns an Exception with the value in the message and the context', () => {
            const output = caughtError(42) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Caught `42`');
            expect(output.tokens).toStrictEqual({ error: '42' });
            expect(output.context).toStrictEqual({ error: 42 });
        });
    });

    describe('when given a value that cannot be coerced to a string', () => {
        it('returns an Exception with the Object.prototype.toString() output and the original value', () => {
            const input: unknown = Object.create(null);
            const output = caughtError(input) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Caught `[object Object]`');
            expect(output.context).toStrictEqual({ error: input });
        });
    });

    describe('when given a revoked Proxy', () => {
        it('returns an Exception with the typeof the value and the original value', () => {
            const { proxy, revoke } = Proxy.revocable({}, {});
            revoke();
            const output = caughtError(proxy) as Exception;

            expect(output).toBeInstanceOf(Exception);
            expect(output.message).toBe('Caught `object`');
            expect(output.context['error']).toBe(proxy);
        });
    });
});

describe(valueOutput, () => {
    describe('when a given value can be coerced to a string', () => {
        it('returns the String() output', () => {
            expect(valueOutput(0)).toBe('0');
            expect(valueOutput(null)).toBe('null');
            expect(valueOutput(Symbol('symbol'))).toBe('Symbol(symbol)');
        });
    });

    describe('when String() throws for a given value', () => {
        it('returns the Object.prototype.toString() output', () => {
            expect(valueOutput(Object.create(null))).toBe('[object Object]');
            expect(valueOutput({
                toString: (): never => {
                    throw new TypeError('Failed');
                },
            })).toBe('[object Object]');
        });
    });

    describe('when String() and Object.prototype.toString() throw for a given value', () => {
        it('returns the typeof of the value', () => {
            const proxy = Proxy.revocable({}, {});
            proxy.revoke();

            expect(valueOutput(proxy.proxy)).toBe('object');
        });
    });
});

describe(isException, () => {
    describe('when a given value is an Exception', () => {
        it('returns true', () => {
            expect(isException(exception('User-defined Exception'))).toBe(true);
        });
    });

    describe('when a given value is not an Exception', () => {
        it('returns false', () => {
            expect(isException(error('Previous'))).toBe(false);
            expect(isException('Previous')).toBe(false);
        });
    });
});

describe(isNotException, () => {
    describe('when a given value is not an Exception', () => {
        it('returns true', () => {
            expect(isNotException(error('Previous'))).toBe(true);
            expect(isNotException('Previous')).toBe(true);
        });
    });

    describe('when a given value is an Exception', () => {
        it('returns false', () => {
            expect(isNotException(exception('User-defined Exception')))
                .toBe(false);
        });
    });
});

describe(chainStack, () => {
    const cause = typeError('"x" is not a function');

    describe('when given an error without a previous error', () => {
        it('returns stack of the given error', () => {
            expect(chainStack(cause))
                .toMatch('TypeError: "x" is not a function\n    at typeError (');
        });
    });

    describe('when given an error with a previous error', () => {
        const output: string = chainStack(causedBy(cause, 'Failed to process input'));

        it('contains the given error stack', () => {
            expect(output).toMatch(/^Exception: Failed to process input\n {4}at causedBy \(/u);
        });

        it('contains the cause error stack', () => {
            expect(output).toMatch('Caused by: TypeError: "x" is not a function\n    at typeError (');
        });
    });
});

describe(fault, () => {
    const cause = syntaxError('missing variable name');

    describe('when given an error without a previous error', () => {
        it('returns the error itself', () => {
            // eslint-disable-next-line jest/no-error-equal -- testing error constructor
            expect(fault(cause)).toStrictEqual(cause);
        });
    });

    describe('when given an error with a previous error', () => {
        const input = causedBy(cause, 'Build failed');

        it('returns the original cause error', () => {
            // eslint-disable-next-line jest/no-error-equal -- testing error constructor
            expect(fault(input)).toStrictEqual(cause);
        });
    });
});

describe(unchained, () => {
    describe('when given an error without previous errors', () => {
        const input = rangeError('The precision is out of range');

        it('returns an array with the error itself for a single error', () => {
            expect(unchained(input))
                .toStrictEqual([input]);
        });
    });

    describe('when given an error with previous error', () => {
        const cause = rangeError('The precision is out of range');
        const input = causedBy(cause, 'Failed to output a float');

        it('returns an array with all the errors in the chain starting from the latest', () => {
            expect(unchained(input)).toStrictEqual([
                exception('Failed to output a float'),
                cause,
            ]);
        });
    });
});
