import { describe, expect, it } from '@jest/globals';

import { error } from '../../error/error/error';
import { Exception, exception } from '../../error/exception/exception';

import { promisedResult, rejection, settledResult } from './promise';
import { Failure, failure, Result, Success, success } from './result';
import { revokedProxy } from './result.mock';

const reason = error('Rejected');
const rejected = Promise.reject<number>(reason);
const fulfilled = Promise.resolve(0);

describe(success, () => {
    describe('when used with a Promise', () => {
        it('can be passed as `onFulfilled` argument to `Promise.then`', async () => {
            const output: Success<number> = await fulfilled.then(success);

            expect(output).toStrictEqual(success(0));
        });
    });
});

describe(rejection, () => {
    it('creates a `Failure` from an `Error` reason', () => {
        const output: Failure<never> = rejection(error('Rejected Promise'));

        expect(output).toStrictEqual(failure(error('Rejected Promise')));
    });

    it('creates a `Failure` from a non-`Error` reason', () => {
        const output: Failure<never> = rejection('Rejected Promise');

        expect(output).toStrictEqual(failure(exception('Caught `Rejected Promise`')));
    });

    describe('when used with a Promise', () => {
        it('can be passed as `onRejected` argument to `Promise.then`', async () => {
            // eslint-disable-next-line promise/prefer-catch -- tests the second argument of `Promise.then`
            const output: Result<number> = await rejected.then(success, rejection);

            expect(output).toStrictEqual(failure(reason));
        });

        it('can be passed as `onRejected` argument to `Promise.catch`', async () => {
            const output: number | Failure<never> = await rejected.catch(rejection);

            expect(output).toStrictEqual(failure(reason));
        });

        it('can be passed as `onRejected` argument to `Promise.catch` after `Promise.then`', async () => {
            const output: number | Error = await rejected.then(success).catch(rejection)
                .then((result: Result<number>) => result.value);

            expect(output).toBe(reason);
        });
    });
});

describe(promisedResult, () => {
    describe('when Promise is fulfilled', () => {
        it('creates a `Success` with a fulfilled `Promise` value', async () => {
            const output: Result<number> = await promisedResult(fulfilled);

            expect(output).toStrictEqual(success(0));
        });

        describe('when the fulfilled `Promise` value is an `Error`', () => {
            it('creates a `Success`', async () => {
                const output: Result<Error> = await promisedResult(Promise.resolve(error('Fulfilled')));

                expect(output).toStrictEqual(success(error('Fulfilled')));
            });
        });
    });

    describe('when Promise is rejected', () => {
        it('creates a `Failure` with a given rejection reason', async () => {
            const output: Result<number> = await promisedResult(rejected);

            expect(output).toStrictEqual(failure(reason));
        });
    });

    describe('when Promise is rejected with a reason that cannot be coerced to a string', () => {
        it('creates a `Failure` with an `Exception` that keeps the reason in the context', async () => {
            const input: unknown = Object.create(null);
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- tests a non-Error reason
            const output: Result<number> = await promisedResult(Promise.reject<number>(input));

            expect(output).toStrictEqual(failure(exception('Caught {{error}}', { error: '[object Object]' })));
            expect((output.value as Exception).context).toStrictEqual({ error: input });
        });
    });

    describe('when Promise is rejected with a revoked Proxy', () => {
        it('creates a `Failure` with an `Exception` that keeps the Proxy in the context', async () => {
            const input = revokedProxy();
            // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- tests a non-Error reason
            const output: Result<number> = await promisedResult(Promise.reject<number>(input));

            expect(output.value).toBeInstanceOf(Exception);
            expect((output.value as Exception).context['error']).toBe(input);
        });
    });
});

describe(settledResult, () => {
    describe('when given a `Success`', () => {
        it('returns a fulfilled `Promise` with the `Success` value', async () => {
            const output: number = await settledResult(success(0));

            expect(output).toBe(0);
        });

        describe('when the `Success` value is an `Error`', () => {
            it('returns a fulfilled `Promise`', async () => {
                const output: Promise<Error> = settledResult(success(reason));

                await expect(output).resolves.toBe(reason);
            });
        });
    });

    describe('when given a `Success` with a `Promise` value', () => {
        it('returns a `Promise` that is fulfilled with the inner `Promise` value', async () => {
            const output: Promise<number> = settledResult(success(fulfilled));

            await expect(output).resolves.toBe(0);
        });

        it('returns a `Promise` that is rejected with the inner `Promise` reason', async () => {
            const output: Promise<number> = settledResult(success(rejected));

            await expect(output).rejects.toBe(reason);
        });
    });

    describe('when given a `Failure`', () => {
        it('returns a rejected `Promise` with the `Failure` value as a reason', async () => {
            const output: Promise<number> = settledResult<number>(failure(reason));

            await expect(output).rejects.toThrow(reason);
        });
    });
});
