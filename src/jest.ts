/**
 * @file Defines internal functions for the Jest tests.
 * This file is not distributed with the package.
 */

/**
 * A generic object that can be passed into the Jest `describe.each()` function as a test data.
 *
 * Use {@linkcode TestCase.name} as `$name` in the Jest test suite title.
 * Pass {@linkcode TestCase.input} and {@linkcode TestCase.output} into the `describe` run function.
 */
export interface TestCase<T, U> {
    readonly name: string;
    readonly input: T;
    readonly output: U;
}

/**
 * Creates a Jest {@linkcode TestCase} with a given `input` and `output`.
 *
 * Use this shortcut signature when a {@linkcode TestCase.name} can be derived from the `input`.
 */
export function testCase<T, U>(input: T, output: U): TestCase<T, U>;

/**
 * Creates a Jest {@linkcode TestCase} with given `name`, `input`, and `output`.
 */
export function testCase<T, U>(name: string, input: T, output: U): TestCase<T, U>;

export function testCase<T, U>(...parameters: [T, U] | [string, T, U]): TestCase<T, U> {
    if (parameters.length === 2) {
        const [input, output] = parameters;
        return {
            // eslint-disable-next-line @typescript-eslint/no-base-to-string -- generic function
            name: String(input),
            input,
            output,
        };
    }
    const [name, input, output] = parameters;
    return {
        name,
        input,
        output,
    };
}

/**
 * Creates a Jest Spy for the `Date.now()` function to always return a given {@linkcode Date}.
 *
 * @see {@link https://jestjs.io/docs/mock-function-api#jestspiedsource}
 */
export function dateNowMock(now: Date): jest.Spied<typeof Date.now> {
    return jest.spyOn(Date, 'now').mockReturnValue(now.getTime());
}
