import { isNull } from '../value';

/**
 * A name of an ECMAScript type that the `typeof` operator returns.
 *
 * @see {@link https://262.ecma-international.org/7.0/#sec-typeof-operator}
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof}
 *
 * @since v0.6.0
 */
export type EcmaType = 'undefined' | 'boolean' | 'number' | 'bigint' | 'string' | 'symbol' | 'function' | 'object';

const ecmaTypes: Set<EcmaType> = new Set<EcmaType>([
    'undefined',
    'boolean',
    'number',
    'bigint',
    'string',
    'symbol',
    'function',
    'object',
]);

/**
 * Returns a given `type`, if it is an `EcmaType`.
 *
 * Also checks the `type` in compile time
 * (unlike the `as` operator which allows to type cast any string as `EcmaType`).
 *
 * @throws {TypeError} - if the value in runtime is not an `EcmaType`.
 *
 * @since v0.9.0
 */
export function ecmaType(type: EcmaType): EcmaType {
    if (isEcmaType(type)) {
        return type;
    }
    throw new TypeError(`Input "${type as string}" is not an EcmaType`);
}

/**
 * Returns `true` and narrows the variable type, if the given input string is an `EcmaType`.
 *
 * @since v0.9.0
 */
export function isEcmaType(input: string): input is EcmaType {
    return ecmaTypes.has(input as EcmaType);
}

/**
 * An `EcmaType` or one of the additional names `'null'`, `'array'`, and `'unknown'`.
 *
 * Excludes `'any'` and `'never'` because these types cannot be checked at runtime.
 * Includes `'unknown'` as a type name only: `typeOf()` never returns it.
 *
 * @see {@link https://www.typescriptlang.org/docs/handbook/2/everyday-types.html}
 *
 * @since v0.6.0
 */
export type TsType = EcmaType | 'null' | 'array' | 'unknown';

const tsTypes: Set<TsType> = new Set<TsType>([
    ...ecmaTypes,
    'null',
    'array',
    'unknown',
]);

/**
 * Returns a given `type`, if it is a `TsType`.
 *
 * Also checks the `type` in compile time
 * (unlike the `as` operator which allows to type cast any string as `TsType`).
 *
 * @throws {TypeError} - if the value in runtime is not a `TsType`.
 *
 * @since v0.9.0
 */
export function tsType(type: TsType): TsType {
    if (isTsType(type)) {
        return type;
    }
    throw new TypeError(`Input "${type as string}" is not a TsType`);
}

/**
 * Returns `true` and narrows the variable type, if the given input string is a `TsType`.
 *
 * @since v0.9.0
 */
export function isTsType(input: string): input is TsType {
    return tsTypes.has(input as TsType);
}

/**
 * A conditional type to determine a TypeScript type of a given value.
 *
 * Resolves to each name that `typeOf()` can return (all `TsType` names except `'unknown'`)
 * for a type that none of the checks match (for example, `unknown`).
 * Resolves to each possible name for a broad object type:
 * `'array' | 'function' | 'object'` for `object`, and all names of the present values for `{}`.
 *
 * @see {@link https://www.typescriptlang.org/docs/handbook/2/conditional-types.html}
 *
 * @since v0.3.0
 */
export type TypeOf<T> = T extends undefined
    ? 'undefined'
    : T extends null
        ? 'null'
        : T extends boolean
            ? 'boolean'
            : T extends number
                ? 'number'
                : T extends bigint
                    ? 'bigint'
                    : T extends string
                        ? 'string'
                        : T extends symbol
                            ? 'symbol'
                            // eslint-disable-next-line @typescript-eslint/no-unsafe-function-type -- type check only
                            : T extends Function
                                ? 'function'
                                : T extends readonly unknown[]
                                    ? 'array'
                                    // eslint-disable-next-line @typescript-eslint/no-restricted-types -- type check
                                    : T extends object
                                        ? ObjectTypeOf<T>
                                        : Exclude<TsType, 'unknown'>;

/**
 * Resolves to the names of the types that can be assigned to a given object type.
 */
type ObjectTypeOf<T> = string extends T
    ? Exclude<TsType, 'undefined' | 'null' | 'unknown'>
    : [keyof T] extends [never]
        ? 'array' | 'function' | 'object'
        : 'object';

/**
 * Returns the name of a TypeScript type of a given `value`.
 *
 * @since v0.3.0
 */
export function typeOf<T>(value: T): TypeOf<T> & TsType {
    if (isNull(value)) {
        return 'null' as TypeOf<T> & TsType;
    }
    if (Array.isArray(value)) {
        return 'array' as TypeOf<T> & TsType;
    }
    return typeof value as TypeOf<T> & TsType;
}

/**
 * Creates a predicate that returns `true`, if a passed argument is of a given TypeScript type.
 * For the `'unknown'` type, the predicate always returns `false`, as `typeOf()` never returns it.
 *
 * @since v0.3.0
 */
export function isTypeOf(type: TsType): (value: unknown) => boolean {
    return (value: unknown): boolean => typeOf(value) as TsType === type;
}

/**
 * Creates a predicate that returns `true`, if a passed argument is not of a given TypeScript type.
 * For the `'unknown'` type, the predicate always returns `true`, as `typeOf()` never returns it.
 *
 * @since v0.3.0
 */
export function isNotTypeOf(type: TsType): (value: unknown) => boolean {
    return (value: unknown): boolean => typeOf(value) as TsType !== type;
}
