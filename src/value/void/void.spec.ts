import { describe, expect, it } from '@jest/globals';

import { voidable } from './void';

describe(voidable, () => {
    describe('when the value is void', () => {
        it('returns undefined', () => {
            // eslint-disable-next-line no-void -- testing void behavior
            expect(voidable(void 0)).toBeUndefined();
        });
    });

    describe('when the value is null', () => {
        it('returns null', () => {
            expect(voidable(null)).toBeNull();
        });
    });

    describe('when the value is not void', () => {
        it('returns value', () => {
            expect(voidable(Math.PI)).toBe(Math.PI);
        });
    });
});
