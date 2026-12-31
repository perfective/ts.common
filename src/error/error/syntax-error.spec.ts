import { describe, expect, it } from '@jest/globals';

import { isNotSyntaxError, isSyntaxError, syntaxError } from './syntax-error';

describe(syntaxError, () => {
    it('creates a SyntaxError with a given message', () => {
        // eslint-disable-next-line jest/no-error-equal -- testing error constructor
        expect(syntaxError('Exception'))
            .toStrictEqual(new SyntaxError('Exception'));
    });
});

describe(isSyntaxError, () => {
    describe('when a given value is an SyntaxError', () => {
        it('returns true', () => {
            expect(isSyntaxError(new SyntaxError('Error')))
                .toBe(true);
        });
    });

    describe('when a given value is not an SyntaxError', () => {
        it('returns false', () => {
            expect(isSyntaxError('SyntaxError'))
                .toBe(false);
            expect(isSyntaxError(new Error('Error')))
                .toBe(false);
            expect(isSyntaxError(new TypeError('Error')))
                .toBe(false);
        });
    });
});

describe(isNotSyntaxError, () => {
    describe('when a given value is not an SyntaxError', () => {
        it('returns true', () => {
            expect(isNotSyntaxError('SyntaxError'))
                .toBe(true);
            expect(isNotSyntaxError(new Error('Error')))
                .toBe(true);
            expect(isNotSyntaxError(new TypeError('Error')))
                .toBe(true);
        });
    });

    describe('when a given value is an SyntaxError', () => {
        it('returns false', () => {
            expect(isNotSyntaxError(new SyntaxError('Error')))
                .toBe(false);
        });
    });
});
