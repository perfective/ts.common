import { describe, expect, it } from '@jest/globals';

import { WithoutMarker } from '../..';
import { WithoutMarker as WithoutMarkerOfArray } from '../../array';
import { WithoutMarker as WithoutMarkerOfMatch } from '../../match';
import { WithoutMarker as WithoutMarkerOfMaybe } from '../../maybe';
import { isNotMaybe, just, Maybe } from '../../maybe/maybe/maybe';
import { WithoutMarker as WithoutMarkerOfResult } from '../../result';

interface Tagged {
    readonly tag: string;
}

/**
 * The marker type of each entry point that exports a container type guard.
 * TSC can use the type in a generated declaration only when the entry point exports it.
 */
type ExportedMarkers = [
    WithoutMarker<'Just' | 'Nothing'>,
    WithoutMarkerOfArray<'Just' | 'Nothing'>,
    WithoutMarkerOfMatch<'Just' | 'Nothing'>,
    WithoutMarkerOfMaybe<'Just' | 'Nothing'>,
    WithoutMarkerOfResult<'Just' | 'Nothing'>,
];

function markers(input: Maybe<number> | Tagged): ExportedMarkers | null {
    return isNotMaybe(input) ? [input, input, input, input, input] : null;
}

describe('WithoutMarker', () => {
    it('is the same type in each entry point with the container type guards', () => {
        const input: Tagged = { tag: 'a' };

        expect(markers(input)).toStrictEqual([input, input, input, input, input]);
        expect(markers(just(1))).toBeNull();
    });
});
