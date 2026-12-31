import { describe, expect, it } from '@jest/globals';

import { isNotReferenceError, isReferenceError, referenceError } from './reference-error';

describe(referenceError, () => {
    it('creates a ReferenceError with a given message', () => {
        // eslint-disable-next-line jest/no-error-equal -- testing error constructor
        expect(referenceError('Exception'))
            .toStrictEqual(new ReferenceError('Exception'));
    });
});

describe(isReferenceError, () => {
    describe('when a given value is an ReferenceError', () => {
        it('returns true', () => {
            expect(isReferenceError(new ReferenceError('Error')))
                .toBe(true);
        });
    });

    describe('when a given value is not an ReferenceError', () => {
        it('returns false', () => {
            expect(isReferenceError('ReferenceError'))
                .toBe(false);
            expect(isReferenceError(new Error('Error')))
                .toBe(false);
            expect(isReferenceError(new TypeError('Error')))
                .toBe(false);
        });
    });
});

describe(isNotReferenceError, () => {
    describe('when a given value is not an ReferenceError', () => {
        it('returns true', () => {
            expect(isNotReferenceError('ReferenceError'))
                .toBe(true);
            expect(isNotReferenceError(new Error('Error')))
                .toBe(true);
            expect(isNotReferenceError(new TypeError('Error')))
                .toBe(true);
        });
    });

    describe('when a given value is an ReferenceError', () => {
        it('returns false', () => {
            expect(isNotReferenceError(new ReferenceError('Error')))
                .toBe(false);
        });
    });
});
