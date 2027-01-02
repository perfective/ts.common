import { describe, expect, it } from '@jest/globals';

import { isNotMaybe, just, Maybe } from '../../maybe/maybe/maybe';

import { WithoutMarker } from './without';

interface Tagged {
    readonly tag: string;
}

/**
 * A return type that a consumer declares with the exported {@linkcode WithoutMarker} type.
 */
function declaredMarker(input: Maybe<number> | Tagged): WithoutMarker<'Just' | 'Nothing'> | null {
    return isNotMaybe(input) ? input : null;
}

describe('type WithoutMarker', () => {
    it('marks an object type that passes the `isNotMaybe()` guard', () => {
        const input: Tagged = { tag: 'a' };

        expect(declaredMarker(input)).toBe(input);
        expect(declaredMarker(just(1))).toBeNull();
    });

    it('is not the type of an object that did not pass a guard', () => {
        const input: Tagged = { tag: 'a' };
        // @ts-expect-error -- TS2741: The marker property is missing in type 'Tagged'.
        // eslint-disable-next-line @typescript-eslint/no-unsafe-class-instance-assignment -- TSC rejects it
        const output: WithoutMarker<'Just' | 'Nothing'> = input;

        expect(output).toBe(input);
    });
});
