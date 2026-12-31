import { describe, expect, it } from '@jest/globals';

import { voidable } from './void';

describe('voidable', () => {
    it('returns undefined when value is void', () => {
        // eslint-disable-next-line no-void -- testing void behavior
        expect(voidable(void 0)).toBeUndefined();
    });

    it('returns null when value is null', () => {
        expect(voidable(null)).toBeNull();
    });

    it('returns value when value is not void', () => {
        expect(voidable(Math.PI)).toBe(Math.PI);
    });
});
