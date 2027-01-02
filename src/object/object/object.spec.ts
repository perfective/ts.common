// eslint-disable-next-line max-classes-per-file -- provide example classes required for testing
import { runInNewContext, Script } from 'node:vm';

import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';

import {
    ArrayCopy,
    classOf,
    clone,
    contentOfKind,
    copy,
    CopyKind,
    copyKind,
    copyOfArray,
    copyOfElements,
    copyOfKind,
    copyOnce,
    deepCopy,
    deepenCopy,
    deepenElements,
    deepenEntries,
    fastShallowCopy,
    hasInheritedTag,
    hasMethod,
    hasNamespaceTag,
    hasNoMethod,
    hasObjectTag,
    hasOwnFalse,
    hasSealedMethods,
    hasTag,
    indexesOf,
    isArrayPrototype,
    isClassPrototype,
    isCompleted,
    isDateData,
    isDenseArray,
    isExtensible,
    isMapData,
    isNativeFunction,
    isOrdinaryObject,
    isPrototypeFrom,
    isRecordPrototype,
    isSealedNamespace,
    isSetData,
    isTaggedBuiltIn,
    lengthOf,
    NestedCopy,
    ownDescriptor,
    shallowCopy,
    shallowCopyOf,
    ShallowCopyOptions,
    shallowCopyWith,
    storedElements,
    withPropertiesOf,
    withPrototype,
} from './object';

const inheritedKey: unique symbol = Symbol('inherited');

class Team {
    public static created: number = 0;

    public constructor(
        public readonly members: string[],
    ) {
        Team.created += 1;
    }

    public size(): number {
        return this.members.length;
    }
}

class TitledArray extends Array<string> {
    public title: string = '';
}

class TitledDate extends Date {
    public title: string = '';
}

class TitledMap extends Map<string, number> {
    public title: string = '';
}

class LockedMap extends Map<string, number> {
    public override entries(): MapIterator<[string, number]> {
        throw new Error('Locked');
    }

    public override set(): this {
        throw new Error('Locked');
    }

    public override clear(): void {
        throw new Error('Locked');
    }
}

class LockedSet extends Set<string> {
    public override values(): SetIterator<string> {
        throw new Error('Locked');
    }

    public override add(): this {
        throw new Error('Locked');
    }

    public override clear(): void {
        throw new Error('Locked');
    }
}

class TitledSet extends Set<string> {
    public title: string = '';
}

class OverriddenArray extends Array<string> {
    public override *[Symbol.iterator](): ArrayIterator<string> {
        yield 'overridden';
    }
}

class OverriddenMap extends Map<string, number> {
    public override *[Symbol.iterator](): MapIterator<[string, number]> {
        yield ['overridden', 0];
    }
}

class OverriddenSet extends Set<string> {
    public override *[Symbol.iterator](): SetIterator<string> {
        yield 'overridden';
    }
}

class Secret {
    readonly #value: string = 'secret';

    public value(): string {
        return this.#value;
    }
}

class Rootless extends null {
    public get [Symbol.toStringTag](): string {
        return 'Rootless';
    }
}

class Detached extends null {
    public readonly members!: string[];

    public size(): number {
        return this.members.length;
    }
}

class Tagged {
    public readonly [Symbol.toStringTag]: string = 'Tagged';
}

class MistaggedMap extends Map<string, number> {
    public override get [Symbol.toStringTag](): string {
        return 'Date';
    }
}

class MistaggedSet extends Set<string> {
    public override get [Symbol.toStringTag](): string {
        return 'Map';
    }
}

type Titled = string[] & { title: string; };

interface Nested {
    readonly value: unknown;
}

function firstKey(value: unknown): unknown {
    return Array.from((value as Map<unknown, unknown> | Set<unknown>).keys())[0];
}

function firstValue(value: unknown): unknown {
    return Array.from((value as Map<unknown, unknown>).values())[0];
}

function hidingElement(input: number[]): number[] {
    let reads = 0;
    return Object.defineProperty(input, '0', {
        get: () => {
            Object.defineProperty(input, '1', { enumerable: false });
            reads += 1;
            return reads;
        },
    });
}

function truncating(input: number[]): number[] {
    return Object.defineProperty(input, '0', {
        enumerable: true,
        get: () => {
            input.length = 1;
            return 7;
        },
    });
}

function revealingPrototype(value: unknown): Record<string, unknown> {
    const input: Record<string, unknown> = {
        get first(): number {
            Object.defineProperty(input, '__proto__', { enumerable: true });
            return 0;
        },
    };
    return Object.defineProperty(input, '__proto__', { configurable: true, value });
}

function withIterator<T>(input: T[], iterated: T[]): T[] {
    return new Proxy(input, {
        get: (target, key): unknown => {
            if (key === Symbol.iterator) {
                return (): Iterator<T> => iterated.values();
            }
            return Reflect.get(target, key);
        },
    });
}

function strict<T extends Record<string, unknown> | Date>(input: T): T {
    return new Proxy(input, {
        get: (target, key): unknown => {
            if (!Reflect.has(target, key)) {
                throw new Error(String(key));
            }
            return Reflect.get(target, key);
        },
    });
}

function notCheckable<T extends Math | Record<string, unknown>>(input: T): T {
    return new Proxy(input, {
        isExtensible: (): never => {
            throw new Error('isExtensible');
        },
    });
}

// Removes the setter before the assertions, as Jest also assigns the indices of its arrays.
function withInheritedSetter<T>(setter: () => void, callback: () => T): T {
    // eslint-disable-next-line no-extend-native -- removed after the callback
    Object.defineProperty(Object.prototype, '1', { configurable: true, get: () => undefined, set: setter });
    try {
        return callback();
    }
    finally {
        Reflect.deleteProperty(Object.prototype, '1');
    }
}

function withInheritedElement<T>(prototype: unknown, element: PropertyDescriptor, callback: () => T): T {
    Object.defineProperty(prototype, '1', { ...element, configurable: true });
    try {
        return callback();
    }
    finally {
        Reflect.deleteProperty(prototype as Record<string, unknown>, '1');
        // The definition of an element also changes the length of the `Array.prototype`.
        // eslint-disable-next-line no-extend-native -- restores the initial length
        Array.prototype.length = 0;
    }
}

/**
 * Returns a `Proxy` of an `array` that reports the `first` length once, and then the `next` length.
 */
function withLengths(array: number[], first: unknown, next: unknown): number[] {
    let length: unknown = first;
    return new Proxy(array, {
        get: (target, key): unknown => {
            if (key !== 'length') {
                return Reflect.get(target, key);
            }
            const current: unknown = length;
            length = next;
            return current;
        },
    });
}

function withInheritedFalse<T>(key: string, callback: () => T): T {
    // eslint-disable-next-line no-extend-native -- removed after the callback
    Object.defineProperty(Object.prototype, key, { configurable: true, value: false });
    try {
        return callback();
    }
    finally {
        Reflect.deleteProperty(Object.prototype, key);
    }
}

function withReplacedPrototype<T>(input: T): T {
    return Object.defineProperty(input, '0', {
        enumerable: true,
        get: (): number => Number(Object.setPrototypeOf(input, Date.prototype) === input),
    });
}

function arrayOfHole(): unknown[] {
    const holes: unknown[] = [];
    holes.length = 1;
    return holes;
}

function fastCopyOfType<T>(value: T): T {
    // @ts-expect-error -- TS2322: Type 'ArrayCopy<T>' is not assignable to type 'T'.
    return fastShallowCopy(value);
}

function kindOf(value: unknown): CopyKind {
    return copyKind(value as Record<string, unknown>, Object.getPrototypeOf(value), {});
}

function isOrdinary(value: unknown): boolean {
    return isOrdinaryObject(value as Record<string, unknown>, Object.getPrototypeOf(value));
}

function isDense(array: readonly unknown[]): boolean {
    return isDenseArray(Reflect.ownKeys(array), array.length);
}

function propertiesOf(source: Record<string, unknown>): Record<string, unknown> {
    return withPropertiesOf(source, Reflect.ownKeys(source), {});
}

function isTagged(value: Record<symbol, unknown>): boolean {
    return hasTag(new Proxy(value, { has: throwProxyError }), Object.getPrototypeOf(value));
}

function isNamespace(value: unknown): boolean {
    return hasNamespaceTag(value as Record<string, unknown>, Object.getPrototypeOf(value));
}

function argumentsOf(..._values: number[]): IArguments {
    // eslint-disable-next-line prefer-rest-params -- testing the `arguments` object
    return arguments;
}

/* eslint-disable @typescript-eslint/no-deprecated -- tests the deprecated function until its removal */

function withOwnDescriptors<T extends Record<string, unknown>>(input: T): T {
    return new Proxy(input, {
        getOwnPropertyDescriptor: (target, key): PropertyDescriptor => {
            const descriptor: PropertyDescriptor | undefined = Reflect.getOwnPropertyDescriptor(target, key);
            return descriptor ?? throwProxyError();
        },
    });
}

function withBlockedMethod(input: Math, method: string): Math {
    return new Proxy(input, {
        getOwnPropertyDescriptor: (target, key): PropertyDescriptor | undefined => {
            if (key === method) {
                return throwProxyError();
            }
            return Reflect.getOwnPropertyDescriptor(target, key);
        },
    });
}

function revoked<T extends Date | Record<string, unknown> | (() => void) | unknown[]>(input: T): T {
    const { proxy, revoke } = Proxy.revocable(input, {});
    revoke();
    return proxy;
}

function throwProxyError(): never {
    throw new Error('Proxy');
}

describe(copy, () => {
    describe('copy(value)', () => {
        describe('when the value is an array', () => {
            it('creates a shallow copy', () => {
                interface Example {
                    real: string;
                    imaginary?: string;
                }

                const input: Example[] = [{
                    real: 'real',
                    imaginary: '-1',
                }];
                const output: Example[] = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output[0]).toBe(input[0]);

                delete output[0].imaginary;

                expect(output).toStrictEqual(input);
                expect(output[0]).toBe(input[0]);
            });
        });

        describe('when the value is a plain object', () => {
            it('creates a shallow copy', () => {
                interface Example {
                    array: string[];
                    name?: string;
                }

                const input: Example = {
                    array: ['a', 'b', 'c'],
                };
                const output: Example = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output.array).toBe(input.array);

                input.name = 'example';

                expect(output).not.toStrictEqual(input);

                input.array.pop();

                expect(output.array).toBe(input.array);
            });
        });

        describe('when the value is a plain object with an own `constructor` property', () => {
            it('creates a shallow copy', () => {
                const input: Record<string, unknown> = JSON.parse('{"constructor":"x"}') as Record<string, unknown>;
                const output: Record<string, unknown> = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
            });
        });

        describe('when the value is an instance of a class or a null-prototype object', () => {
            it('returns the original object', () => {
                const team: Team = new Team([]);
                const dictionary = Object.create(null) as Record<string, unknown>;

                expect(copy(team)).toBe(team);
                expect(copy(dictionary)).toBe(dictionary);
            });
        });

        describe('when the value is an instance of a class that extends `null`', () => {
            it('creates a plain object', () => {
                const input = Object.assign(Object.create(Detached.prototype) as Detached, { members: ['a'] });
                const output: Detached = copy(input);

                expect(input.size()).toBe(1);
                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
                expect(output).toStrictEqual({ members: ['a'] });
            });
        });

        describe('when the value is an instance of a subclass of a built-in class', () => {
            it('creates an instance of the base class without the additional properties', () => {
                const inputs: unknown[] = [
                    new TitledArray('a', 'b'),
                    new TitledDate(0),
                    new TitledMap([['a', 1]]),
                    new TitledSet(['a']),
                ];

                expect(inputs.map(copy))
                    .toStrictEqual([['a', 'b'], new Date(0), new Map([['a', 1]]), new Set(['a'])]);
            });
        });

        describe('when the value is a null-prototype array', () => {
            it('creates an array', () => {
                const output: string[] = copy(Object.setPrototypeOf(['a'], null) as string[]);

                expect(output).toStrictEqual(['a']);
                expect(Object.getPrototypeOf(output)).toBe(Array.prototype);
            });
        });

        describe('when the value is a Date, a Map, or a Set from another realm', () => {
            it('returns the original object', () => {
                const inputs = runInNewContext('[new Date(0), new Map(), new Set()]') as unknown[];

                expect(inputs.filter(input => copy(input) !== input)).toStrictEqual([]);
            });
        });

        describe('when the value is a string', () => {
            it('returns the original string', () => {
                let input: string = '3.14';
                const output: string = copy(input);

                expect(output).toBe(input);

                input += '15';

                expect(output).not.toStrictEqual(input);
                expect(output).not.toBe(input);
            });
        });

        describe('when the value is a Date', () => {
            it('returns a copy', () => {
                const input: Date = new Date('2020-01-01T00:00:00Z');
                const output: Date = copy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.setFullYear(2021);

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a Map', () => {
            it('returns a copy', () => {
                const input: Map<string, number> = new Map([['pi', Math.PI]]);
                const output: Map<string, number> = copy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.delete('pi');

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a Set', () => {
            it('returns a copy', () => {
                const input: Set<number> = new Set([0, 1, Math.PI]);
                const output: Set<number> = copy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.delete(0);

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is undefined', () => {
            it('returns undefined', () => {
            // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- testing undefined value
                expect(copy(undefined)).toBeUndefined();
            });
        });

        describe('when the value is null', () => {
            it('returns null', () => {
                expect(copy(null)).toBeNull();
            });
        });

        describe('when the value is boolean true', () => {
            it('returns true', () => {
                expect(copy(true)).toBe(true);
            });
        });

        describe('when the value is boolean false', () => {
            it('returns false', () => {
                expect(copy(false)).toBe(false);
            });
        });

        describe('when the value is a number', () => {
            it('returns the original number', () => {
                expect(copy(Math.PI)).toBe(Math.PI);
                expect(copy(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
                expect(copy(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
            });
        });

        describe('when the value is a NaN', () => {
            it('returns NaN', () => {
                expect(copy(Number.NaN)).toBe(Number.NaN);
            });
        });
    });
});

/* eslint-enable @typescript-eslint/no-deprecated */

describe(shallowCopy, () => {
    describe('shallowCopy(value)', () => {
        describe('when the value is an array', () => {
            it('creates a shallow copy', () => {
                interface Example {
                    real: string;
                    imaginary?: string;
                }

                const input: Example[] = [{
                    real: 'real',
                    imaginary: '-1',
                }];
                const output: Example[] = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output[0]).toBe(input[0]);

                delete output[0].imaginary;

                expect(output).toStrictEqual(input);
                expect(output[0]).toBe(input[0]);
            });
        });

        describe('when the value is a plain object', () => {
            it('creates a shallow copy', () => {
                interface Example {
                    array: string[];
                    name?: string;
                }

                const input: Example = {
                    array: ['a', 'b', 'c'],
                };
                const output: Example = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output.array).toBe(input.array);

                input.name = 'example';

                expect(output).not.toStrictEqual(input);

                input.array.pop();

                expect(output.array).toBe(input.array);
            });
        });

        describe('when the value is a plain object with an own `constructor` property', () => {
            it('creates a shallow copy', () => {
                const input: Record<string, unknown> = JSON.parse('{"constructor":"x"}') as Record<string, unknown>;
                const output: Record<string, unknown> = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
            });
        });

        describe('when the value is a sparse array', () => {
            it('replaces the holes with undefined elements', () => {
                const input: number[] = [1];
                input[2] = 3;

                expect(shallowCopy(input)).toStrictEqual([1, undefined, 3]);
            });
        });

        describe('when the value is an array with additional properties', () => {
            it('copies the additional properties', () => {
                const input: string[] & { index: number; } = Object.assign(['bc', 'c'], { index: 1 });
                const output: string[] & { index: number; } = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Array.from(output)).toStrictEqual(['bc', 'c']);
                expect(output.index).toBe(1);
            });
        });

        describe('when the value is a plain object with symbol keys', () => {
            it('copies the symbol keys', () => {
                const key: symbol = Symbol('key');
                const output: Record<symbol, string> = shallowCopy({ [key]: 'symbol' });

                expect(Object.getOwnPropertySymbols(output)).toStrictEqual([key]);
                expect(output).toStrictEqual({ [key]: 'symbol' });
            });
        });

        describe('when the value is a plain object with an own `__proto__` property', () => {
            it('copies the property and keeps the prototype', () => {
                const input = JSON.parse('{"__proto__":{"admin":true}}') as Record<string, unknown>;
                const output: Record<string, unknown> = shallowCopy(input);

                expect(Object.keys(output)).toStrictEqual(['__proto__']);
                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
                expect(output['admin']).toBeUndefined();
            });
        });

        describe('when the value is a plain object with a getter', () => {
            it('copies the value of the getter as a data property', () => {
                let count: number = 1;
                const input = {
                    get count(): number {
                        return count;
                    },
                };
                const output: { readonly count: number; } = shallowCopy(input);
                count = 2;

                expect(input.count).toBe(2);
                expect(output.count).toBe(1);
                expect(Object.getOwnPropertyDescriptor(output, 'count'))
                    .toStrictEqual({ value: 1, writable: true, enumerable: true, configurable: true });
            });
        });

        describe('when the value is a plain object with a non-enumerable property', () => {
            it('does not copy the property', () => {
                const input: Record<string, unknown> = Object.defineProperty({}, 'hidden', { value: true });

                expect('hidden' in shallowCopy(input)).toBe(false);
            });
        });

        describe('when the value is a frozen object', () => {
            it('returns a copy that is not frozen', () => {
                const input: Readonly<{ name: string; }> = Object.freeze({ name: 'frozen' });
                const output: { name: string; } = shallowCopy(input);
                output.name = 'changed';

                expect(output.name).toBe('changed');
                expect(input.name).toBe('frozen');
            });
        });

        describe('when the value is a null-prototype object', () => {
            it('creates a shallow copy with a null prototype', () => {
                const input = Object.create(null) as Record<string, unknown>;
                input['name'] = 'null';
                const output: Record<string, unknown> = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Object.getPrototypeOf(output)).toBeNull();
                expect(output['name']).toBe('null');
            });
        });

        describe('when the value is an instance of a class', () => {
            it('creates a shallow copy with the same prototype', () => {
                const input: Team = new Team(['a', 'b']);
                const output: Team = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output).toBeInstanceOf(Team);
                expect(output.members).toBe(input.members);
                expect(output.size()).toBe(2);
            });

            it('does not call the constructor', () => {
                const input: Team = new Team([]);
                const { created } = Team;
                shallowCopy(input);

                expect(Team.created).toBe(created);
            });
        });

        describe('when the value is an instance of an Array subclass', () => {
            it('creates a copy of the subclass with its properties', () => {
                const input: TitledArray = new TitledArray('a', 'b');
                input.title = 'title';
                const output: TitledArray = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(TitledArray);
                expect(output.title).toBe('title');
                expect(Array.from(output)).toStrictEqual(['a', 'b']);
            });
        });

        describe('when the value is an instance of a Date subclass', () => {
            it('creates a copy of the subclass with its properties', () => {
                const input: TitledDate = new TitledDate(0);
                input.title = 'title';
                const output: TitledDate = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(TitledDate);
                expect(output.title).toBe('title');
                expect(output.getTime()).toBe(0);
            });
        });

        describe('when the value is an instance of a Map subclass', () => {
            it('creates a copy of the subclass with its properties', () => {
                const input: TitledMap = new TitledMap([['a', 1]]);
                input.title = 'title';
                const output: TitledMap = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(TitledMap);
                expect(output.title).toBe('title');
                expect(Array.from(output)).toStrictEqual([['a', 1]]);
            });
        });

        describe('when the value is an instance of a Set subclass', () => {
            it('creates a copy of the subclass with its properties', () => {
                const input: TitledSet = new TitledSet(['a']);
                input.title = 'title';
                const output: TitledSet = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(TitledSet);
                expect(output.title).toBe('title');
                expect(Array.from(output)).toStrictEqual(['a']);
            });
        });

        describe('when the value is an invalid Date', () => {
            it('returns an invalid Date', () => {
                const input: Date = new Date(Number.NaN);
                const output: Date = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output.getTime()).toBeNaN();
            });
        });

        describe('when the value is a function', () => {
            it('returns the original function', () => {
                expect(shallowCopy(isCompleted)).toBe(isCompleted);
            });
        });

        describe('when the value is another built-in object', () => {
            it('returns the original object', () => {
                const error: Error = new Error('error');
                const regExp: RegExp = /regexp/u;
                const bytes: Uint8Array = new Uint8Array(1);
                const weakSet: WeakSet<Error> = new WeakSet([error]);
                const promise: Promise<number> = Promise.resolve(1);

                expect(shallowCopy(error)).toBe(error);
                expect(shallowCopy(regExp)).toBe(regExp);
                expect(shallowCopy(bytes)).toBe(bytes);
                expect(shallowCopy(weakSet)).toBe(weakSet);
                // Compares outside `expect()`, as it requires `resolves` or `rejects` for a `Promise`.
                expect(Object.is(shallowCopy(promise), promise)).toBe(true);
            });
        });

        describe('when the value is a built-in object with the `Object` prototype', () => {
            it('returns the original object', () => {
                const input: IArguments = argumentsOf(1, 2);

                expect(shallowCopy(Math)).toBe(Math);
                expect(shallowCopy(JSON)).toBe(JSON);
                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is an instance of a subclass with an overridden iterator', () => {
            it('copies the stored elements', () => {
                const array: string[] = shallowCopy(new OverriddenArray('a', 'b'));
                const map: Map<string, number> = shallowCopy(new OverriddenMap([['a', 1]]));
                const set: Set<string> = shallowCopy(new OverriddenSet(['a']));

                expect([array.length, array[0], array[1]]).toStrictEqual([2, 'a', 'b']);
                expect([map.size, map.get('a')]).toStrictEqual([1, 1]);
                expect([set.size, set.has('a')]).toStrictEqual([1, true]);
            });
        });

        describe('when the value is a built-in object from another realm', () => {
            const date = runInNewContext('new Date(1)') as Date;
            const map = runInNewContext('new Map([["a", 1]])') as Map<string, number>;
            const set = runInNewContext('new Set(["a"])') as Set<string>;

            it('copies the stored data', () => {
                expect(shallowCopy(date).getTime()).toBe(1);
                expect(shallowCopy(map).get('a')).toBe(1);
                expect(shallowCopy(set).has('a')).toBe(true);
            });
        });

        describe('when the value is from another realm', () => {
            it.each([
                { name: 'array', source: '["a"]' },
                { name: 'record', source: '({ a: 1 })' },
                { name: 'class instance', source: 'new (class { a = 1; })()' },
                { name: 'Date', source: 'new Date(1)' },
                { name: 'Map', source: 'new Map([["a", 1]])' },
                { name: 'Set', source: 'new Set(["a"])' },
            ])('preserves the prototype of the $name', ({ source }) => {
                type Input = string[] | Date | Map<string, number> | Set<string> | { a: number; };
                const input = runInNewContext(source) as Input;
                const output: Input = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Object.getPrototypeOf(output)).toBe(Object.getPrototypeOf(input));
                expect(Object.entries(output)).toStrictEqual(Object.entries(input));
            });
        });

        describe('when the value is a Proxy of a Date, a Map, or a Set', () => {
            it('returns the original Proxy', () => {
                const date: Date = new Proxy(new Date(0), {});
                const map: Map<string, number> = new Proxy(new Map<string, number>(), {});
                const set: Set<string> = new Proxy(new Set<string>(), {});

                expect(shallowCopy(date)).toBe(date);
                expect(shallowCopy(map)).toBe(map);
                expect(shallowCopy(set)).toBe(set);
            });
        });

        describe('when the value is an instance of a subclass with the tag of another class', () => {
            it('creates a copy that does not share the data with the original', () => {
                const map = new MistaggedMap([['a', 1]]);
                const set = new MistaggedSet(['a']);
                shallowCopy(map).clear();
                shallowCopy(set).clear();

                expect(shallowCopy(map)).toBeInstanceOf(MistaggedMap);
                expect(shallowCopy(set)).toBeInstanceOf(MistaggedSet);
                expect(map.size).toBe(1);
                expect(set.size).toBe(1);
            });
        });

        describe('when the value is an instance of a tagged subclass from another realm', () => {
            it('creates a copy that does not share the data with the original', () => {
                const input = runInNewContext(`
                    new (class extends Map { get [Symbol.toStringTag]() { return 'Custom'; } })([['a', 1]])
                `) as Map<string, number>;
                shallowCopy(input).clear();

                expect(input.size).toBe(1);
            });
        });

        describe('when the value is a Proxy of a Date from another realm', () => {
            it('returns the original Proxy', () => {
                const input: Date = new Proxy(runInNewContext('new Date(7)') as Date, {});

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is a built-in object without a `Symbol.toStringTag`', () => {
            it('returns the original object', () => {
                const segments = runInNewContext('new Intl.Segmenter().segment("ab")') as Iterable<unknown>;
                const script: Script = new Script('1 + 1');

                expect(shallowCopy(segments)).toBe(segments);
                expect(Array.from(shallowCopy(segments))).toHaveLength(2);
                expect(shallowCopy(script)).toBe(script);
            });
        });

        describe('when the value is a null-prototype object with a non-enumerable `Symbol.toStringTag`', () => {
            it('returns the original object, as for a module namespace', () => {
                const input = Object.create(null, {
                    [Symbol.toStringTag]: { value: 'Module' },
                    name: { value: 'module', enumerable: true },
                }) as Record<string, string>;

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is an object with a prototype that is not the prototype of a class', () => {
            it('returns the original object', () => {
                const inputs: unknown[] = [
                    { inherited: true },
                    { constructor: () => 42 },
                    { constructor: Team },
                ].map(Object.create);

                expect(inputs.filter(input => shallowCopy(input) !== input)).toStrictEqual([]);
            });
        });

        describe('when the value is a null-prototype array with additional properties', () => {
            it('copies the additional properties and keeps the prototype', () => {
                const input = Object.setPrototypeOf(Object.assign(['a'], { title: 'title' }), null) as Titled;
                const copies: string[][] = [shallowCopy(input), fastShallowCopy(input)];

                expect(copies.map(Array.isArray)).toStrictEqual([true, true]);
                expect(copies.map(Object.getPrototypeOf)).toStrictEqual([null, null]);
                expect(copies.map(Object.entries)).toStrictEqual([Object.entries(input), Object.entries(input)]);
            });
        });

        describe('when the value has a `Symbol.toStringTag` getter', () => {
            it('reads an enumerable getter once', () => {
                let reads: number = 0;
                const input = Object.defineProperty(Object.create(null), Symbol.toStringTag, {
                    enumerable: true,
                    get: () => {
                        reads += 1;
                        return `tag${String(reads)}`;
                    },
                }) as Record<symbol, string>;

                expect(shallowCopy(input)[Symbol.toStringTag]).toBe('tag1');
                expect(reads).toBe(1);
            });

            it('does not read a non-enumerable getter', () => {
                const input: Record<PropertyKey, unknown> = Object.defineProperty({ a: 1 }, Symbol.toStringTag, {
                    get: () => {
                        throw new Error('Read');
                    },
                });
                shallowCopy(input)['a'] = 2;

                expect(input['a']).toBe(1);
                expect(Reflect.ownKeys(shallowCopy(input))).toStrictEqual(['a']);
            });
        });

        describe('when the value is a plain object with a non-enumerable `Symbol.toStringTag`', () => {
            it('creates a copy without the tag', () => {
                const input = Object.defineProperty({ a: 1 }, Symbol.toStringTag, { value: 'Record' });
                shallowCopy(input).a = 2;

                expect(input.a).toBe(1);
                expect(Reflect.ownKeys(shallowCopy(input))).toStrictEqual(['a']);
            });
        });

        describe('when the `Object.prototype` has a setter for a key of the value', () => {
            let calls: number;

            beforeEach(() => {
                calls = 0;
                const accessor: PropertyDescriptor = {
                    get: () => undefined,
                    set: () => {
                        calls += 1;
                    },
                    configurable: true,
                };
                // eslint-disable-next-line no-extend-native -- removed after each test
                Object.defineProperties(Object.prototype, { inherited: accessor, [inheritedKey]: accessor });
            });

            afterEach(() => {
                Reflect.deleteProperty(Object.prototype, 'inherited');
                Reflect.deleteProperty(Object.prototype, inheritedKey);
            });

            it('copies the property', () => {
                const named = JSON.parse('{"inherited":1}') as Record<string, unknown>;
                const keyed = Object.defineProperty({}, inheritedKey, { value: 1, enumerable: true });

                expect(Object.entries(shallowCopy(named))).toStrictEqual([['inherited', 1]]);
                expect(Object.getOwnPropertySymbols(shallowCopy(keyed))).toStrictEqual([inheritedKey]);
                expect(calls).toBe(0);
            });

            it.each([
                [],
                new Date(0),
                new Map(),
                new Set(),
                new Team([]),
            ])('copies the property of an object with a class', value => {
                const input: unknown = Object.defineProperty(value, 'inherited', { value: 1, enumerable: true });

                expect(Object.getOwnPropertyDescriptor(shallowCopy(input), 'inherited')).toHaveProperty('value', 1);
                expect(calls).toBe(0);
            });
        });

        describe('when the value is an array with a getter that hides another element', () => {
            it('replaces the hidden element with an undefined element', () => {
                expect(Object.entries(shallowCopy(hidingElement([1, 2])))).toStrictEqual([['0', 1], ['1', undefined]]);
                expect(Object.entries(shallowCopy(hidingElement(Object.assign([1, 2], { title: 'title' })))))
                    .toStrictEqual([['0', 1], ['1', undefined], ['title', 'title']]);
            });
        });

        describe('when the value is a Proxy of an array that overrides the iterator', () => {
            it('copies the stored elements', () => {
                const input: number[] = withIterator([1, 2], [9]);

                expect(Array.from(input)).toStrictEqual([9]);
                expect(shallowCopy(input)).toStrictEqual([1, 2]);
            });
        });

        describe('when the value is a Proxy of an array that reorders the keys', () => {
            it('copies the additional properties', () => {
                const sparse: number[] = [];
                sparse[1] = 2;
                const input = new Proxy(Object.assign(sparse, { title: 'title' }), {
                    ownKeys: (target): (string | symbol)[] => Reflect.ownKeys(target).reverse(),
                });

                expect(Object.entries(shallowCopy(input)))
                    .toStrictEqual([['0', undefined], ['1', 2], ['title', 'title']]);
            });
        });

        describe('when the value is a Proxy of an array that changes its length', () => {
            it('reads the length once', () => {
                expect(shallowCopy(withLengths([1, 2, 3], 3, 6))).toStrictEqual([1, 2, 3]);
                expect(shallowCopy(withLengths([1, 2, 3], 3, 1))).toStrictEqual([1, 2, 3]);
            });
        });

        describe('when the value is a Proxy of an array with a length that is not a valid length', () => {
            it.each(['3', 2.5, -1, undefined, null])('copies the stored elements', length => {
                expect(shallowCopy(withLengths([1, 2, 3], length, length))).toStrictEqual([1, 2, 3]);
            });
        });

        describe('when the value is an array with a getter that changes the length', () => {
            it('keeps the initial length', () => {
                const extended: number[] = Object.assign([1, 2], { title: 'title' });

                expect(Object.entries(shallowCopy(truncating([1, 2])))).toStrictEqual([['0', 7], ['1', undefined]]);
                expect(Object.entries(shallowCopy(truncating(extended))))
                    .toStrictEqual([['0', 7], ['1', undefined], ['title', 'title']]);
            });
        });

        describe('when a prototype has an element with the index of a hole', () => {
            it.each([Object.prototype, Array.prototype])('replaces the hole with an undefined element', prototype => {
                // eslint-disable-next-line no-sparse-arrays -- the input
                const input: unknown[] = [1, , 3];
                const hidden: number[] = Object.defineProperty([1, 2], '1', { enumerable: false });
                const copies: unknown[][] = withInheritedElement(prototype, { value: 99, writable: true }, () => [
                    shallowCopy(input),
                    shallowCopy(Object.assign([1], { title: 'title' })),
                    shallowCopy(hidden),
                ]);

                expect(copies.map(Object.entries)).toStrictEqual([
                    [['0', 1], ['1', undefined], ['2', 3]],
                    [['0', 1], ['title', 'title']],
                    [['0', 1], ['1', undefined]],
                ]);
            });
        });

        describe('when a prototype has a getter of an element', () => {
            it.each([Object.prototype, Array.prototype])('does not call the getter', prototype => {
                const getter = jest.fn<() => unknown>();
                const copies: number[][] = withInheritedElement(prototype, { get: getter }, () => [
                    shallowCopy([1, 2, 3]),
                    fastShallowCopy([1, 2, 3]),
                ]);

                expect(copies).toStrictEqual([[1, 2, 3], [1, 2, 3]]);
                expect(getter).not.toHaveBeenCalled();
            });
        });

        describe('when a getter defines a setter or a read-only property on the `Object.prototype`', () => {
            it.each([{ set: (): void => undefined }, { value: 0 }])('copies the property', inherited => {
                const input = {
                    get first(): number {
                        // eslint-disable-next-line no-extend-native -- removed after the copy
                        Object.defineProperty(Object.prototype, 'second', { ...inherited, configurable: true });
                        return 1;
                    },
                    second: 2,
                };
                let output: Record<string, number>;
                try {
                    output = shallowCopy(input);
                }
                finally {
                    Reflect.deleteProperty(Object.prototype, 'second');
                }

                expect(Object.entries(output)).toStrictEqual([['first', 1], ['second', 2]]);
            });
        });

        describe('when the `Object.prototype` has a property with the name of an option', () => {
            it('copies the rare properties', () => {
                const array: Titled = Object.assign(['a'], { title: 'title' });
                const map = Object.setPrototypeOf(new Map([['a', 1]]), null) as Map<string, number>;

                expect(withInheritedFalse('arrayProperties', () => shallowCopy(array))).toStrictEqual(array);
                expect(isMapData(withInheritedFalse('replacedPrototypes', () => shallowCopy(map)))).toBe(true);
            });
        });

        describe('when the value has a tag getter and the `Object.prototype` has a false `writable`', () => {
            it('creates a shallow copy', () => {
                const input = Object.defineProperty({ a: 1 }, Symbol.toStringTag, {
                    configurable: true,
                    get: () => 'Custom',
                });
                const output = withInheritedFalse('writable', () => shallowCopy(input));

                expect(output).not.toBe(input);
                expect(Object.entries(output)).toStrictEqual([['a', 1]]);
            });
        });

        describe('when the value is a Proxy that changes its prototype', () => {
            it.each([
                { a: 1 },
                new Team(['a']),
                ['a'],
                Object.assign(['a'], { title: 'title' }),
                arrayOfHole(),
            ])('reads the prototype once', input => {
                const prototype: unknown = Object.getPrototypeOf(input);
                const getPrototypeOf = jest.fn<() => Date | Record<string, unknown>>(() => Date.prototype);
                const copies: unknown[] = [shallowCopy, fastShallowCopy].map(copyOf => {
                    getPrototypeOf.mockReturnValueOnce(prototype as Record<string, unknown>);
                    return copyOf(new Proxy(input as Record<string, unknown>, { getPrototypeOf }));
                });

                expect(getPrototypeOf).toHaveBeenCalledTimes(2);
                expect(copies.map(Object.getPrototypeOf)).toStrictEqual([prototype, prototype]);
            });
        });

        describe('when the value is a Proxy that changes its keys', () => {
            it.each([
                { a: 1 },
                { a: 1, [Symbol.toStringTag]: 'Custom' },
                new Team(['a']),
                ['a'],
                Object.assign(['a'], { title: 'title' }),
                arrayOfHole(),
            ])('reads the keys once', input => {
                const ownKeys = jest.fn<() => (string | symbol)[]>(() => []);
                ownKeys.mockReturnValueOnce(Reflect.ownKeys(input));
                const output: unknown = shallowCopy(new Proxy(input as Record<string, unknown>, { ownKeys }));

                expect(output).toStrictEqual(shallowCopy(input));
                expect(ownKeys).toHaveBeenCalledTimes(1);
            });
        });

        describe('when the prototype of an array changes with the read of the length', () => {
            it('keeps the first prototype', () => {
                const inputs: unknown[][] = [['a'], Object.assign(['a'], { title: 'title' }), arrayOfHole()];
                const copies: unknown[][] = inputs.map(input => shallowCopy(new Proxy(input, {
                    get: (target, key): unknown => Reflect.get(Object.setPrototypeOf(target, null) as unknown[], key),
                })));

                expect(copies.map(Array.isArray)).toStrictEqual([true, true, true]);
                expect(copies.map(Object.getPrototypeOf))
                    .toStrictEqual([Array.prototype, Array.prototype, Array.prototype]);
            });
        });

        describe('when a getter replaces the prototype of the value', () => {
            it('keeps the first prototype', () => {
                const outputs: unknown[] = [new Team([]), {}, [0]].map(withReplacedPrototype).map(shallowCopy);

                expect(outputs.map(Object.getPrototypeOf))
                    .toStrictEqual([Team.prototype, Object.prototype, Array.prototype]);
            });
        });

        describe('when the value is a Proxy of a Date that throws for an absent property', () => {
            it('returns the original Proxy', () => {
                const local: Date = strict(new Date(0));
                const foreign: Date = strict(runInNewContext('new Date(0)') as Date);

                expect(shallowCopy(local)).toBe(local);
                expect(shallowCopy(foreign)).toBe(foreign);
            });
        });

        describe('when the value is a Date, a Map, or a Set with a replaced prototype', () => {
            it.each([
                { prototype: null },
                { prototype: Object.prototype },
                { prototype: Object.create(null) as Record<string, unknown> },
                { prototype: Team.prototype },
                { prototype: Detached.prototype },
                { prototype: Rootless.prototype },
            ])('copies the data', ({ prototype }) => {
                const tag: PropertyDescriptor = { value: 'Custom', configurable: true, writable: true };
                const date = Object.setPrototypeOf(new Date(1), prototype) as Date;
                const map = Object.setPrototypeOf(new Map([['a', 1]]), prototype) as Map<string, number>;
                const set = Object.setPrototypeOf(new Set(['a']), prototype) as Set<string>;
                const tagged = Object.defineProperty(new Date(1), Symbol.toStringTag, { ...tag, enumerable: true });

                expect(Date.prototype.getTime.call(shallowCopy(date))).toBe(1);
                expect(Map.prototype.get.call(shallowCopy(map), 'a')).toBe(1);
                expect(Set.prototype.has.call(shallowCopy(set), 'a')).toBe(true);
                expect(Object.getPrototypeOf(shallowCopy(map))).toBe(prototype);
                expect(Date.prototype.getTime.call(shallowCopy(Object.setPrototypeOf(tagged, prototype) as Date)))
                    .toBe(1);
            });
        });

        describe('when the value is a typed array with a replaced prototype', () => {
            it.each([
                { prototype: null },
                { prototype: Object.prototype },
                { prototype: Object.create(null) as Record<string, unknown> },
                { prototype: Team.prototype },
            ])('creates an ordinary object with the elements as properties', ({ prototype }) => {
                const input = Object.setPrototypeOf(new Uint8Array([1, 2]), prototype) as Uint8Array;
                const output: Uint8Array = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(ArrayBuffer.isView(output)).toBe(false);
                expect(Object.getPrototypeOf(output)).toBe(prototype);
                expect(Object.entries(output)).toStrictEqual([['0', 1], ['1', 2]]);
            });
        });

        describe('when the value is the `arguments` of a function with an own `Symbol.toStringTag`', () => {
            it.each([true, false])('returns the original `arguments`', enumerable => {
                const tag: PropertyDescriptor = { enumerable, value: 'Custom' };
                const input: IArguments = Object.defineProperty(argumentsOf(1, 2), Symbol.toStringTag, tag);

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when a getter hides an element and makes a named property enumerable', () => {
            it('copies the property with its name', () => {
                const input: number[] = [0, 2];
                Object.defineProperties(input, {
                    0: {
                        get: () => {
                            Object.defineProperties(input, {
                                1: { enumerable: false },
                                title: { enumerable: true },
                            });
                            return 1;
                        },
                    },
                    title: { configurable: true, value: 'title' },
                });

                expect(Object.entries(shallowCopy(input)))
                    .toStrictEqual([['0', 1], ['1', undefined], ['title', 'title']]);
            });
        });

        describe('when a getter makes the own `__proto__` property enumerable', () => {
            it('copies the property and keeps the prototype', () => {
                const output: Record<string, unknown> = shallowCopy(revealingPrototype({ a: 1 }));

                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
                expect(Object.entries(output)).toStrictEqual([['first', 0], ['__proto__', { a: 1 }]]);
            });
        });

        describe('when the value is a Proxy of a tagged record and throws for `isExtensible`', () => {
            it('creates a shallow copy', () => {
                const input = Object.defineProperty({ a: 1 }, Symbol.toStringTag, { value: 'Custom' });
                shallowCopy(notCheckable(input)).a = 2;

                expect(input.a).toBe(1);
            });
        });

        describe('when a Proxy throws for `isExtensible` and its record has only non-configurable properties', () => {
            it('creates a shallow copy', () => {
                const input: { a?: number; } = Object.defineProperties({}, {
                    a: { enumerable: true, value: 1, writable: true },
                    [Symbol.toStringTag]: { value: 'Custom' },
                });
                shallowCopy(notCheckable(input)).a = 2;

                expect(input.a).toBe(1);
            });
        });

        describe('when the value is a tagged record with the same properties as a sealed namespace', () => {
            const input = Object.defineProperties({}, {
                a: { enumerable: true, value: 1, writable: true },
                hidden: { value: true },
                [Symbol.toStringTag]: { value: 'Custom' },
            });

            it('creates a shallow copy', () => {
                expect(shallowCopy(input)).not.toBe(input);
                expect(Object.entries(shallowCopy(input))).toStrictEqual([['a', 1]]);
            });

            it('returns a Proxy that throws for `isExtensible`', () => {
                const proxy = notCheckable(input);

                expect(shallowCopy(proxy)).toBe(proxy);
            });
        });

        describe('when the value is a tagged record that is not extensible and has a configurable symbol key', () => {
            it('creates a shallow copy', () => {
                const input = Object.preventExtensions(Object.defineProperties({ [inheritedKey]: 1 }, {
                    hidden: { value: true },
                    [Symbol.toStringTag]: { value: 'Custom' },
                }));
                const output = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Reflect.get(output, inheritedKey)).toBe(1);
            });
        });

        describe('when the value is a Proxy that throws for `has`', () => {
            it('creates a shallow copy of a record and of a class instance', () => {
                const record = new Proxy({ a: 1 }, { has: throwProxyError });
                const team = new Proxy(new Team([]), { has: throwProxyError });

                expect(shallowCopy(record)).not.toBe(record);
                expect(shallowCopy(record)).toStrictEqual({ a: 1 });
                expect(shallowCopy(team)).not.toBe(team);
                expect(shallowCopy(team)).toBeInstanceOf(Team);
            });
        });

        describe('when the value is a Proxy of a tagged value and throws for `has`', () => {
            it('reads the enumerable getter of a record once', () => {
                const getter = jest.fn<() => string>().mockReturnValueOnce('Object').mockReturnValue('Custom');
                const tag: PropertyDescriptor = { configurable: true, enumerable: true, get: getter };
                const input = new Proxy(Object.defineProperty({ a: 1 }, Symbol.toStringTag, tag), {
                    has: throwProxyError,
                });
                const output = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Reflect.get(output, Symbol.toStringTag)).toBe('Object');
                expect(getter).toHaveBeenCalledTimes(1);
            });

            it('does not read the getter of a class', () => {
                const getter = jest.fn<() => string>();

                class Observed {
                    public get [Symbol.toStringTag](): string {
                        return getter();
                    }
                }

                const input: Observed = new Proxy(new Observed(), { has: throwProxyError });

                expect(shallowCopy(input)).toBe(input);
                expect(getter).not.toHaveBeenCalled();
            });
        });

        describe('when the value is a Proxy of a tagged record and throws for an absent property', () => {
            it('creates a shallow copy', () => {
                const input = withOwnDescriptors({ a: 1, [Symbol.toStringTag]: 'Custom' });

                expect(shallowCopy(input)).not.toBe(input);
                expect(shallowCopy(input)).toStrictEqual({ a: 1, [Symbol.toStringTag]: 'Custom' });
            });
        });

        describe('when the value is a revoked Proxy', () => {
            it.each([{ a: 1 }, ['a'], new Date(0)])('throws an error', input => {
                expect(() => shallowCopy(revoked(input))).toThrow(TypeError);
                expect(() => fastShallowCopy(revoked(input))).toThrow(TypeError);
            });

            it('returns a Proxy of a function', () => {
                const input: () => void = revoked(() => undefined);

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is a Proxy that throws for its prototype', () => {
            it.each([{ a: 1 }, ['a'], new Date(0)])('throws the error of the Proxy', value => {
                const input: unknown = new Proxy(value, { getPrototypeOf: throwProxyError });

                expect(() => shallowCopy(input)).toThrow('Proxy');
                expect(() => fastShallowCopy(input)).toThrow('Proxy');
            });
        });

        describe('when the value is a Proxy that throws for its keys', () => {
            it.each([{ a: 1 }, ['a'], new Team(['a'])])('throws the error of the Proxy', value => {
                const input: unknown = new Proxy(value, { ownKeys: throwProxyError });

                expect(() => shallowCopy(input)).toThrow('Proxy');
            });

            it('returns a Proxy of a Date', () => {
                const input: Date = new Proxy(new Date(0), { ownKeys: throwProxyError });

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when a getter of the value throws', () => {
            it.each([{}, [], new Date(0), new Team(['a'])])('throws the error of the getter', value => {
                const title: PropertyDescriptor = { enumerable: true, get: throwProxyError };
                const input: unknown = Object.defineProperty(value, 'title', title);

                expect(() => shallowCopy(input)).toThrow('Proxy');
            });
        });

        describe('when the value is a frozen record with a non-enumerable tag', () => {
            it('creates a shallow copy', () => {
                const input = Object.freeze(Object.defineProperty({ a: 1 }, Symbol.toStringTag, { value: 'Custom' }));

                expect(shallowCopy(input)).not.toBe(input);
                expect(Object.entries(shallowCopy(input))).toStrictEqual([['a', 1]]);
            });
        });

        describe('when the value is a sealed or frozen built-in namespace', () => {
            it('returns the same value', () => {
                const inputs = runInNewContext(
                    '[Object.freeze(Math), Object.seal(JSON), Object.freeze(Reflect), Object.freeze(Intl)]',
                ) as unknown[];

                expect(inputs.filter(input => shallowCopy(input) !== input)).toStrictEqual([]);
            });
        });

        describe('when the value is a Proxy of a frozen built-in namespace and throws for the properties', () => {
            it('returns the same Proxy', () => {
                const math = runInNewContext('Object.freeze(Math)') as Math;
                const inputs: Math[] = [
                    new Proxy(math, { getOwnPropertyDescriptor: throwProxyError }),
                    new Proxy(math, { has: throwProxyError }),
                    new Proxy(math, { ownKeys: throwProxyError }),
                    withBlockedMethod(math, 'sqrt'),
                ];

                expect(inputs.filter(input => shallowCopy(input) !== input)).toStrictEqual([]);
            });
        });

        describe('when the value is a Proxy of a frozen built-in namespace and throws for `isExtensible`', () => {
            it('returns the same Proxy', () => {
                const input: Math = notCheckable(runInNewContext('Object.freeze(Math)') as Math);

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is a tagged record with a non-enumerable `callee` property', () => {
            it('creates a shallow copy', () => {
                const input = Object.defineProperty({ a: 1, [Symbol.toStringTag]: 'Custom' }, 'callee', { value: 'a' });
                const dictionary = Object.setPrototypeOf({ ...input }, null) as Record<string, number>;
                Object.defineProperty(dictionary, 'callee', { value: 'a' });
                shallowCopy(input).a = 2;
                shallowCopy(dictionary)['a'] = 2;

                expect(input.a).toBe(1);
                expect(dictionary['a']).toBe(1);
            });
        });

        describe('when the value is a Proxy of a plain object that throws for an absent property', () => {
            it('creates a shallow copy', () => {
                const input: Record<string, number> = strict({ a: 1 });

                expect(shallowCopy(input)).not.toBe(input);
                expect(shallowCopy(input)).toStrictEqual({ a: 1 });
            });
        });

        describe('when the value is an array with a hole that hides an inherited element', () => {
            it('replaces the hole with an undefined element', () => {
                const input: TitledArray = new TitledArray(1);
                const prototype = Object.create(TitledArray.prototype, { 0: { value: 'inherited' } }) as TitledArray;
                Object.setPrototypeOf(input, prototype);

                expect(input[0]).toBe('inherited');
                expect(Object.entries(shallowCopy(input)).slice(0, 1)).toStrictEqual([['0', undefined]]);
            });
        });

        describe('when the value is an array with a non-enumerable element', () => {
            it('replaces the element with an undefined element', () => {
                const input: string[] = Object.defineProperty([], '0', { value: 'hidden' });

                expect(Object.entries(shallowCopy(input))).toStrictEqual([['0', undefined]]);
            });
        });

        describe('when the value is an object with a getter that shows another property', () => {
            it('copies the shown property', () => {
                const input: Record<string, unknown> = Object.defineProperty({}, 'first', {
                    get: () => {
                        Object.defineProperty(input, 'second', { enumerable: true });
                        return 1;
                    },
                    enumerable: true,
                });
                Object.defineProperty(input, 'second', { value: 2, configurable: true });

                expect(shallowCopy(input)).toStrictEqual({ first: 1, second: 2 });
            });
        });

        describe('when the value only inherits the prototype of a built-in class', () => {
            it('returns the original object', () => {
                const date = Object.create(Date.prototype) as Date;
                const map = Object.create(Map.prototype) as Map<string, number>;
                const set = Object.create(Set.prototype) as Set<string>;

                expect(shallowCopy(date)).toBe(date);
                expect(shallowCopy(map)).toBe(map);
                expect(shallowCopy(set)).toBe(set);
            });
        });

        describe('when the value is a RegExp or an Error with the `Object` tag', () => {
            it('returns the original object', () => {
                const regExp = Object.assign(/regexp/u, { [Symbol.toStringTag]: 'Object' });
                const error = Object.assign(new Error('error'), { [Symbol.toStringTag]: 'Object' });

                expect(shallowCopy(regExp)).toBe(regExp);
                expect(shallowCopy(error)).toBe(error);
            });
        });

        describe('when the value is an instance of a Date subclass with a custom `Symbol.toStringTag`', () => {
            it('creates a copy of the subclass', () => {
                const input = Object.assign(new TitledDate(1), { [Symbol.toStringTag]: 'Custom' });
                const output = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(TitledDate);
                expect(output.getTime()).toBe(1);
                expect(output[Symbol.toStringTag]).toBe('Custom');
            });
        });

        describe('when the value is an object with a getter that hides another property', () => {
            it('does not copy the hidden property', () => {
                const input: Record<string, unknown> = Object.defineProperty({}, 'first', {
                    get: () => {
                        Object.defineProperty(input, 'second', { enumerable: false });
                        return 1;
                    },
                    enumerable: true,
                });
                input['second'] = 2;

                expect(shallowCopy(input)).toStrictEqual({ first: 1 });
            });
        });

        describe('when the value is a function with the `Object` tag', () => {
            it('returns the original function', () => {
                const input = Object.assign(() => 'called', { [Symbol.toStringTag]: 'Object' });

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is an object with a getter that deletes another property', () => {
            it('does not copy the deleted property', () => {
                const input: { first?: number; second?: number; } = Object.defineProperty({}, 'first', {
                    get: () => {
                        delete input.second;
                        return 1;
                    },
                    enumerable: true,
                });
                input.second = 2;

                expect(shallowCopy(input)).toStrictEqual({ first: 1 });
            });
        });

        describe('when the value is an instance of a class with a private field', () => {
            it('creates a copy without the private field', () => {
                const input: Secret = new Secret();
                const output: Secret = shallowCopy(input);

                expect(input.value()).toBe('secret');
                expect(output).toBeInstanceOf(Secret);
                expect(() => output.value()).toThrow(TypeError);
            });
        });

        describe('when the value is an instance of a class with a custom `Symbol.toStringTag`', () => {
            it('returns the original object', () => {
                const input: Tagged = new Tagged();

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is an instance of a tagged class that extends `null`', () => {
            it('returns the original object', () => {
                const input = Object.create(Rootless.prototype) as Rootless;

                expect(shallowCopy(input)).toBe(input);
            });
        });

        describe('when the value is an instance of a class that extends `null`', () => {
            it('creates a shallow copy with the same prototype', () => {
                const input = Object.assign(Object.create(Detached.prototype) as Detached, { members: ['a'] });
                const output: Detached = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Object.getPrototypeOf(output)).toBe(Detached.prototype);
                expect(output.size()).toBe(1);
            });
        });

        describe('when the value is an object with a prototype that does not have a prototype', () => {
            it('creates a shallow copy', () => {
                const prototype = Object.create(null) as Record<string, unknown>;
                const input = Object.assign(Object.create(prototype) as Record<string, unknown>, { a: 1 });
                const output = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Object.entries(output)).toStrictEqual([['a', 1]]);
                expect(Object.getPrototypeOf(output)).toBe(prototype);
            });
        });

        describe('when the value is a null-prototype object with a custom `Symbol.toStringTag`', () => {
            it('creates a shallow copy with a null prototype', () => {
                const input = Object.create(null) as Record<symbol, string>;
                input[Symbol.toStringTag] = 'Custom';
                const output: Record<symbol, string> = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(Object.getPrototypeOf(output)).toBeNull();
                expect(output[Symbol.toStringTag]).toBe('Custom');
            });
        });

        describe('when the value is a plain object with a custom `Symbol.toStringTag`', () => {
            it('creates a shallow copy', () => {
                const input: Record<symbol, string> = { [Symbol.toStringTag]: 'Map' };
                const output: Record<symbol, string> = shallowCopy(input);

                expect(output).not.toBe(input);
                expect(output[Symbol.toStringTag]).toBe('Map');
            });
        });

        describe('when the value is a built-in prototype', () => {
            it('creates a copy of `Date.prototype` as of a record', () => {
                const output: Date = shallowCopy(Date.prototype);

                expect(output).not.toBe(Date.prototype);
                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
            });

            it('returns `TypeError.prototype` and `Number.prototype`', () => {
                expect(shallowCopy(TypeError.prototype)).toBe(TypeError.prototype);
                expect(shallowCopy(Number.prototype)).toBe(Number.prototype);
            });
        });

        describe('when the value is a string', () => {
            it('returns the original string', () => {
                let input: string = '3.14';
                const output: string = shallowCopy(input);

                expect(output).toBe(input);

                input += '15';

                expect(output).not.toStrictEqual(input);
                expect(output).not.toBe(input);
            });
        });

        describe('when the value is a Date', () => {
            it('returns a copy', () => {
                const input: Date = new Date('2020-01-01T00:00:00Z');
                const output: Date = shallowCopy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.setFullYear(2021);

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a Map', () => {
            it('returns a copy', () => {
                const input: Map<string, number> = new Map([['pi', Math.PI]]);
                const output: Map<string, number> = shallowCopy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.delete('pi');

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a Set', () => {
            it('returns a copy', () => {
                const input: Set<number> = new Set([0, 1, Math.PI]);
                const output: Set<number> = shallowCopy(input);

                expect(output).toStrictEqual(input);
                expect(output).not.toBe(input);

                input.delete(0);

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is undefined', () => {
            it('returns undefined', () => {
            // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- testing undefined value
                expect(shallowCopy(undefined)).toBeUndefined();
            });
        });

        describe('when the value is null', () => {
            it('returns null', () => {
                expect(shallowCopy(null)).toBeNull();
            });
        });

        describe('when the value is boolean true', () => {
            it('returns true', () => {
                expect(shallowCopy(true)).toBe(true);
            });
        });

        describe('when the value is boolean false', () => {
            it('returns false', () => {
                expect(shallowCopy(false)).toBe(false);
            });
        });

        describe('when the value is a number', () => {
            it('returns the original number', () => {
                expect(shallowCopy(Math.PI)).toBe(Math.PI);
                expect(shallowCopy(Number.POSITIVE_INFINITY)).toBe(Number.POSITIVE_INFINITY);
                expect(shallowCopy(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
            });
        });

        describe('when the value is a NaN', () => {
            it('returns NaN', () => {
                expect(shallowCopy(Number.NaN)).toBe(Number.NaN);
            });
        });
    });
});

describe(shallowCopyOf, () => {
    describe('when the options are empty', () => {
        it('copies the rare properties', () => {
            const map = Object.setPrototypeOf(new Map([['a', 1]]), null) as Map<string, number>;

            expect(shallowCopyOf(Object.assign(['a'], { title: 'title' }), {}).title).toBe('title');
            expect(Map.prototype.get.call(shallowCopyOf(map, {}), 'a')).toBe(1);
        });
    });

    describe('when the `arrayProperties` are false', () => {
        const options: ShallowCopyOptions = { arrayProperties: false };

        it('copies only the elements of an array', () => {
            const input: string[] = Object.assign(['a', 'b'], { title: 'title' });
            const output: string[] = shallowCopyOf(input, options);

            expect(output).not.toBe(input);
            expect(Object.entries(output)).toStrictEqual([['0', 'a'], ['1', 'b']]);
        });

        it('copies the properties of an instance of an Array subclass', () => {
            const input: TitledArray = new TitledArray('a', 'b');
            input.title = 'title';
            const output: string[] = shallowCopyOf(input, options);

            expect(output).toBeInstanceOf(TitledArray);
            expect(output).toHaveProperty('title', 'title');
        });
    });

    describe('when the `replacedPrototypes` are false', () => {
        it('copies a Map with a replaced prototype as an ordinary object', () => {
            const input = Object.setPrototypeOf(new Map([['a', 1]]), null) as Map<string, number>;
            const output: Map<string, number> = shallowCopyOf(input, { replacedPrototypes: false });

            expect(output).not.toBe(input);
            expect(isMapData(output)).toBe(false);
        });

        it('copies a Set with a replaced prototype as an ordinary object', () => {
            const input = Object.setPrototypeOf(new Set(['a']), null) as Set<string>;
            const output: Set<string> = shallowCopyOf(input, { replacedPrototypes: false });

            expect(output).not.toBe(input);
            expect(isSetData(output)).toBe(false);
        });
    });

    describe('when the type of the options does not declare the `arrayProperties`', () => {
        it('returns the type of the value', () => {
            const input: Titled = Object.assign(['a'], { title: 'title' });
            const options: Pick<ShallowCopyOptions, 'replacedPrototypes'> = { arrayProperties: false } as unknown as
                Pick<ShallowCopyOptions, 'replacedPrototypes'>;
            const direct: Titled = shallowCopyOf(input, options);
            const curried: Titled = shallowCopyWith(options)(input);

            expect(direct).not.toHaveProperty('title');
            expect(curried).not.toHaveProperty('title');
        });
    });

    describe('when the value of the `arrayProperties` is not known', () => {
        it('returns an array type without the additional properties', () => {
            const input: Titled = Object.assign(['a'], { title: 'title' });
            const options: ShallowCopyOptions = {};
            // @ts-expect-error -- TS2322: Type 'string[]' is not assignable to type 'Titled'.
            const inexact: Titled = shallowCopyOf(input, options);
            const exact: Titled = shallowCopyOf(input, {});

            expect([inexact, exact]).toStrictEqual([input, input]);
        });
    });

    describe('when the options are a dictionary', () => {
        it('returns an array type without the additional properties', () => {
            const input: Titled = Object.assign(['a'], { title: 'title' });
            const options: Record<string, boolean> = { arrayProperties: false };
            // @ts-expect-error -- TS2322: Type 'string[]' is not assignable to type 'Titled'.
            const direct: Titled = shallowCopyOf(input, options);
            // @ts-expect-error -- TS2322: Type 'string[]' is not assignable to type 'Titled'.
            const curried: Titled = shallowCopyWith(options)(input);

            expect(direct).not.toHaveProperty('title');
            expect(curried).not.toHaveProperty('title');
        });
    });

    describe('when the value is a Map with the prototype of a tagged class that extends `null`', () => {
        it('copies the entries with any options', () => {
            const input = Object.setPrototypeOf(new Map([['a', 1]]), Rootless.prototype) as Map<string, number>;
            const output: Map<string, number> = shallowCopyOf(input, { replacedPrototypes: false });

            expect(output).not.toBe(input);
            expect(Map.prototype.get.call(output, 'a')).toBe(1);
        });
    });

    describe('when the value is a tagged Map with the prototype of a class', () => {
        it('copies the entries with any options', () => {
            const input = Object.setPrototypeOf(new Map([['a', 1]]), Team.prototype) as Map<string, number>;
            Object.assign(input, { [Symbol.toStringTag]: 'Custom' });
            const output: Map<string, number> = shallowCopyOf(input, { replacedPrototypes: false });

            expect(output).not.toBe(input);
            expect(Map.prototype.get.call(output, 'a')).toBe(1);
        });
    });
});

describe(shallowCopyWith, () => {
    describe('shallowCopyWith(options)', () => {
        it('creates a function that copies a value with the options', () => {
            const input: (string[] & { title: string; })[] = [Object.assign(['a'], { title: 'title' })];

            expect(input.map(shallowCopyWith({ arrayProperties: false }))[0]).not.toHaveProperty('title');
            expect(input.map(shallowCopyWith({}))[0].title).toBe('title');
        });

        it('applies `replacedPrototypes` independently of `arrayProperties`', () => {
            const input = Object.setPrototypeOf(new Map([['a', 1]]), null) as Map<string, number>;
            const withEntries = shallowCopyWith({ arrayProperties: false })(input);
            const withoutEntries = shallowCopyWith({ replacedPrototypes: false })(input);

            expect(Map.prototype.get.call(withEntries, 'a')).toBe(1);
            expect(isMapData(withoutEntries)).toBe(false);
        });

        it('creates a function that returns an array type without the additional properties', () => {
            const input: Titled = Object.assign(['a'], { title: 'title' });
            // @ts-expect-error -- TS2322: Type 'string[]' is not assignable to type 'Titled'.
            const inexact: Titled = shallowCopyWith({ arrayProperties: false })(input);
            const exact: Titled = shallowCopyWith({ arrayProperties: true, replacedPrototypes: false })(input);

            expect(inexact).not.toHaveProperty('title');
            expect(exact).toHaveProperty('title', 'title');
        });
    });
});

describe(fastShallowCopy, () => {
    it('copies regular values as `shallowCopy()` does', () => {
        const inputs: unknown[] = [
            ['a', undefined],
            { a: 1 },
            new Date(1),
            new Map([['a', 1]]),
            new Set(['a']),
            new Team(['a']),
            new TitledArray('a', 'b'),
            Object.assign(Object.create(null) as Record<string, number>, { a: 1 }),
            1,
            null,
        ];

        expect(inputs.map(fastShallowCopy)).toStrictEqual(inputs.map(shallowCopy));
        expect(inputs.slice(0, -2).filter(input => fastShallowCopy(input) === input)).toStrictEqual([]);
    });

    it('does not copy the additional properties of an array', () => {
        expect(Object.entries(fastShallowCopy(Object.assign(['a'], { title: 'title' })))).toStrictEqual([['0', 'a']]);
    });

    it.each([
        { prototype: null },
        { prototype: Object.prototype },
        { prototype: Object.create(null) as Record<string, unknown> },
        { prototype: Team.prototype },
    ])('does not copy the data of a Map or a Set with a replaced prototype', ({ prototype }) => {
        const map = Object.setPrototypeOf(new Map([['a', 1]]), prototype) as Map<string, number>;
        const set = Object.setPrototypeOf(new Set(['a']), prototype) as Set<string>;

        expect(fastShallowCopy(map)).not.toBe(map);
        expect(isMapData(fastShallowCopy(map))).toBe(false);
        expect(fastShallowCopy(set)).not.toBe(set);
        expect(isSetData(fastShallowCopy(set))).toBe(false);
    });

    it('copies the data of a null-prototype Map or Set with a non-enumerable tag', () => {
        const tag: PropertyDescriptor = { value: 'Custom' };
        const map = Object.setPrototypeOf(new Map([['a', 1]]), null) as Map<string, number>;
        const set = Object.setPrototypeOf(new Set(['a']), null) as Set<string>;
        Object.defineProperty(map, Symbol.toStringTag, tag);
        Object.defineProperty(set, Symbol.toStringTag, tag);

        expect(Map.prototype.get.call(fastShallowCopy(map), 'a')).toBe(1);
        expect(Set.prototype.has.call(fastShallowCopy(set), 'a')).toBe(true);
    });

    it('copies the elements of a Proxy of an array that throws for its keys', () => {
        expect(fastShallowCopy(new Proxy(['a'], { ownKeys: throwProxyError }))).toStrictEqual(['a']);
    });

    it('copies only the elements up to the length that a Proxy of an array reports', () => {
        expect(fastShallowCopy(withLengths([1, 2, 3], 1, 1))).toStrictEqual([1]);
    });

    it('copies a non-enumerable element', () => {
        const input: number[] = Object.defineProperty([1, 2], '1', { enumerable: false });

        expect(Object.entries(fastShallowCopy(input))).toStrictEqual([['0', 1], ['1', 2]]);
    });

    it.each([
        { a: 1 },
        { a: 1, [Symbol.toStringTag]: 'Custom' },
        new Team(['a']),
    ])('reads the keys of a Proxy once', input => {
        const ownKeys = jest.fn<() => (string | symbol)[]>(() => []);
        ownKeys.mockReturnValueOnce(Reflect.ownKeys(input));
        const output: unknown = fastShallowCopy(new Proxy(input as Record<string, unknown>, { ownKeys }));

        expect(output).toStrictEqual(shallowCopy(input));
        expect(ownKeys).toHaveBeenCalledTimes(1);
    });

    it('does not copy the additional properties of an array from another realm', () => {
        const input = runInNewContext("Object.assign([1], { title: 'title' })") as number[];
        const output: number[] = fastShallowCopy(input);

        expect(Object.entries(output)).toStrictEqual([['0', 1]]);
        expect(Object.getPrototypeOf(output)).toBe(Object.getPrototypeOf(input));
    });

    it('copies all elements of an array with a custom iterator', () => {
        const input: [string, number] = Object.assign<[string, number], Partial<Iterable<string>>>(['a', 1], {
            [Symbol.iterator]: () => ['b'].values(),
        });
        const output: [string, number] = fastShallowCopy(input);

        expect(output).toStrictEqual(['a', 1]);
        expect(fastShallowCopy(withIterator([1, 2], [3]))).toStrictEqual([1, 2]);
    });

    it('reads an inherited element of a hole once', () => {
        const getter = jest.fn<() => number>().mockReturnValueOnce(2);
        // eslint-disable-next-line no-sparse-arrays -- the input
        const input: unknown[] = [1, , 3];
        const output: unknown[] = withInheritedElement(Array.prototype, { get: getter }, () => fastShallowCopy(input));

        expect(output).toStrictEqual([1, 2, 3]);
        expect(getter).toHaveBeenCalledTimes(1);
    });

    it.each([2, 10001, 200_000])('reads the length of an array of %d elements before the elements', length => {
        const input: number[] = Array.from({ length }, () => 0);
        Object.defineProperty(input, 0, {
            get: (): number => {
                input.length = 1;
                return 7;
            },
        });
        const output: number[] = fastShallowCopy(input);

        expect(output).toHaveLength(length);
        expect([output[0], output[length - 1]]).toStrictEqual([7, undefined]);
    });

    it.each([
        { length: '3', elements: [1, 2, 3] },
        { length: 2.5, elements: [1, 2] },
        { length: -1, elements: [] },
        { length: undefined, elements: [] },
    ])('converts the length of a Proxy of an array to a valid length', ({ length, elements }) => {
        expect(fastShallowCopy(withLengths([1, 2, 3], length, 1))).toStrictEqual(elements);
    });

    it('copies all elements of an array with a getter of the iterator', () => {
        const input: [string, number] = ['a', 1];
        const getter = jest.fn<() => unknown>();
        Object.defineProperty(input, Symbol.iterator, { get: getter });
        const output: [string, number] = fastShallowCopy(input);

        expect(output).toStrictEqual(['a', 1]);
        expect(getter).not.toHaveBeenCalled();
    });

    it('copies the additional properties of an array with a custom prototype', () => {
        const prototype: unknown = Object.setPrototypeOf([], Object.prototype);
        const input = Object.setPrototypeOf(Object.assign([1], { title: 'title' }), prototype as []) as number[];

        expect(fastShallowCopy(input)).toHaveProperty('title', 'title');
    });

    it('returns an array type without the additional properties', () => {
        const input: RegExpExecArray | null = (/b/u).exec('abc');
        // @ts-expect-error -- TS2322: Type 'string[] | null' is not assignable to type 'RegExpExecArray | null'.
        const output: RegExpExecArray | null = fastShallowCopy(input);
        const elements: string[] | null = fastShallowCopy(input);
        const pair: [string, number] = fastShallowCopy<[string, number]>(['a', 1]);

        expect(output).not.toHaveProperty('index');
        expect(elements).toStrictEqual(['b']);
        expect(pair).toStrictEqual(['a', 1]);
    });

    it('returns a type that is not assignable to a type parameter', () => {
        expect(fastCopyOfType(Object.assign(['a'], { title: 'title' }))).not.toHaveProperty('title');
    });
});

describe(copyKind, () => {
    it('returns the kind by the internal data of the value', () => {
        const kinds: CopyKind[] = ['array', 'date', 'map', 'set', 'object'];
        const foreign = runInNewContext('[[], new Date(0), new Map(), new Set(), {}]') as unknown[][];

        expect([[], new Date(0), new Map(), new Set(), {}].map(kindOf)).toStrictEqual(kinds);
        expect(foreign.map(kindOf)).toStrictEqual(kinds);
    });

    describe('when the value does not have the internal data of its class', () => {
        it('returns the other kind', () => {
            expect(kindOf(Object.create(Date.prototype) as Date)).toBe('other');
            expect(kindOf(new Proxy(new Map(), {}))).toBe('other');
            expect(kindOf(new Proxy(new Set(), {}))).toBe('other');
            expect(kindOf(/regexp/u)).toBe('other');
        });
    });

    describe('when the `arrayProperties` are false', () => {
        it('returns the `elements` kind for the `Array.prototype`', () => {
            const options: ShallowCopyOptions = { arrayProperties: false };

            expect(copyKind([], Array.prototype, options)).toBe('elements');
            expect(copyKind([], null, options)).toBe('array');
        });
    });
});

describe(contentOfKind, () => {
    it('creates a new object with the data of the value', () => {
        const array: string[] = Object.assign(['a'], { title: 'title' });

        expect(Object.entries(contentOfKind(array, 'elements'))).toStrictEqual([['0', 'a']]);
        expect(Object.entries(contentOfKind(array, 'array'))).toStrictEqual([['0', 'a'], ['title', 'title']]);
        expect(Object.entries(contentOfKind({ a: 1 }, 'object'))).toStrictEqual([['a', 1]]);
    });
});

describe(copyOfKind, () => {
    it('creates a copy with the prototype', () => {
        const team: Team = new Team(['a']);

        expect(copyOfKind(team, 'object', Team.prototype)).toStrictEqual(team);
        expect(copyOfKind(team, 'object', Team.prototype)).not.toBe(team);
        expect(copyOfKind(team, 'other', null)).toBe(team);
    });
});

describe(hasOwnFalse, () => {
    it('ignores an inherited property', () => {
        expect(hasOwnFalse({ a: false }, 'a')).toBe(true);
        expect(hasOwnFalse({ a: undefined }, 'a')).toBe(false);
        expect(hasOwnFalse(Object.create({ a: false }) as Record<string, unknown>, 'a')).toBe(false);
    });
});

describe(isPrototypeFrom, () => {
    it('finds the base prototype', () => {
        expect(isPrototypeFrom(Date.prototype, Date.prototype)).toBe(true);
        expect(isPrototypeFrom(TitledDate.prototype, Date.prototype)).toBe(true);
        expect(isPrototypeFrom(Object.prototype, Date.prototype)).toBe(false);
        expect(isPrototypeFrom(null, Date.prototype)).toBe(false);
    });
});

describe(isDateData, () => {
    it('checks the internal data of a Date', () => {
        expect(isDateData(new Date(Number.NaN))).toBe(true);
        expect(isDateData(Date.prototype)).toBe(false);
        expect(isDateData(0)).toBe(false);
    });
});

describe(isMapData, () => {
    it('checks the internal data of a Map', () => {
        expect(isMapData(new Map())).toBe(true);
        expect(isMapData(new Set())).toBe(false);
    });
});

describe(isSetData, () => {
    it('checks the internal data of a Set', () => {
        expect(isSetData(new Set())).toBe(true);
        expect(isSetData(new Map())).toBe(false);
    });
});

describe(isCompleted, () => {
    describe('when the callback returns', () => {
        it('returns true', () => {
            expect(isCompleted(() => false)).toBe(true);
        });
    });

    describe('when the callback throws', () => {
        it('returns false', () => {
            expect(isCompleted(() => {
                throw new TypeError('No data');
            })).toBe(false);
        });
    });
});

describe(isOrdinaryObject, () => {
    describe('when the value is a null-prototype object, a record, or an instance of a class', () => {
        it('returns true', () => {
            expect(isOrdinary(Object.create(null) as Record<string, unknown>)).toBe(true);
            expect(isOrdinary({})).toBe(true);
            expect(isOrdinary({ [Symbol.toStringTag]: 'Custom' })).toBe(true);
            expect(isOrdinary(new Team([]))).toBe(true);
        });
    });

    describe('when the value is a tagged instance of a class', () => {
        it('returns false', () => {
            expect(isOrdinary(new Tagged())).toBe(false);
        });
    });

    describe('when the value is a built-in object', () => {
        it('returns false', () => {
            expect(isOrdinary(Math)).toBe(false);
            expect(isOrdinary(argumentsOf(1))).toBe(false);
            expect(isOrdinary(new Error('error'))).toBe(false);
            expect(isOrdinary(new Proxy(new Error('error'), {}))).toBe(false);
        });
    });
});

describe(hasObjectTag, () => {
    it('checks the type that `Object.prototype.toString()` returns', () => {
        expect(hasObjectTag({})).toBe(true);
        expect(hasObjectTag(strict({ a: 1 }))).toBe(true);
        expect(hasObjectTag(argumentsOf(1))).toBe(false);
    });
});

describe(isRecordPrototype, () => {
    it('accepts the prototype of a record', () => {
        expect(isRecordPrototype(null)).toBe(true);
        expect(isRecordPrototype(runInNewContext('Object.prototype'))).toBe(true);
        expect(isRecordPrototype(Object.create(null))).toBe(true);
    });

    it('rejects the prototype of a class', () => {
        expect(isRecordPrototype(Team.prototype)).toBe(false);
        expect(isRecordPrototype(Rootless.prototype)).toBe(false);
    });
});

describe(hasTag, () => {
    describe('when a Proxy throws for `has`', () => {
        it('finds an own or inherited tag', () => {
            const inputs: Record<symbol, unknown>[] = [
                {},
                { [Symbol.toStringTag]: 'Custom' },
                Object.create({ [Symbol.toStringTag]: 'Custom' }) as Record<symbol, unknown>,
                Object.create(null) as Record<symbol, unknown>,
            ];

            expect(inputs.map(isTagged))
                .toStrictEqual([false, true, true, false]);
        });
    });
});

describe(hasInheritedTag, () => {
    it('finds a tag in the prototype and its prototypes', () => {
        expect(hasInheritedTag(Map.prototype)).toBe(true);
        expect(hasInheritedTag(Object.create(Map.prototype))).toBe(true);
        expect(hasInheritedTag(Object.prototype)).toBe(false);
        expect(hasInheritedTag(null)).toBe(false);
    });
});

describe(ownDescriptor, () => {
    it('returns the descriptor of an own property', () => {
        expect(ownDescriptor(['a'], 'length')).toHaveProperty('enumerable', false);
        expect(ownDescriptor(['a'], '0')).toHaveProperty('value', 'a');
        expect(ownDescriptor([], 'map')).toBeUndefined();
    });

    describe('when a Proxy throws for the property', () => {
        it('returns undefined', () => {
            expect(ownDescriptor(withOwnDescriptors({}), 'callee')).toBeUndefined();
        });
    });
});

describe(isTaggedBuiltIn, () => {
    it('finds a Date and the `arguments` of a function', () => {
        expect(isTaggedBuiltIn(new Date(0))).toBe(true);
        expect(isTaggedBuiltIn(argumentsOf(1))).toBe(true);
        expect(isTaggedBuiltIn({ callee: 'a', length: 0, [Symbol.iterator]: undefined })).toBe(false);
        expect(isTaggedBuiltIn(Object.defineProperty({}, 'callee', { value: 'a' }))).toBe(false);
    });
});

describe(hasNamespaceTag, () => {
    describe('when the value has the tag of a built-in namespace', () => {
        it('returns true', () => {
            expect([Math, JSON, Reflect, Atomics, Intl].map(isNamespace)).not.toContain(false);
            expect(isNamespace(
                Object.create(null, { [Symbol.toStringTag]: { value: 'Module' } }) as Record<string, unknown>,
            )).toBe(true);
        });
    });

    describe('when the value has a custom tag or does not have a tag', () => {
        it('returns false', () => {
            expect(isNamespace({})).toBe(false);
            expect(isNamespace({ [Symbol.toStringTag]: 'Custom' })).toBe(false);
            expect(isNamespace(Object.freeze({ [Symbol.toStringTag]: 'Custom' }))).toBe(false);
            expect(isNamespace(Object.defineProperty({}, Symbol.toStringTag, { value: 'Custom' }))).toBe(false);
        });
    });
});

describe(isExtensible, () => {
    it('rejects a Proxy that throws for the check', () => {
        expect(isExtensible({})).toBe(true);
        expect(isExtensible(Object.preventExtensions({}))).toBe(false);
        expect(isExtensible(notCheckable({}))).toBe(false);
    });
});

describe(isSealedNamespace, () => {
    it('accepts a sealed or frozen object with a non-enumerable property', () => {
        const input = Object.defineProperty({ a: 1 }, 'b', { value: 1 });

        expect(isSealedNamespace(input)).toBe(false);
        expect(isSealedNamespace(Object.preventExtensions(input))).toBe(false);
        expect(isSealedNamespace(Object.seal(input))).toBe(true);
        expect(isSealedNamespace(Object.freeze(input))).toBe(true);
        expect(isSealedNamespace(Object.freeze({ a: 1 }))).toBe(false);
    });
});

describe(hasSealedMethods, () => {
    it('checks the attributes of all properties', () => {
        const method: PropertyDescriptor = { configurable: false, enumerable: false };
        const constant: PropertyDescriptor = { configurable: false, enumerable: true };

        expect(hasSealedMethods({})).toBe(false);
        expect(hasSealedMethods({ constant, [inheritedKey]: method })).toBe(false);
        expect(hasSealedMethods({ constant, method })).toBe(true);
        expect(hasSealedMethods({ method, value: { configurable: true } })).toBe(false);
        expect(hasSealedMethods({ method, [inheritedKey]: { configurable: true } })).toBe(false);
    });
});

describe(isClassPrototype, () => {
    describe('when the prototype and its prototypes are not built-in', () => {
        it('returns true', () => {
            class Base {
                public readonly base: boolean = true;
            }

            class Derived extends Base {
                public readonly derived: boolean = true;
            }

            expect(isClassPrototype(Base.prototype)).toBe(true);
            expect(isClassPrototype(Derived.prototype)).toBe(true);
            expect(isClassPrototype(Object.setPrototypeOf(Base.prototype, null))).toBe(true);
        });
    });

    describe('when the prototype or one of its prototypes is built-in', () => {
        it('returns false', () => {
            expect(isClassPrototype(Date.prototype)).toBe(false);
            expect(isClassPrototype(TitledDate.prototype)).toBe(false);
        });
    });

    describe('when the prototype has a constructor with another prototype', () => {
        it('returns false', () => {
            expect(isClassPrototype({ constructor: () => 42 })).toBe(false);
            expect(isClassPrototype({ constructor: Team })).toBe(false);
        });
    });

    describe('when the prototype does not have an own constructor', () => {
        it('returns false', () => {
            expect(isClassPrototype({})).toBe(false);
        });
    });
});

describe(isNativeFunction, () => {
    it('checks the source code of the function', () => {
        expect(isNativeFunction(Date)).toBe(true);
        expect(isNativeFunction(Team)).toBe(false);
        expect(isNativeFunction(() => '[native code]')).toBe(false);
    });
});

describe(copyOfArray, () => {
    it('creates an array with the elements and the additional properties', () => {
        const input: string[] = Object.assign(['a', 'b'], { title: 'title' });

        expect(copyOfArray(input)).not.toBe(input);
        expect(Object.entries(copyOfArray(input))).toStrictEqual(Object.entries(input));
    });
});

describe(classOf, () => {
    it('returns the constructor with the same prototype', () => {
        expect(classOf(Team.prototype)).toBe(Team);
        expect(classOf(Array.prototype)).toBe(Array);
        expect(classOf({ constructor: Team })).toBeUndefined();
        expect(classOf({})).toBeUndefined();
    });
});

describe(lengthOf, () => {
    it('returns the length of an array', () => {
        expect(lengthOf([])).toBe(0);
        expect(lengthOf(['a', 'b'])).toBe(2);
    });

    describe('when the length of a Proxy is not a valid length', () => {
        it('converts the length as `Array.from()` does', () => {
            const lengths: unknown[] = ['3', 2.5, -1, undefined, null];

            expect(lengths.map(length => lengthOf(withLengths([1, 2, 3], length, 1)))).toStrictEqual([3, 2, 0, 0, 0]);
        });
    });
});

describe(indexesOf, () => {
    it('returns the indexes up to the length', () => {
        expect(indexesOf(0)).toStrictEqual([]);
        expect(indexesOf(3)).toStrictEqual([0, 1, 2]);
        expect(indexesOf(1_000_000)).toHaveLength(1_000_000);
    });
});

describe(storedElements, () => {
    it('reads only the elements', () => {
        const get = jest.fn((target: number[], key: string | symbol): unknown => Reflect.get(target, key));

        expect(storedElements(new Proxy([1, 2], { get }), 2)).toStrictEqual([1, 2]);
        expect(get.mock.calls.map(([, key]) => key)).toStrictEqual(['0', '1']);
    });

    describe('when the array has a hole', () => {
        it('returns `undefined` as the element', () => {
            // eslint-disable-next-line no-sparse-arrays -- the input
            expect(storedElements([1, , 3], 3)).toStrictEqual([1, undefined, 3]);
        });
    });
});

describe(isArrayPrototype, () => {
    it('accepts the `Array.prototype` of any realm', () => {
        expect(isArrayPrototype(Array.prototype)).toBe(true);
        expect(isArrayPrototype(runInNewContext('Array.prototype'))).toBe(true);
        expect(isArrayPrototype(TitledArray.prototype)).toBe(false);
        expect(isArrayPrototype(Object.setPrototypeOf([], Object.prototype))).toBe(false);
        expect(isArrayPrototype(null)).toBe(false);
    });
});

describe(copyOfElements, () => {
    it('does not call an inherited setter of an index', () => {
        const setter = jest.fn<() => void>();
        const output: unknown[] = withInheritedSetter(setter, () => copyOfElements(['a', 'b'], 2));

        expect(Object.entries(output)).toStrictEqual([['0', 'a'], ['1', 'b']]);
        expect(setter).not.toHaveBeenCalled();
    });

    it('reads each element once', () => {
        expect(copyOfElements(hidingElement([0, 2]), 2)).toStrictEqual([1, undefined]);
    });
});

describe(isDenseArray, () => {
    describe('when the array has only enumerable elements', () => {
        it('returns true', () => {
            expect(isDense([])).toBe(true);
            expect(isDense(['a', undefined])).toBe(true);
        });
    });

    describe('when the array has holes or additional properties', () => {
        it('returns false', () => {
            const sparse: string[] = [];
            sparse.length = 1;

            expect(isDense(sparse)).toBe(false);
            expect(isDense(Object.assign(sparse, { title: 'title' }))).toBe(false);
            expect(isDense(Object.assign(['a'], { title: 'title' }))).toBe(false);
            expect(isDense(Object.defineProperty(['a'], 'title', { value: 'title' }))).toBe(false);
            expect(isDense(Object.assign(['a'], { [Symbol.toStringTag]: 'Custom' }))).toBe(false);
        });
    });
});

describe(withPrototype, () => {
    it('sets the prototype on the same target', () => {
        const target: Record<string, unknown> = {};

        expect(withPrototype(target, Team.prototype)).toBe(target);
        expect(target).toBeInstanceOf(Team);
    });
});

describe(withPropertiesOf, () => {
    it('sets the own enumerable properties of the source on the same target without a prototype', () => {
        const source: Team = new Team(['a']);
        const target: Record<string, unknown> = {};
        const output: Record<string, unknown> = withPropertiesOf(source, Reflect.ownKeys(source), target);

        expect(output).toBe(target);
        expect(Object.getPrototypeOf(output)).toBeNull();
        expect(Object.entries(output)).toStrictEqual([['members', ['a']]]);
    });

    describe('when a getter of the source hides another property', () => {
        it('does not define the hidden property', () => {
            const source: Record<string, unknown> = Object.defineProperty({}, 'first', {
                get: () => {
                    Object.defineProperty(source, 'second', { enumerable: false });
                    return 1;
                },
                enumerable: true,
            });
            source['second'] = 2;

            expect(Object.entries(propertiesOf(source))).toStrictEqual([['first', 1]]);
        });
    });

    describe('when the target already has an own property of the source', () => {
        it('replaces the property of the target', () => {
            expect(Object.entries(withPropertiesOf({ a: 1, b: 2 }, ['a', 'b'], { a: 0 })))
                .toStrictEqual([['a', 1], ['b', 2]]);
        });
    });

    describe('when the prototype of the source has a read-only property with the same name', () => {
        it('defines an own property on the target', () => {
            const prototype: Record<string, unknown> = Object.freeze({ name: 'inherited' });
            const source: Record<string, unknown> = Object.create(prototype, {
                name: { value: 'own', enumerable: true },
            }) as Record<string, unknown>;

            expect(Object.entries(propertiesOf(source))).toStrictEqual([['name', 'own']]);
        });
    });
});

/* eslint-disable @typescript-eslint/no-deprecated -- tests the deprecated function until its removal */

describe(clone, () => {
    describe('clone(value)', () => {
        describe('when the value is an array', () => {
            it('creates a deep copy', () => {
                interface Example {
                    real: string;
                    imaginary?: string;
                }

                const input: Example[] = [{
                    real: 'real',
                    imaginary: '-1',
                }];
                const output: Example[] = clone(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output[0]).not.toBe(input[0]);

                delete output[0].imaginary;

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a plain object', () => {
            it('creates a deep copy', () => {
                interface Example {
                    array: string[];
                    name?: string;
                }

                const input: Example = {
                    array: ['a', 'b', 'c'],
                };
                const output: Example = clone(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output.array).not.toBe(input.array);

                input.name = 'example';

                expect(output).not.toStrictEqual(input);

                input.array.pop();

                expect(output.array).not.toStrictEqual(input.array);
            });
        });

        describe('when the value has an instance of a class or a null-prototype object', () => {
            it('shares the object with the copy', () => {
                const team: Team = new Team(['a']);
                const dictionary = Object.create(null) as Record<string, unknown>;

                expect(clone(team)).toBe(team);
                expect(clone([team])[0]).toBe(team);
                expect(clone([dictionary])[0]).toBe(dictionary);
            });
        });

        describe('when the value is a Map or a Set', () => {
            it('creates a shallow copy', () => {
                const item: string[] = ['a'];
                const map: Map<string, string[]> = new Map([['key', item]]);
                const set: Set<string[]> = new Set([item]);

                expect(clone(map)).not.toBe(map);
                expect(clone(map).get('key')).toBe(item);
                expect(clone(set)).not.toBe(set);
                expect(clone(set).has(item)).toBe(true);
            });
        });

        describe('when the value has symbol keys or is an array with additional properties', () => {
            it('does not copy the properties', () => {
                const symbol: unique symbol = Symbol('symbol');
                const array: Titled = Object.assign(['a'], { title: 'title' });

                expect(Reflect.ownKeys(clone({ a: 1, [symbol]: 1 }))).toStrictEqual(['a']);
                expect(Object.keys(clone(array))).toStrictEqual(['0']);
            });
        });

        describe('when the value is a sparse array', () => {
            it('keeps the holes', () => {
                const output: unknown[] = clone(arrayOfHole());

                expect(output).toHaveLength(1);
                expect(Object.keys(output)).toStrictEqual([]);
            });
        });

        describe('when the value has several references to one object', () => {
            it('copies the object several times', () => {
                const shared: string[] = ['a'];
                const output: string[][] = clone([shared, shared]);

                expect(output).toStrictEqual([['a'], ['a']]);
                expect(output[1]).not.toBe(output[0]);
            });
        });

        describe('when the value has a circular reference', () => {
            it('throws an error', () => {
                const input: unknown[] = [];
                input.push(input);

                expect(() => clone(input)).toThrow(RangeError);
            });
        });
    });
});

/* eslint-enable @typescript-eslint/no-deprecated */

describe(deepCopy, () => {
    describe('deepCopy(value)', () => {
        describe('when the value is an array', () => {
            it('creates a deep copy', () => {
                interface Example {
                    real: string;
                    imaginary?: string;
                }

                const input: Example[] = [{
                    real: 'real',
                    imaginary: '-1',
                }];
                const output: Example[] = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output[0]).not.toBe(input[0]);

                delete output[0].imaginary;

                expect(output).not.toStrictEqual(input);
            });
        });

        describe('when the value is a plain object', () => {
            it('creates a deep copy', () => {
                interface Example {
                    array: string[];
                    name?: string;
                }

                const input: Example = {
                    array: ['a', 'b', 'c'],
                };
                const output: Example = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output.array).not.toBe(input.array);

                input.name = 'example';

                expect(output).not.toStrictEqual(input);

                input.array.pop();

                expect(output.array).not.toStrictEqual(input.array);
            });
        });

        describe('when the value is a plain object with an own `constructor` property', () => {
            it('creates a deep copy', () => {
                const input = JSON.parse('{"constructor":{"name":"x"}}') as Record<string, unknown>;
                const output: Record<string, unknown> = deepCopy(input);

                expect(output).not.toBe(input);
                expect(Object.keys(output)).toStrictEqual(['constructor']);
                expect(output.constructor).toStrictEqual({ name: 'x' });
                expect(output.constructor).not.toBe(input.constructor);
            });
        });

        describe('when the value is a sparse array', () => {
            it('replaces the holes with undefined elements', () => {
                const input: string[][] = [];
                input[1] = ['a'];
                const output: string[][] = deepCopy(input);

                expect(Object.keys(output)).toStrictEqual(['0', '1']);
                expect(output).toStrictEqual([undefined, ['a']]);
                expect(Object.entries(deepCopy({ list: arrayOfHole() }).list)).toStrictEqual([['0', undefined]]);
            });
        });

        describe('when the value is an array with additional properties', () => {
            it('copies the additional properties', () => {
                const input = Object.assign(['a'], { list: ['b'] });
                const output = deepCopy(input);

                expect(output).toStrictEqual(input);
                expect(output.list).not.toBe(input.list);
                expect(deepCopy((/b/u).exec('abc'))).toHaveProperty('index', 1);
            });
        });

        describe('when the value is a plain object with symbol keys', () => {
            it('copies the property', () => {
                const key: symbol = Symbol('key');
                const list: string[] = ['a'];
                const output: Record<symbol, string[]> = deepCopy({ [key]: list });

                expect(output).toStrictEqual({ [key]: ['a'] });
                expect(Reflect.get(output, key)).not.toBe(list);
            });
        });

        describe('when the value is a plain object with an own `__proto__` property', () => {
            it('copies the property and keeps the prototype', () => {
                const input = JSON.parse('{"__proto__":{"admin":true}}') as Record<string, unknown>;
                const output: Record<string, unknown> = deepCopy(input);

                expect(Object.entries(output)).toStrictEqual([['__proto__', { admin: true }]]);
                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
                expect(output['admin']).toBeUndefined();
            });
        });

        describe('when the value is a plain object with a getter', () => {
            it('copies the value of the getter as a data property', () => {
                const list: string[] = ['a'];
                const input = {
                    get list(): string[] {
                        return list;
                    },
                };
                const output: { readonly list: string[]; } = deepCopy(input);

                expect(output.list).not.toBe(list);
                expect(Object.getOwnPropertyDescriptor(output, 'list'))
                    .toStrictEqual({ value: ['a'], writable: true, enumerable: true, configurable: true });
            });
        });

        describe('when the value is a plain object with a non-enumerable property', () => {
            it('does not copy the property', () => {
                const input: Record<string, unknown> = Object.defineProperty({}, 'hidden', { value: true });

                expect('hidden' in deepCopy(input)).toBe(false);
            });
        });

        describe('when the value is a frozen object', () => {
            it('returns a copy that is not frozen', () => {
                const output: { list: string[]; } = deepCopy(Object.freeze({ list: Object.freeze(['a']) as string[] }));
                output.list.push('b');

                expect(output.list).toStrictEqual(['a', 'b']);
            });
        });

        describe('when the value is a null-prototype object', () => {
            it('copies the properties and keeps the null prototype', () => {
                const input = Object.create(null) as Record<string, string[]>;
                input['list'] = ['a'];
                const output: Record<string, string[]> = deepCopy(input);

                expect(Object.getPrototypeOf(output)).toBeNull();
                expect(output['list']).toStrictEqual(['a']);
                expect(output['list']).not.toBe(input['list']);
            });
        });

        describe('when the value is an instance of a class', () => {
            it('copies the properties and keeps the prototype', () => {
                const input: Team = new Team(['a']);
                const output: Team = deepCopy(input);

                expect(output).toStrictEqual(input);
                expect(output).toBeInstanceOf(Team);
                expect(output.members).not.toBe(input.members);
                expect(output.size()).toBe(1);
            });

            it('does not call the constructor', () => {
                const input: Team = new Team([]);
                const { created } = Team;
                deepCopy([input]);

                expect(Team.created).toBe(created);
            });
        });

        describe('when the prototype has a setter or a read-only property with the name of an own property', () => {
            it.each([{ set: throwProxyError }, { value: 'inherited' }])('copies the own property', inherited => {
                const list: string[] = ['a'];
                class Example extends Team {}
                Object.defineProperty(Example.prototype, 'list', inherited);
                const own: PropertyDescriptor = { enumerable: true, value: list };
                const input = Object.defineProperty(new Example([]), 'list', own) as Team & { list: string[]; };
                const output = deepCopy(input);

                expect(output.list).toStrictEqual(['a']);
                expect(output.list).not.toBe(list);
            });
        });

        describe('when the value is an instance of an Array subclass', () => {
            it('copies the elements and the properties', () => {
                const input: TitledArray = new TitledArray('a', 'b');
                input.title = 'title';
                const output: TitledArray = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output).toBeInstanceOf(TitledArray);
                expect(output.title).toBe('title');
            });
        });

        describe('when the value is an instance of a Date, a Map, or a Set subclass', () => {
            it.each([
                new TitledDate(0),
                new TitledMap([['a', 1]]),
                new TitledSet(['a']),
            ])('copies the properties and keeps the prototype', value => {
                const input = Object.assign(value, { list: ['a'] });
                const output = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output.list).toStrictEqual(['a']);
                expect(output.list).not.toBe(input.list);
                expect(Object.getPrototypeOf(output)).toBe(Object.getPrototypeOf(input));
            });
        });

        describe('when the value is an instance of a Map subclass that overrides the methods', () => {
            it('copies the entries without the overridden methods', () => {
                const input: LockedMap = new LockedMap();
                Map.prototype.set.call(input, 'a', 1);
                const output: LockedMap = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(LockedMap);
                expect(output.get('a')).toBe(1);
            });
        });

        describe('when the value is an instance of a Set subclass that overrides the methods', () => {
            it('copies the elements without the overridden methods', () => {
                const input: LockedSet = new LockedSet();
                Set.prototype.add.call(input, 'a');
                const output: LockedSet = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(LockedSet);
                expect(output.has('a')).toBe(true);
            });
        });

        describe('when the value is an invalid Date', () => {
            it('returns an invalid Date', () => {
                const input: Date = new Date(Number.NaN);
                const output: Date = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output.getTime()).toBeNaN();
            });
        });

        describe('when the value is a function', () => {
            it('returns the original function', () => {
                expect(deepCopy(deepCopy)).toBe(deepCopy);
            });
        });

        describe('when the value has an object that cannot be copied', () => {
            it('shares the object with the copy', () => {
                const list: string[] = ['a'];
                const error: Error & { list: string[]; } = Object.assign(new Error('error'), { list });

                expect(deepCopy({ error }).error).toBe(error);
                expect(error.list).toBe(list);
            });

            it('shares each object that `shallowCopy()` returns as it is', () => {
                const foreign = runInNewContext(`[
                    Object.freeze(Math),
                    new Intl.Segmenter().segment('ab'),
                    new Proxy(new Date(0), {}),
                    new Proxy(new Map(), {}),
                    new Number(1),
                ]`) as unknown[];
                const input: unknown[] = [
                    ...foreign,
                    argumentsOf(1, 2),
                    Object.defineProperty(argumentsOf(1, 2), Symbol.toStringTag, { value: 'Custom' }),
                    Math,
                    new Tagged(),
                    new Uint8Array(1),
                    strict(new Date(0)),
                    Object.assign(/regexp/u, { [Symbol.toStringTag]: 'Object' }),
                    Object.create({ constructor: () => 42 }),
                    Object.create(Date.prototype),
                    Object.create(Set.prototype),
                    Object.create(null, { [Symbol.toStringTag]: { value: 'Module' } }),
                ];
                const output: unknown[] = deepCopy(input);

                expect(input.filter(value => shallowCopy(value) !== value)).toStrictEqual([]);
                expect(input.filter((value, index) => output.indexOf(value) !== index)).toStrictEqual([]);
            });
        });

        describe('when the value is an instance of a subclass with an overridden iterator', () => {
            it('copies the stored elements', () => {
                const array: string[] = deepCopy(new OverriddenArray('a', 'b'));
                const map: Map<string, number> = deepCopy(new OverriddenMap([['a', 1]]));
                const set: Set<string> = deepCopy(new OverriddenSet(['a']));

                expect([array.length, array[0], array[1]]).toStrictEqual([2, 'a', 'b']);
                expect([map.size, map.get('a')]).toStrictEqual([1, 1]);
                expect([set.size, set.has('a')]).toStrictEqual([1, true]);
            });
        });

        describe('when the value is a Map or a Set from another realm', () => {
            it('copies the content', () => {
                const map = runInNewContext('new Map([["a", ["value"]]])') as Map<string, string[]>;
                const set = runInNewContext('new Set([["element"]])') as Set<string[]>;

                expect(deepCopy(map).get('a')).toHaveLength(1);
                expect(deepCopy(map).get('a')).not.toBe(map.get('a'));
                expect(deepCopy(set).size).toBe(1);
                expect(Array.from(deepCopy(set))[0]).not.toBe(Array.from(set)[0]);
            });
        });

        describe('when the value is a record or an array from another realm', () => {
            it('copies the content and keeps the prototype', () => {
                const input = runInNewContext('({ list: [{ a: 1 }] })') as { list: Record<string, number>[]; };
                const output = deepCopy(input);

                expect(output.list[0]).not.toBe(input.list[0]);
                expect(output.list[0]['a']).toBe(1);
                expect(Object.getPrototypeOf(output)).toBe(Object.getPrototypeOf(input));
                expect(Object.getPrototypeOf(output.list)).toBe(Object.getPrototypeOf(input.list));
            });
        });

        describe('when the value is an array or a Date with the tag of a collection', () => {
            it('copies the value as an array or as a Date', () => {
                const rows = Object.assign([{ id: 1 }], { [Symbol.toStringTag]: 'Map' });
                const date = Object.assign(new TitledDate(1), { [Symbol.toStringTag]: 'Set' });

                expect(deepCopy(rows)[0]).toStrictEqual({ id: 1 });
                expect(deepCopy(rows)[0]).not.toBe(rows[0]);
                expect(deepCopy({ date }).date.getTime()).toBe(1);
                expect(deepCopy({ date }).date).not.toBe(date);
            });
        });

        describe('when the value has the tag of another class', () => {
            it('copies the content by the class of the value', () => {
                const item: string[] = ['a'];
                const array = Object.assign(OverriddenArray.of<string[]>(item), { [Symbol.toStringTag]: 'Set' });
                const map = Object.defineProperty(new Map([['key', item]]), Symbol.toStringTag, { value: 'Set' });
                const set = Object.defineProperty(new Set([item]), Symbol.toStringTag, { value: 'Map' });
                const record = { item, [Symbol.toStringTag]: 'Map' };
                const output = deepCopy({ array, item, map, record, set });

                expect(output.item).not.toBe(item);
                expect(output.array[0]).toBe(output.item);
                expect(output.map.get('key')).toBe(output.item);
                expect(output.set.has(output.item)).toBe(true);
                expect(output.record.item).toBe(output.item);
            });
        });

        describe('when the value is a Map from another realm with a tag that is not copied', () => {
            it('copies the content', () => {
                const map = runInNewContext(`
                    Object.defineProperty(new (class extends Map {
                        get [Symbol.toStringTag]() { return this.tag; }
                    })(), 'tag', { value: 'Map' })
                `) as Map<string, string[]>;
                const item: string[] = ['item'];
                map.set('key', item);
                const output = deepCopy({ map, item });

                expect(output.item).not.toBe(item);
                expect(output.map.get('key')).toBe(output.item);
            });
        });

        describe('when the value is a plain object with a non-enumerable `Symbol.toStringTag`', () => {
            it('copies the enumerable properties without the tag', () => {
                const input = Object.defineProperty({ items: ['a'] }, Symbol.toStringTag, { value: 'Row' });
                const output = deepCopy(input);
                output.items.push('b');

                expect(input.items).toStrictEqual(['a']);
                expect(Reflect.ownKeys(output)).toStrictEqual(['items']);
            });
        });

        describe('when the `Object.prototype` has a setter of an index', () => {
            it('copies the element and does not call the setter', () => {
                const element: number[] = [2];
                const setter = jest.fn<() => void>();
                const output: number[][] = withInheritedSetter(setter, () => deepCopy([[1], element]));

                expect(Object.entries(output)).toStrictEqual([['0', [1]], ['1', [2]]]);
                expect(output[1]).not.toBe(element);
                expect(setter).not.toHaveBeenCalled();
            });
        });

        describe('when the `Object.prototype` has a read-only index', () => {
            it('copies the element', () => {
                const element: number[] = [2];
                const inherited: PropertyDescriptor = { value: 0 };
                const output = withInheritedElement(Object.prototype, inherited, () => deepCopy([[1], element]));

                expect(Object.entries(output)).toStrictEqual([['0', [1]], ['1', [2]]]);
                expect(output[1]).not.toBe(element);
            });
        });

        describe('when the value is an array with a getter that hides another element', () => {
            it('reads each element once', () => {
                expect(deepCopy(hidingElement([0, 2]))).toStrictEqual([1, undefined]);
            });
        });

        describe('when a getter hides an element and makes a named property enumerable', () => {
            it('copies the property with its name', () => {
                const title: string[] = ['title'];
                const input: number[] = [0, 2];
                Object.defineProperties(input, {
                    0: {
                        get: () => {
                            Object.defineProperties(input, { 1: { enumerable: false }, title: { enumerable: true } });
                            return 1;
                        },
                    },
                    title: { configurable: true, value: title },
                });
                const output = deepCopy(input) as number[] & { title: string[]; };

                expect(Object.entries(output)).toStrictEqual([['0', 1], ['1', undefined], ['title', ['title']]]);
                expect(output.title).not.toBe(title);
            });
        });

        describe('when the value is a Proxy of an array that overrides the iterator', () => {
            it('copies the stored elements', () => {
                const row: number[] = [1];
                const input: number[][] = withIterator([row], []);
                const output: number[][] = deepCopy(input);

                expect(output).toStrictEqual([[1]]);
                expect(output[0]).not.toBe(row);
            });
        });

        describe('when the value is an array with a getter that changes the length', () => {
            it('keeps the initial length', () => {
                expect(deepCopy(truncating([0, 2]))).toStrictEqual([7, undefined]);
            });
        });

        describe('when the `Object.prototype` has a property with the name of an option', () => {
            it('copies the additional properties of an array', () => {
                const input: Titled = Object.assign(['a'], { title: 'title' });

                expect(withInheritedFalse('arrayProperties', () => deepCopy(input))).toStrictEqual(input);
            });
        });

        describe('when the value is a Proxy that changes its prototype', () => {
            it('reads the prototype once', () => {
                const getPrototypeOf = jest.fn<() => Date | Team>(() => Date.prototype)
                    .mockReturnValueOnce(Team.prototype);
                const output: Team = deepCopy(new Proxy(new Team(['a']), { getPrototypeOf }));

                expect(output).toStrictEqual(new Team(['a']));
                expect(getPrototypeOf).toHaveBeenCalledTimes(1);
            });
        });

        describe('when the value is a Proxy that changes its keys', () => {
            it('reads the keys once', () => {
                const ownKeys = jest.fn<() => string[]>(() => []).mockReturnValueOnce(['members']);
                const output: Team = deepCopy(new Proxy(new Team(['a']), { ownKeys }));

                expect(output).toStrictEqual(new Team(['a']));
                expect(ownKeys).toHaveBeenCalledTimes(1);
            });
        });

        describe('when the value is a Map with a replaced prototype', () => {
            it('copies the entries', () => {
                const item: string[] = ['a'];
                const input = Object.setPrototypeOf(new Map([['key', item]]), null) as Map<string, string[]>;
                const output: unknown = Map.prototype.get.call(deepCopy(input), 'key');

                expect(output).toStrictEqual(['a']);
                expect(output).not.toBe(item);
            });
        });

        describe('when a getter makes the own `__proto__` property enumerable', () => {
            it('copies the property and keeps the prototype', () => {
                const value: Record<string, number> = { a: 1 };
                const output: Record<string, unknown> = deepCopy(revealingPrototype(value));
                const [, [, property]] = Object.entries(output);

                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
                expect(property).toStrictEqual(value);
                expect(property).not.toBe(value);
            });
        });

        describe('when the value is a Proxy of a tagged record and throws for `isExtensible`', () => {
            it('copies a tagged record', () => {
                const items: string[] = ['a'];
                const input = notCheckable(Object.defineProperty({ items }, Symbol.toStringTag, { value: 'Custom' }));
                const output: { items: string[]; } = deepCopy(input);

                expect(output.items).toStrictEqual(['a']);
                expect(output.items).not.toBe(items);
            });
        });

        describe('when the value is a tagged record with the same properties as a sealed namespace', () => {
            const input: { items: string[]; } = Object.defineProperties({ items: ['a'] }, {
                hidden: { value: true },
                items: { configurable: false },
                [Symbol.toStringTag]: { value: 'Custom' },
            });

            it('copies the properties', () => {
                const output: { items: string[]; } = deepCopy(input);

                expect(output.items).toStrictEqual(['a']);
                expect(output.items).not.toBe(input.items);
            });

            it('returns a Proxy that throws for `isExtensible`', () => {
                const proxy = notCheckable(input);

                expect(deepCopy(proxy)).toBe(proxy);
            });
        });

        describe('when the value is a Proxy of a tagged record and throws for `has`', () => {
            it('reads the enumerable getter of the tag once', () => {
                const getter = jest.fn<() => string>().mockReturnValueOnce('Object').mockReturnValue('Custom');
                const tag: PropertyDescriptor = { configurable: true, enumerable: true, get: getter };
                const input = new Proxy(Object.defineProperty({ items: [1] }, Symbol.toStringTag, tag), {
                    has: throwProxyError,
                });
                const output = deepCopy(input);

                expect(output.items).not.toBe(input.items);
                expect(output).toStrictEqual({ items: [1], [Symbol.toStringTag]: 'Object' });
                expect(getter).toHaveBeenCalledTimes(1);
            });
        });

        describe('when the value is a Proxy of a tagged record and throws for an absent property', () => {
            it('copies the properties', () => {
                const input = withOwnDescriptors({ items: [1], [Symbol.toStringTag]: 'Custom' });
                const output = deepCopy(input);

                expect(output.items).not.toBe(input.items);
                expect(output).toStrictEqual({ items: [1], [Symbol.toStringTag]: 'Custom' });
            });
        });

        describe('when the value has an object that `shallowCopy()` cannot read', () => {
            it('throws an error', () => {
                expect(() => deepCopy([revoked({ a: 1 })])).toThrow(TypeError);
                expect(() => deepCopy([new Proxy({ a: 1 }, { getPrototypeOf: throwProxyError })])).toThrow('Proxy');
                expect(() => deepCopy([new Proxy({ a: 1 }, { ownKeys: throwProxyError })])).toThrow('Proxy');
                expect(() => deepCopy([new Proxy({ a: 1 }, { get: throwProxyError })])).toThrow('Proxy');
            });
        });

        describe('when the value is an array with a non-enumerable or an inherited element', () => {
            it('replaces the element with an undefined element', () => {
                const hidden = Object.defineProperty([['a']], '0', { enumerable: false });
                const inherited: string[][] = [];
                inherited.length = 1;
                Object.setPrototypeOf(inherited, Object.create(Array.prototype, { 0: { value: ['a'] } }) as string[][]);

                expect(deepCopy(hidden)).toStrictEqual([undefined]);
                expect(Object.entries(deepCopy(inherited))).toStrictEqual([['0', undefined]]);
            });
        });

        describe('when the value is an instance of a class with a private field', () => {
            it('creates a copy without the private field', () => {
                const [output]: Secret[] = deepCopy([new Secret()]);

                expect(output).toBeInstanceOf(Secret);
                expect(() => output.value()).toThrow(TypeError);
            });
        });

        describe('when the value is an instance of a tagged class that extends `null`', () => {
            it('returns the original object', () => {
                const input = Object.create(Rootless.prototype) as Rootless;

                expect(deepCopy({ input }).input).toBe(input);
            });
        });

        describe('when the value is an instance of a class that extends `null`', () => {
            it('copies the properties and keeps the prototype', () => {
                const input = Object.assign(Object.create(Detached.prototype) as Detached, { members: ['a'] });
                const output: Detached = deepCopy(input);

                expect(Object.getPrototypeOf(output)).toBe(Detached.prototype);
                expect(output.members).toStrictEqual(['a']);
                expect(output.members).not.toBe(input.members);
            });
        });

        describe('when the value is a plain object with a custom `Symbol.toStringTag`', () => {
            it('copies the properties', () => {
                const input = { items: ['a'], [Symbol.toStringTag]: 'Row' };
                const output = deepCopy(input);

                expect(output.items).toStrictEqual(['a']);
                expect(output.items).not.toBe(input.items);
                expect(output[Symbol.toStringTag]).toBe('Row');
            });
        });

        describe('when the value is a string', () => {
            it('returns the original string', () => {
                expect(deepCopy('3.14')).toBe('3.14');
            });
        });

        describe('when the value is a Date', () => {
            it('copies the Date', () => {
                const input: { date: Date; } = { date: new Date(0) };
                const output: { date: Date; } = deepCopy(input);

                expect(output).toStrictEqual(input);
                expect(output.date).not.toBe(input.date);
            });
        });

        describe('when the value is a Map', () => {
            it('copies the keys and the values', () => {
                const key: string[] = ['key'];
                const value: string[] = ['value'];
                const input: Map<string[], string[]> = new Map([[key, value]]);
                const output: Map<string[], string[]> = deepCopy(input);

                expect(output).toStrictEqual(input);
                expect(output.has(key)).toBe(false);
                expect(Array.from(output.values())[0]).not.toBe(value);
                expect(input.get(key)).toBe(value);
            });
        });

        describe('when the value is a Map with a key that cannot be copied', () => {
            it('shares the key with the copy', () => {
                const key: Error = new Error('key');
                const output: Map<Error, string[]> = deepCopy(new Map([[key, ['value']]]));

                expect(output.get(key)).toStrictEqual(['value']);
            });
        });

        describe('when the value is a Set', () => {
            it('copies the elements', () => {
                const element: string[] = ['element'];
                const input: Set<string[]> = new Set([element]);
                const output: Set<string[]> = deepCopy(input);

                expect(output).toStrictEqual(input);
                expect(output.has(element)).toBe(false);
                expect(input.has(element)).toBe(true);
            });
        });

        describe('when the value is undefined', () => {
            it('returns undefined', () => {
                // eslint-disable-next-line @typescript-eslint/no-confusing-void-expression -- testing undefined value
                expect(deepCopy(undefined)).toBeUndefined();
            });
        });

        describe('when the value is null', () => {
            it('returns null', () => {
                expect(deepCopy(null)).toBeNull();
            });
        });

        describe('when the value is a boolean', () => {
            it('returns the original boolean', () => {
                expect(deepCopy(true)).toBe(true);
                expect(deepCopy(false)).toBe(false);
            });
        });

        describe('when the value is a number', () => {
            it('returns the original number', () => {
                expect(deepCopy(Math.PI)).toBe(Math.PI);
                expect(deepCopy(Number.NEGATIVE_INFINITY)).toBe(Number.NEGATIVE_INFINITY);
                expect(deepCopy(Number.NaN)).toBeNaN();
            });
        });

        describe('when the value has nested class instances and null-prototype objects', () => {
            it('copies the nested objects and keeps their prototypes', () => {
                const team: Team = new Team(['a']);
                const empty = Object.create(null) as Record<string, unknown>;
                const output = deepCopy({ list: [team], empty });

                expect(output).toStrictEqual({ list: [team], empty });
                expect(output.list[0]).toBeInstanceOf(Team);
                expect(output.list[0].members).not.toBe(team.members);
                expect(output.empty).not.toBe(empty);
                expect(Object.getPrototypeOf(output.empty)).toBeNull();
            });
        });

        describe('when the value has an object with rare properties', () => {
            it('copies the object as `shallowCopy()` does', () => {
                const tag: PropertyDescriptor = { value: 'Custom' };
                const foreign = runInNewContext(`[
                    new Date(0),
                    new Map([["a", 1]]),
                    new Set(["a"]),
                    new (class {})(),
                ]`) as unknown[];
                const input: unknown[] = [
                    ...foreign,
                    Object.assign(['a'], { title: 'title' }),
                    Object.setPrototypeOf(['a'], null),
                    Object.setPrototypeOf(new Map([['a', 1]]), null),
                    Object.defineProperty({ a: 1, [Symbol.toStringTag]: 'Custom' }, 'callee', { value: 'a' }),
                    Object.freeze(Object.defineProperty({ a: 1 }, Symbol.toStringTag, tag)),
                    strict({ a: 1 }),
                ];
                const prototypes: unknown[] = input.map(Object.getPrototypeOf);
                const output: unknown[] = deepCopy(input);

                expect(input.filter((value, index) => output.indexOf(value) === index)).toStrictEqual([]);
                expect(output).toStrictEqual(input.map(shallowCopy));
                // Compares the identity, as Jest cannot compare the prototypes from another realm.
                expect(output.map(Object.getPrototypeOf)
                    .filter((prototype, index) => prototypes.indexOf(prototype, index) !== index)).toStrictEqual([]);
            });
        });

        describe('when the value has several references to one object', () => {
            it('copies the object once', () => {
                const shared: string[] = ['a'];
                const output: string[][] = deepCopy([shared, shared]);

                expect(output[0]).not.toBe(shared);
                expect(output[1]).toBe(output[0]);
            });
        });

        describe('when the value is a Map or a Set with several entries', () => {
            it('keeps the order of the entries', () => {
                const map: Map<string, number> = new Map([['b', 1], ['a', 2], ['c', 3]]);
                const set: Set<string> = new Set(['b', 'a', 'c']);

                expect(Array.from(deepCopy(map).keys())).toStrictEqual(['b', 'a', 'c']);
                expect(Array.from(deepCopy(set))).toStrictEqual(['b', 'a', 'c']);
            });
        });

        describe('when the value is a Map or a Set with equal objects', () => {
            it('copies each object', () => {
                const output = deepCopy({ map: new Map([[['a'], 1], [['a'], 2]]), set: new Set([['a'], ['a']]) });

                expect(Array.from(output.map.values())).toStrictEqual([1, 2]);
                expect(output.set.size).toBe(2);
            });
        });

        describe('when a key of a Map has other references', () => {
            it('copies the key once with its nested objects', () => {
                const key: string[][] = [['a']];
                const output = deepCopy({ key, map: new Map([[key, 'value']]) });
                const copy: string[][] = Array.from(output.map.keys())[0];

                expect(copy).toBe(output.key);
                expect(copy).toStrictEqual(key);
                expect(copy[0]).not.toBe(key[0]);
            });
        });

        describe('when nested data is reachable only through collections', () => {
            it('copies the shared child once across map keys, values and set elements', () => {
                const child = { id: 1 };
                const input = { map: new Map([[{ child }, { child }]]), set: new Set([{ child }]) };
                const output = deepCopy(input);
                const [[key, value]] = output.map;
                const [element] = output.set;

                expect(key.child).toStrictEqual(child);
                expect(key.child).not.toBe(child);
                expect(value.child).toBe(key.child);
                expect(element.child).toBe(key.child);
            });
        });

        describe('when the function is a callback of an array method', () => {
            it('ignores the index and the array', () => {
                const input: string[][] = [['a'], ['b']];
                const output: string[][] = input.map(deepCopy);

                expect(output).toStrictEqual(input);
                expect(output[1]).not.toBe(input[1]);
            });
        });

        describe('when the value has circular references', () => {
            it('keeps the references inside the copy', () => {
                const input: Record<string, unknown> = {};
                input['self'] = input;
                input['map'] = new Map([['parent', input]]);
                const output: Record<string, unknown> = deepCopy(input);

                expect(output).not.toBe(input);
                expect(output['self']).toBe(output);
                expect((output['map'] as Map<string, unknown>).get('parent')).toBe(output);
            });
        });

        describe('when the value is a Map or a Set that has itself', () => {
            it('keeps the references inside the copy', () => {
                const map: Map<unknown, unknown> = new Map();
                map.set(map, map);
                const set: Set<unknown> = new Set();
                set.add(set);
                const output = deepCopy({ map, set });

                expect(output.map).not.toBe(map);
                expect(Array.from(output.map)).toHaveLength(1);
                expect(output.map.get(output.map)).toBe(output.map);
                expect(output.set).not.toBe(set);
                expect(Array.from(output.set)[0]).toBe(output.set);
            });
        });

        describe('when the value has a long circular reference', () => {
            it('copies each object', () => {
                const nodes: Record<string, unknown>[] = Array.from({ length: 20000 }, () => ({}));
                nodes.forEach((node, index) => {
                    node['next'] = nodes[(index + 1) % nodes.length];
                });
                const output: Record<string, unknown> = deepCopy(nodes[0]);
                const visited: Set<unknown> = new Set(nodes);
                const last = nodes.reduce<Record<string, unknown>>(current => {
                    visited.add(current);
                    return current['next'] as Record<string, unknown>;
                }, output);

                expect(last).toBe(output);
                expect(visited.size).toBe(40000);
            });
        });

        describe('when the value has a deeply nested object', () => {
            const levels: unknown[] = Array.from({ length: 20000 });

            it.each<[string, (value: unknown) => unknown, (value: unknown) => unknown]>([
                ['arrays', (value): unknown => [value], (value): unknown => (value as unknown[])[0]],
                ['records', (value): unknown => ({ value }), (value): unknown => (value as Nested).value],
                ['keys of a Map', (value): unknown => new Map([[value, 1]]), firstKey],
                ['values of a Map', (value): unknown => new Map([[1, value]]), firstValue],
                ['elements of a Set', (value): unknown => new Set([value]), firstKey],
            ])('does not overflow the stack for %s', (_, nest, nested) => {
                const last: string[] = ['last'];
                const output: unknown = deepCopy(levels.reduce<unknown>(value => nest(value), last));
                const innermost: unknown = levels.reduce<unknown>(value => nested(value), output);

                expect(innermost).toStrictEqual(['last']);
                expect(innermost).not.toBe(last);
            });
        });
    });
});

describe(copyOnce, () => {
    describe('when the copies have a copy of the value', () => {
        it('returns the same copy', () => {
            const value: string[] = ['value'];
            const known: string[] = ['copy'];

            expect(copyOnce(value, new Map([[value, { copy: known, kind: 'array' }]]))).toBe(known);
        });
    });

    describe('when the copies do not have a copy of the value', () => {
        it('adds a shallow copy to the copies', () => {
            const value: string[] = ['value'];
            const copies: Map<unknown, NestedCopy> = new Map();
            const output: string[] = copyOnce(value, copies);

            expect(output).not.toBe(value);
            expect(Array.from(copies.values(), nested => nested.copy)[0]).toBe(output);
            expect(Array.from(copies)).toStrictEqual([[value, { copy: output, kind: 'array' }]]);
        });
    });
});

describe(deepenEntries, () => {
    it('replaces the entries of the same Map with their copies in the same order', () => {
        const value: string[] = ['value'];
        const map: Map<string, string[]> = new Map([['b', value], ['a', []]]);
        deepenEntries(map, new Map());

        expect(Array.from(map)).toStrictEqual([['b', ['value']], ['a', []]]);
        expect(map.get('b')).not.toBe(value);
    });
});

describe(deepenElements, () => {
    it('replaces the elements of the same Set with their copies in the same order', () => {
        const element: string[] = ['b'];
        const set: Set<string[]> = new Set([element, ['a']]);
        deepenElements(set, new Map());

        expect(Array.from(set)).toStrictEqual([['b'], ['a']]);
        expect(set.has(element)).toBe(false);
    });
});

describe(deepenCopy, () => {
    it('replaces the content of the same object with its copies', () => {
        const list: string[] = ['a'];
        const output: Record<string, string[]> = { list };
        deepenCopy({ copy: output, kind: 'object' }, new Map());

        expect(output).toStrictEqual({ list: ['a'] });
        expect(output['list']).not.toBe(list);
    });

    describe('when the object is not a copy', () => {
        it('does not change the object', () => {
            const list: string[] = ['a'];
            const output: Error & { list: string[]; } = Object.assign(new Error('error'), { list });
            deepenCopy({ copy: output, kind: 'other' }, new Map());

            expect(output.list).toBe(list);
        });
    });
});

describe(hasMethod, () => {
    describe('when a given `value` implements a given `method`', () => {
        it('returns true', () => {
            expect(hasMethod(true, 'toString')).toBe(true);
            expect(hasMethod(0, 'toPrecision')).toBe(true);
            expect(hasMethod(new Date(), 'toLocaleString')).toBe(true);
        });
    });

    describe('when a given `value` does not implement a given `method`', () => {
        it('returns false', () => {
            expect(hasMethod(undefined, 'toString')).toBe(false);
            expect(hasMethod(null, 'toString')).toBe(false);
            expect(hasMethod({}, 'toPrecision')).toBe(false);
        });
    });
});

describe(hasNoMethod, () => {
    describe('when a given `value` does not implement a given `method`', () => {
        it('returns true', () => {
            expect(hasNoMethod(undefined, 'toString')).toBe(true);
            expect(hasNoMethod(null, 'toString')).toBe(true);
            expect(hasNoMethod({}, 'toPrecision')).toBe(true);
        });
    });

    describe('when a given `value` implements a given `method`', () => {
        it('returns false', () => {
            expect(hasNoMethod(true, 'toString')).toBe(false);
            expect(hasNoMethod(0, 'toPrecision')).toBe(false);
            expect(hasNoMethod(new Date(), 'toLocaleString')).toBe(false);
        });
    });
});

/**
 * A return type that a consumer declares with the exported {@linkcode ArrayCopy} type.
 */
function declaredArrayCopy<T>(value: T): ArrayCopy<T> {
    return fastShallowCopy(value);
}

describe('type ArrayCopy', () => {
    it('is the type of an array without its additional properties', () => {
        const input: RegExpExecArray = Object.assign(['a'] as [string], { index: 0, input: 'a' });
        const output: string[] = declaredArrayCopy(input);

        expect(output).toStrictEqual(['a']);
    });

    describe('when the given type is not an array', () => {
        it('is the given type', () => {
            const output: { a: number; } = declaredArrayCopy({ a: 1 });

            expect(output).toStrictEqual({ a: 1 });
        });
    });
});
