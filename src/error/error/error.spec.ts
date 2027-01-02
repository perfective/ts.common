import { describe, expect, it } from '@jest/globals';

import { ExcludeError, ExtractError } from '..';

import { error, errorOutput, isError, isNotError, stack } from './error';

describe(error, () => {
    it('creates an Error with a given message', () => {
        // eslint-disable-next-line jest/no-error-equal -- testing error constructor
        expect(error('Exception'))
            .toStrictEqual(new Error('Exception'));
    });
});

/**
 * Creates a `Proxy` that throws on each operation.
 */
function revokedProxy(): unknown {
    const { proxy, revoke } = Proxy.revocable({}, {});
    revoke();
    return proxy;
}

describe(isError, () => {
    describe('when a given value is an Error', () => {
        it('returns true', () => {
            expect(isError(error('Error')))
                .toBe(true);
            expect(isError(new TypeError('Error')))
                .toBe(true);
        });
    });

    describe('when a given value is not an Error', () => {
        it('returns false', () => {
            expect(isError('Error'))
                .toBe(false);
        });
    });

    describe('when the prototype of a given value cannot be read', () => {
        it('returns false', () => {
            expect(isError(revokedProxy()))
                .toBe(false);
        });
    });
});

describe(isNotError, () => {
    describe('when a given value is not an Error', () => {
        describe('when the value is not an Error', () => {
            it('returns true', () => {
                expect(isNotError('Error'))
                    .toBe(true);
            });
        });
    });

    describe('when the prototype of a given value cannot be read', () => {
        it('returns true', () => {
            expect(isNotError(revokedProxy()))
                .toBe(true);
        });
    });

    describe('when a given value is an Error', () => {
        describe('when the value is an Error', () => {
            it('returns false', () => {
                expect(isNotError(error('Error')))
                    .toBe(false);
                expect(isNotError(new TypeError('Error')))
                    .toBe(false);
            });
        });
    });
});

/**
 * Creates an {@linkcode Error} with an empty name, to test the output without the name.
 */
function unnamedError(message?: string): Error {
    // eslint-disable-next-line unicorn/no-error-property-assignment -- testing an empty name
    return Object.assign(new Error(message), { name: '' });
}

describe(errorOutput, () => {
    describe('when a given error has no message', () => {
        it('returns only the error name', () => {
        // eslint-disable-next-line unicorn/error-message -- testing undefined message
            expect(errorOutput(new ReferenceError()))
                .toBe('ReferenceError');
        });
    });

    describe('when a given error has message', () => {
        it('returns human-readable string matching Error.toString() on Node.js', () => {
            expect(errorOutput(error('Failure!')))
                .toBe('Error: Failure!');
            expect(errorOutput(new TypeError('Invalid type')))
                .toBe('TypeError: Invalid type');
        });

        it('keeps a message that ends with the ": " separator', () => {
            const output = new Error('Expected: ');

            expect(errorOutput(output))
                .toBe('Error: Expected: ');
            expect(errorOutput(output))
                .toBe(String(output));
        });
    });

    describe('when a given error has an empty name', () => {
        it('returns only the error message', () => {
            const output = unnamedError('boom');

            expect(errorOutput(output))
                .toBe('boom');
            expect(errorOutput(output))
                .toBe(String(output));
        });
    });

    describe('when a given error has an empty name and no message', () => {
        it('returns an empty string', () => {
            const output = unnamedError();

            expect(errorOutput(output))
                .toBe('');
            expect(errorOutput(output))
                .toBe(String(output));
        });
    });
});

describe(stack, () => {
    describe('when Error.stack property is defined', () => {
        it('returns Error.stack', () => {
            const error: Error = new Error('Stack');

            expect(stack(error))
                .toMatch('Error: Stack\n    at Object.<anonymous>');
        });
    });

    describe('when Error.stack property is empty', () => {
        it('returns an empty string', () => {
            expect(stack(Object.assign(error('Empty Stack'), { stack: '' })))
                .toBe('');
        });
    });

    describe('when Error.stack property is undefined', () => {
        it('returns the message followed by an "at <unknown>" line', () => {
            const error: Error = new Error('No Stack');
            delete error.stack;

            expect(stack(error))
                .toBe('No Stack\n    at <unknown>');
        });
    });
});

/**
 * Has the required properties of an `Error`, so TSC can assign it to an `Error`.
 */
interface NamedMessage {
    name: string;
    message: string;
}

/**
 * A return type that a consumer declares with the exported {@linkcode ExcludeError} type.
 */
function declaredNotError<T>(value: T): ExcludeError<T> | null {
    return isNotError(value) ? value as ExcludeError<T> : null;
}

describe('type ExcludeError', () => {
    it('excludes the `Error` types from a union', () => {
        const output: number | null = declaredNotError<number | Error | TypeError>(1);

        expect(output).toBe(1);
        expect(declaredNotError<number | Error>(error('Failure'))).toBeNull();
    });

    it('keeps a type that does not declare the `stack` property', () => {
        const value: NamedMessage = { name: 'Error', message: 'Error' };
        const output: ExcludeError<NamedMessage | Error> = value;

        expect(output).toBe(value);
    });

    it('keeps a type that declares that the `stack` property is always absent', () => {
        const value: NamedMessage & { stack?: never; } = { name: 'Error', message: 'Error' };
        const output: ExcludeError<(NamedMessage & { stack?: never; }) | Error> = value;

        expect(output).toBe(value);
    });

    it('excludes an object type that has the properties of an `Error`', () => {
        const value: NamedMessage & { stack: string; } = { name: 'Error', message: 'Error', stack: '' };
        // @ts-expect-error -- TS2322: Type 'NamedMessage & { stack: string; }' is not assignable to type 'never'.
        const output: ExcludeError<NamedMessage & { stack: string; }> = value;

        expect(output).toBe(value);
    });
});

describe('type ExtractError', () => {
    it('extracts the `Error` types from a union', () => {
        const value: TypeError = new TypeError('Failure');
        const output: ExtractError<number | TypeError> = value;

        expect(output).toBe(value);
    });

    it('omits a type that declares that the `stack` property is always absent', () => {
        const value: NamedMessage & { stack?: never; } = { name: 'Error', message: 'Error' };
        // @ts-expect-error -- TS2322: Type 'NamedMessage & { stack?: undefined; }' is not assignable to type 'never'.
        const output: ExtractError<NamedMessage & { stack?: never; }> = value;

        expect(output).toBe(value);
    });

    it('omits a type that does not declare the `stack` property', () => {
        const value: NamedMessage = { name: 'Error', message: 'Error' };
        // @ts-expect-error -- TS2322: Type 'NamedMessage' is not assignable to type 'never'.
        const output: ExtractError<NamedMessage | number> = value;

        expect(output).toBe(value);
    });
});
