import { describe, expect, it } from '@jest/globals';

import { error } from '../error/error';
import { typeError } from '../error/type-error';
import { causedBy, exception } from '../exception/exception';

import { failure, failureFromError, failureFromException } from './failure';

describe(failure, () => {
    describe('when given an error', () => {
        it('creates a Failure from an Error', () => {
            expect(failure(error('Permission denied to access property "x"')))
                .toStrictEqual({
                    name: 'Error',
                    message: {
                        template: 'Permission denied to access property "x"',
                        tokens: {},
                    },
                    chain: [
                        'Error: Permission denied to access property "x"',
                    ],
                });
            expect(failure(typeError('e.toJSON is not a function')))
                .toStrictEqual({
                    name: 'TypeError',
                    message: {
                        template: 'e.toJSON is not a function',
                        tokens: {},
                    },
                    chain: [
                        'TypeError: e.toJSON is not a function',
                    ],
                });
        });
    });

    describe('when given an Exception', () => {
        it('creates a Failure from an Exception', () => {
            expect(failure(exception('Permission denied to access property {{property}}', {
                property: 'x',
            })))
                .toStrictEqual({
                    name: 'Exception',
                    message: {
                        template: 'Permission denied to access property {{property}}',
                        tokens: {
                            property: 'x',
                        },
                    },
                    chain: [
                        'Exception: Permission denied to access property `x`',
                    ],
                });
            expect(failure(exception('{{value}} is not a function', {
                value: 'e.toJSON',
            }))).toStrictEqual({
                name: 'Exception',
                message: {
                    template: '{{value}} is not a function',
                    tokens: {
                        value: 'e.toJSON',
                    },
                },
                chain: [
                    'Exception: `e.toJSON` is not a function',
                ],
            });
        });

        it('unchains the list of previous errors as causes list', () => {
            expect(failure(
                causedBy(
                    causedBy(
                        error('Permission denied to access property "x"'),
                        'Failed to add HTTP Header {{header}}',
                        {
                            header: 'x',
                        },
                    ),
                    'Failed to create an HTTP request',
                ),
            )).toStrictEqual({
                name: 'Exception',
                message: {
                    template: 'Failed to create an HTTP request',
                    tokens: {},
                },
                chain: [
                    'Exception: Failed to create an HTTP request',
                    'Exception: Failed to add HTTP Header `x`',
                    'Error: Permission denied to access property "x"',
                ],
            });
        });
    });
});

describe(failureFromError, () => {
    it('uses the error message as the template and has only the error in the chain', () => {
        expect(failureFromError(typeError('Invalid {{type}}')))
            .toStrictEqual({
                name: 'TypeError',
                message: {
                    template: 'Invalid {{type}}',
                    tokens: {},
                },
                chain: [
                    'TypeError: Invalid {{type}}',
                ],
            });
    });
});

describe(failureFromException, () => {
    it('keeps the template and the tokens, and has the previous errors in the chain', () => {
        const input = causedBy(typeError('Invalid type'), 'Failed to load {{name}}', {
            name: 'user',
        });

        expect(failureFromException(input))
            .toStrictEqual({
                name: 'Exception',
                message: {
                    template: 'Failed to load {{name}}',
                    tokens: {
                        name: 'user',
                    },
                },
                chain: [
                    'Exception: Failed to load `user`',
                    'TypeError: Invalid type',
                ],
            });
    });
});
