import { describe, expect, it } from '@jest/globals';

import { error } from '../../error/error/error';

import { fulfilled, promise, rejected, settled } from './promise';

describe(promise, () => {
    describe('when the executor resolves a value', () => {
        it('creates a fulfilled Promise', async () => {
            const output = promise<number>(resolve => {
                resolve(0);
            });

            await expect(output).resolves.toBe(0);
        });
    });

    describe('when the value type is a Promise', () => {
        it('creates a Promise of the settled value', async () => {
            const output: Promise<number> = promise<Promise<number>>(resolve => {
                resolve(fulfilled(0));
            });

            await expect(output).resolves.toBe(0);
        });
    });

    describe('when the executor rejects with a reason', () => {
        it('creates a rejected Promise', async () => {
            const reason = error('Rejected');
            const output = promise<number>((_, reject) => {
                reject(reason);
            });

            await expect(output).rejects.toBe(reason);
        });
    });

    describe('when the executor throws an error', () => {
        it('creates a rejected Promise', async () => {
            const reason = error('Thrown');
            const output = promise<number>(() => {
                throw reason;
            });

            await expect(output).rejects.toBe(reason);
        });
    });
});

describe(fulfilled, () => {
    describe('when given a non-Promise value', () => {
        it('creates a fulfilled Promise', async () => {
            const output: number = await fulfilled(0);

            expect(output).toBe(0);
        });
    });

    describe('when given a Promise value', () => {
        it('creates a fulfilled Promise', async () => {
            const output: number = await fulfilled(Promise.resolve(0));

            expect(output).toBe(0);
        });
    });

    describe('when given a rejected Promise', () => {
        it('creates a rejected Promise', async () => {
            await expect(fulfilled(rejected<number>(error('Failed')))).rejects.toThrow('Failed');
        });
    });
});

describe(rejected, () => {
    describe('when given an Error', () => {
        it('creates a rejected Promise', async () => {
            await expect(rejected(error('Failed'))).rejects.toThrow('Failed');
        });
    });
});

describe(settled, () => {
    describe('settled()', () => {
        describe('when the first callback is called with a value', () => {
            it('creates a fulfilled Promise', async () => {
                const first = settled()[0];
                const output = await first(0);

                expect(output).toBe(0);
            });
        });

        describe('when the second callback is called with a reason', () => {
            it('creates a rejected Promise', async () => {
                const second = settled()[1];
                const reason = error('Rejected');

                // eslint-disable-next-line jest/valid-expect-with-promise -- the `second()` function returns a Promise.
                await expect(() => second(reason)).rejects.toBe(reason);
            });
        });
    });
});
