import { Unary } from '../../function/function/unary';
import { Enum, Member, members } from '../../object/enum/enum';

/**
 * An enum object with a list of available bitmask flags.
 *
 * @since v0.6.0
 */
export type Flags<T extends number = number> = Enum<T>;

/**
 * A bitmask flag defined in a given {@linkcode Flags} enum.
 *
 * @since v0.6.0
 */
export type Flag<T extends Flags> = T[keyof T] & number;

/**
 * A bitmask consisting of one or more {@linkcode Flags}.
 *
 * The bitmask functions use the `|` and `&` operators,
 * which convert their operands to signed 32-bit integers.
 * Thus, a bitmask has at most 32 flags, from `1 << 0` to `1 << 31`.
 * The bit-31 flag is negative (`1 << 31` is `-2147483648`).
 * Declare it as `1 << 31`, not as the positive `2 ** 31`,
 * which does not match the signed result.
 * A value above bit 31 wraps: only its low 32 bits remain.
 * Thus, `2 ** 32` (and each higher power of two) becomes `0`,
 * but `2 ** 32 + 1` becomes `1`.
 * A shift count is taken modulo 32, so `1 << 32` is `1` (the bit-0 flag).
 *
 * @see {@link https://en.wikipedia.org/wiki/Mask_(computing)}
 *
 * @since v0.6.0
 */
export type Bitmask<T extends Flags | number = number> = T extends Flags ? Flag<T> : number;

/* eslint-disable no-bitwise -- bitmask operations require bitwise operators */

/**
 * Creates a bitmask with all given flags raised.
 *
 * Returns a signed 32-bit integer (see {@linkcode Bitmask}).
 *
 * @since v0.6.0
 */
export function bitmask<T extends Flags | number = number>(flags: readonly Bitmask<T>[]): Bitmask {
    return flags.reduce((bitmask: number, flag: number) => bitmask | flag, 0b0);
}

/**
 * Returns the names of the flags that are raised on the given bitmask (the keys of the enum, not the flag values).
 *
 * Supports flags up to bit 31 (see {@linkcode Bitmask}).
 *
 * @since v0.6.0
 */
export function raisedFlags<T extends number>(
    // TS2345: Argument of type 'typeof Style' is not assignable to parameter of type 'Record<string, number>'.
    // eslint-disable-next-line @typescript-eslint/no-restricted-types -- TBD: Is it possible to pass Flags<T>?,
    type: object,
    bitmask: Bitmask<T>,
): Member<T>[] {
    const flags: Flags<T> = type as unknown as Flags<T>;
    return members(flags)
        // eslint-disable-next-line security/detect-object-injection -- only reading the property
        .filter(flag => isFlagOn(bitmask, flags[flag] as unknown as Bitmask<T>));
}

/**
 * Creates a function that returns `true` if a given `flag` is raised in the input bitmask.
 *
 * Supports flags up to bit 31 (see {@linkcode Bitmask}).
 *
 * @see {@linkcode isFlagOn}
 *
 * @since v0.6.0
 */
export function hasFlagOn<T extends Flags | number>(flag: Bitmask<T>): Unary<Bitmask<T>, boolean> {
    return (bitmask: Bitmask<T>): boolean => isFlagOn(bitmask, flag);
}

/**
 * Returns `true` if a given flag is raised on a bitmask.
 *
 * Supports flags up to bit 31 (see {@linkcode Bitmask}).
 * Returns `false` for the positive `2 ** 31` flag: declare the bit-31 flag as `1 << 31`.
 *
 * @since v0.6.0
 */
export function isFlagOn<T extends Flags | number>(bitmask: Bitmask<T>, flag: Bitmask<T>): boolean {
    return (bitmask & flag) === flag
        && flag !== 0;
}

/* eslint-enable no-bitwise */
