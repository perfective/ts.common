import { exception } from '../../error/exception/exception';
import { Unary } from '../../function/function/unary';
import { isDefined } from '../../value/value';
import { isInfinity } from '../number/infinity';
import { assertIsNonNegativeNumber, assertIsNotNaN, NonNegativeNumber } from '../number/number';

/**
 * Returns the cube root of a given number.
 *
 * @throws {Exception} - if the given value is `NaN`.
 *
 * @since v0.11.0
 */
export function cubeRoot(value: number): number {
    assertIsNotNaN(value);
    return Math.cbrt(value);
}

/**
 * Returns the L2 norm (Euclidean norm) of given numbers.
 * Returns `0` for an empty list.
 *
 * @throws {Exception} - if any of the given values is `NaN`.
 *
 * @since v0.11.0
 */
export function l2norm(...values: number[]): NonNegativeNumber;

/**
 * Returns the L2 norm (Euclidean norm) of given numbers.
 * Returns `0` for an empty list.
 *
 * @throws {Exception} - if any of the given values is `NaN`.
 *
 * @since v0.11.0
 */
export function l2norm(values: readonly number[]): NonNegativeNumber;

export function l2norm(arg1?: readonly number[] | number, ...arg2: number[]): NonNegativeNumber {
    const values = typeof arg1 === 'object' ? arg1 : l2normVarArgs(arg1, arg2);
    if (values.some(Number.isNaN)) {
        throw exception('Argument `values` must be `number[]`, but contains `NaN`');
    }
    return hypotenuse(values);
}

/**
 * The largest number of arguments that {@linkcode hypotenuse} passes to one {@linkcode Math.hypot} call.
 *
 * Each engine limits the number of arguments of one call,
 * and a spread over the limit throws `RangeError`:
 *
 * - JavaScriptCore (Safari) has a fixed limit of 65,536 arguments
 *   (see the `Function.prototype.apply()` page on MDN).
 * - V8 (Node.js, Chrome) puts the arguments on the stack, so its limit depends on the stack size.
 *   With the default stack, a spread of 125,000 arguments throws on Node.js 26.
 *
 * 10,000 is far below the lowest of these limits,
 * so a call has room on the stack also when it starts from a deep call stack.
 * The specs use arrays of 200,000 values: above the limits of these engines,
 * so `Math.hypot(...values)` throws `RangeError` for them.
 */
const hypotenuseChunkLength = 10000;

/**
 * Returns the {@linkcode Math.hypot} of given values
 * without passing more than {@linkcode hypotenuseChunkLength} arguments to one call.
 *
 * A longer array is split into chunks, and the chunk results replace the array until it fits into one call.
 * The result is the {@linkcode Math.hypot} of the chunk results,
 * so it keeps the overflow and underflow protection of {@linkcode Math.hypot}.
 *
 * @protected
 */
export function hypotenuse(values: readonly number[]): number {
    let norms: readonly number[] = values;
    while (norms.length > hypotenuseChunkLength) {
        const chunks: number[] = [];
        for (let start = 0; start < norms.length; start += hypotenuseChunkLength) {
            chunks.push(Math.hypot(...norms.slice(start, start + hypotenuseChunkLength)));
        }
        norms = chunks;
    }
    return Math.hypot(...norms);
}

/**
 * Returns the list of the variadic arguments of {@linkcode l2norm}.
 * Returns an empty list when there are no arguments (the first argument is `undefined`).
 *
 * @protected
 */
// eslint-disable-next-line unicorn/name-replacements -- "VarArgs" is the established term for variadic arguments
export function l2normVarArgs(first: number | undefined, rest: number[]): number[] {
    if (isDefined(first)) {
        return [first, ...rest];
    }
    return [];
}

/**
 * Returns the result of raising a base to a given exponent.
 * Returns `1` if the base is `-1` or `1` and the exponent is `Infinity` or `-Infinity`
 * (overrides the default `NaN` result to match IEEE 754).
 *
 * @throws {Exception} - if the base or exponent is `NaN`.
 *
 * @since v0.11.0
 */
export function power(base: number, exponent: number): number;

/**
 * Returns the result of raising a base to a given exponent.
 * Returns `1` if the base is `-1` or `1` and the exponent is `Infinity` or `-Infinity`
 * (overrides the default `NaN` result to match IEEE 754).
 *
 * @throws {Exception} - if the base or exponent is `NaN`.
 *
 * @since v0.11.0
 */
export function power([base, exponent]: readonly [number, number]): number;

/**
 * Returns a function that raises the base to the given exponent.
 *
 * @throws {Exception} - if the base is `NaN`.
 * The returned function throws if the exponent is `NaN`.
 *
 * @since v0.11.0
 */
export function power(base: number): (exponent: number) => number;

export function power(arg1: number | readonly [number, number], arg2?: number): number | Unary<number, number> {
    const [base, exponent] = typeof arg1 === 'number' ? [arg1, arg2] : arg1;

    assertIsNotNaN('base', base);

    /**
     * Raises the validated `base` to the given `exponent`.
     * Returns `1` for a base of `1` or `-1` and an infinite exponent.
     *
     * @throws {Exception} - if the `exponent` is `NaN`.
     */
    // eslint-disable-next-line prefer-arrow/prefer-arrow-functions -- conflicts with func-style
    function raised(exponent: number): number {
        assertIsNotNaN('exponent', exponent);

        // Override the default NaN result to match IEEE 754: pow(±1, ±∞) is 1.
        if (isInfinity(exponent) && Math.abs(base) === 1) {
            return 1;
        }
        return base ** exponent;
    }

    if (isDefined(exponent)) {
        return raised(exponent);
    }
    return raised;
}

/**
 * Returns a function that raises a given base to the specified exponent.
 *
 * @throws {Exception} - if the exponent is `NaN`.
 * The returned function throws if the base is `NaN`.
 *
 * @since v0.11.0
 */
export function powerOf(exponent: number): (base: number) => number {
    assertIsNotNaN('exponent', exponent);
    return (base: number) => power(base, exponent);
}

/**
 * Returns the square root of a given non-negative number.
 *
 * @throws {Exception} - if the given value is `NaN` or a negative number.
 *
 * @since v0.11.0
 */
export function squareRoot(value: NonNegativeNumber): NonNegativeNumber {
    assertIsNonNegativeNumber(value);
    return Math.sqrt(value);
}
