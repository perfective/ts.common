import { isAbsent, isNull, isUndefined } from '../../value/value';

import { Just, just, Maybe, maybe, nil, Nothing, nothing } from './maybe';

/**
 * An object with an optional and nullable `value` property.
 */
export interface Boxed<T> {
    readonly value?: T | null | undefined;
}

/**
 * Allows to test values that may be absent without compiler narrowing it down automatically.
 */
export function unsafe<T>(input: T | null | undefined): T | null | undefined {
    return input;
}

/**
 * Returns the same number as a type that may be absent.
 */
export function unsafeNumber(input: number | null | undefined): number | null | undefined {
    return input;
}

/**
 * Returns the same absent value, or `null` if the input is present.
 */
export function absentNumber(input: number | null | undefined): null | undefined {
    if (isAbsent(input)) {
        return input;
    }
    return null;
}

/**
 * Splits a string by commas.
 */
export function splitComma(input: string): string[] {
    return input.split(',');
}

/**
 * Converts a number to a decimal string as a type that may be absent.
 */
export function unsafeDecimalOutput(input: number): string | null | undefined {
    return strictDecimalOutput(input);
}

/**
 * Converts a number, `null`, or `undefined` to a string.
 */
export function safeDecimalOutput(input: number | null | undefined): string {
    if (isUndefined(input)) {
        return 'undefined';
    }
    if (isNull(input)) {
        return 'null';
    }
    return strictDecimalOutput(input);
}

/**
 * Converts a present number to a decimal string.
 */
export function strictDecimalOutput(input: number): string {
    return input.toString(10);
}

/**
 * Converts a present number to a decimal string and splits it by commas.
 */
export function strictDecimalSplitComma(input: number): string[] {
    return strictDecimalOutput(input).split(',');
}

/**
 * Converts a number that may be absent to a decimal string wrapped into a `Maybe`.
 */
export function maybeDecimalOutput(input: number | null | undefined): Maybe<string> {
    return maybe(input).to(strictDecimalOutput);
}

/**
 * Converts a present number to a decimal string wrapped into a `Just`.
 */
export function justDecimalOutput(input: number): Just<string> {
    return just(strictDecimalOutput(input));
}

/**
 * Returns a `Nothing` with a `null` value instead of a decimal string.
 */
export function nilDecimalOutput(): Nothing<string> {
    return nil();
}

/**
 * Returns a `Nothing` with an `undefined` value instead of a decimal string.
 */
export function nothingDecimalOutput(): Nothing<string> {
    return nothing();
}

/**
 * Returns the same number as a type that may be `undefined`.
 */
export function optionalNumber(input: number | undefined): number | undefined {
    return input;
}

/**
 * Returns the same number as a type that may be `null`.
 */
export function nullableNumber(input: number | null): number | null {
    return input;
}
