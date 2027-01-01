// eslint-disable-next-line max-classes-per-file -- provide example classes required for testing
import { runInNewContext, Script } from 'node:vm';

import { afterEach, beforeEach, describe, expect, it } from '@jest/globals';

import {
    clone,
    cloneContent,
    cloneElements,
    cloneEntries,
    cloneOnce,
    copy,
    copyKind,
    copyOfArray,
    copyOfObject,
    hasInheritedKey,
    hasMethod,
    hasNamespaceTag,
    hasNoMethod,
    isClassPrototype,
    isCompleted,
    isDateData,
    isDenseArray,
    isMapData,
    isNativeFunction,
    isOrdinaryObject,
    isSetData,
    withPropertiesOf,
    withPrototypeOf,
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
    public override set(): this {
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

function hidingElement(input: number[]): number[] {
    return Object.defineProperty(input, '0', {
        get: () => {
            Object.defineProperty(input, '1', { enumerable: false });
            return 1;
        },
    });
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

function argumentsOf(..._values: number[]): IArguments {
    // eslint-disable-next-line prefer-rest-params -- testing the `arguments` object
    return arguments;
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

        describe('when the value is a sparse array', () => {
            it('replaces the holes with undefined elements', () => {
                const input: number[] = [1];
                input[2] = 3;

                expect(copy(input)).toStrictEqual([1, undefined, 3]);
            });
        });

        describe('when the value is an array with additional properties', () => {
            it('copies the additional properties', () => {
                const input: string[] & { index: number; } = Object.assign(['bc', 'c'], { index: 1 });
                const output: string[] & { index: number; } = copy(input);

                expect(output).not.toBe(input);
                expect(Array.from(output)).toStrictEqual(['bc', 'c']);
                expect(output.index).toBe(1);
            });
        });

        describe('when the value is a plain object with symbol keys', () => {
            it('copies the symbol keys', () => {
                const key: symbol = Symbol('key');
                const output: Record<symbol, string> = copy({ [key]: 'symbol' });

                expect(Object.getOwnPropertySymbols(output)).toStrictEqual([key]);
                expect(output).toStrictEqual({ [key]: 'symbol' });
            });
        });

        describe('when the value is a plain object with an own `__proto__` property', () => {
            it('copies the property and keeps the prototype', () => {
                const input = JSON.parse('{"__proto__":{"admin":true}}') as Record<string, unknown>;
                const output: Record<string, unknown> = copy(input);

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
                const output: { readonly count: number; } = copy(input);
                count = 2;

                expect(input.count).toBe(2);
                expect(output.count).toBe(1);
            });
        });

        describe('when the value is a plain object with a non-enumerable property', () => {
            it('does not copy the property', () => {
                const input: Record<string, unknown> = Object.defineProperty({}, 'hidden', { value: true });

                expect('hidden' in copy(input)).toBe(false);
            });
        });

        describe('when the value is a frozen object', () => {
            it('returns a copy that is not frozen', () => {
                const input: Readonly<{ name: string; }> = Object.freeze({ name: 'frozen' });
                const output: { name: string; } = copy(input);
                output.name = 'changed';

                expect(output.name).toBe('changed');
                expect(input.name).toBe('frozen');
            });
        });

        describe('when the value is a null-prototype object', () => {
            it('creates a shallow copy with a null prototype', () => {
                const input = Object.create(null) as Record<string, unknown>;
                input['name'] = 'null';
                const output: Record<string, unknown> = copy(input);

                expect(output).not.toBe(input);
                expect(Object.getPrototypeOf(output)).toBeNull();
                expect(output['name']).toBe('null');
            });
        });

        describe('when the value is an instance of a class', () => {
            it('creates a shallow copy with the same prototype', () => {
                const input: Team = new Team(['a', 'b']);
                const output: Team = copy(input);

                expect(output).not.toBe(input);
                expect(output).toStrictEqual(input);
                expect(output).toBeInstanceOf(Team);
                expect(output.members).toBe(input.members);
                expect(output.size()).toBe(2);
            });

            it('does not call the constructor', () => {
                const input: Team = new Team([]);
                const { created } = Team;
                copy(input);

                expect(Team.created).toBe(created);
            });
        });

        describe('when the value is an instance of an Array subclass', () => {
            it('creates a copy of the subclass with its properties', () => {
                const input: TitledArray = new TitledArray('a', 'b');
                input.title = 'title';
                const output: TitledArray = copy(input);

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
                const output: TitledDate = copy(input);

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
                const output: TitledMap = copy(input);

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
                const output: TitledSet = copy(input);

                expect(output).not.toBe(input);
                expect(output).toBeInstanceOf(TitledSet);
                expect(output.title).toBe('title');
                expect(Array.from(output)).toStrictEqual(['a']);
            });
        });

        describe('when the value is an invalid Date', () => {
            it('returns an invalid Date', () => {
                const input: Date = new Date(Number.NaN);
                const output: Date = copy(input);

                expect(output).not.toBe(input);
                expect(output.getTime()).toBeNaN();
            });
        });

        describe('when the value is a function', () => {
            it('returns the original function', () => {
                expect(copy(isCompleted)).toBe(isCompleted);
            });
        });

        describe('when the value is another built-in object', () => {
            it('returns the original object', () => {
                const error: Error = new Error('error');
                const regExp: RegExp = /regexp/u;
                const bytes: Uint8Array = new Uint8Array(1);
                const weakSet: WeakSet<Error> = new WeakSet([error]);

                expect(copy(error)).toBe(error);
                expect(copy(regExp)).toBe(regExp);
                expect(copy(bytes)).toBe(bytes);
                expect(copy(weakSet)).toBe(weakSet);
            });
        });

        describe('when the value is a built-in object with the `Object` prototype', () => {
            it('returns the original object', () => {
                const input: IArguments = argumentsOf(1, 2);

                expect(copy(Math)).toBe(Math);
                expect(copy(JSON)).toBe(JSON);
                expect(copy(input)).toBe(input);
            });
        });

        describe('when the value is an instance of a subclass with an overridden iterator', () => {
            it('copies the stored elements', () => {
                const array: string[] = copy(new OverriddenArray('a', 'b'));
                const map: Map<string, number> = copy(new OverriddenMap([['a', 1]]));
                const set: Set<string> = copy(new OverriddenSet(['a']));

                expect([array.length, array[0], array[1]]).toStrictEqual([2, 'a', 'b']);
                expect([map.size, map.get('a')]).toStrictEqual([1, 1]);
                expect([set.size, set.has('a')]).toStrictEqual([1, true]);
            });
        });

        describe('when the value is a built-in object from another realm', () => {
            it('creates a copy with the same prototype', () => {
                const date = runInNewContext('new Date(1)') as Date;
                const map = runInNewContext('new Map([["a", 1]])') as Map<string, number>;
                const set = runInNewContext('new Set(["a"])') as Set<string>;

                const inputs: unknown[] = [date, map, set];

                expect(inputs.filter(input => copy(input) === input)).toStrictEqual([]);
                expect(copy(date).getTime()).toBe(1);
                expect(copy(map).get('a')).toBe(1);
                expect(copy(set).has('a')).toBe(true);
                expect(Object.getPrototypeOf(copy(map))).toBe(Object.getPrototypeOf(map));
            });
        });

        describe('when the value is a Proxy of a Date, a Map, or a Set', () => {
            it('returns the original Proxy', () => {
                const date: Date = new Proxy(new Date(0), {});
                const map: Map<string, number> = new Proxy(new Map<string, number>(), {});
                const set: Set<string> = new Proxy(new Set<string>(), {});

                expect(copy(date)).toBe(date);
                expect(copy(map)).toBe(map);
                expect(copy(set)).toBe(set);
            });
        });

        describe('when the value is an instance of a subclass with the tag of another class', () => {
            it('creates a copy that does not share the data with the original', () => {
                const map = new MistaggedMap([['a', 1]]);
                const set = new MistaggedSet(['a']);
                copy(map).clear();
                copy(set).clear();

                expect(copy(map)).toBeInstanceOf(MistaggedMap);
                expect(copy(set)).toBeInstanceOf(MistaggedSet);
                expect(map.size).toBe(1);
                expect(set.size).toBe(1);
            });
        });

        describe('when the value is an instance of a tagged subclass from another realm', () => {
            it('creates a copy that does not share the data with the original', () => {
                const input = runInNewContext(`
                    new (class extends Map { get [Symbol.toStringTag]() { return 'Custom'; } })([['a', 1]])
                `) as Map<string, number>;
                copy(input).clear();

                expect(input.size).toBe(1);
            });
        });

        describe('when the value is a Proxy of a Date from another realm', () => {
            it('returns the original Proxy', () => {
                const input: Date = new Proxy(runInNewContext('new Date(7)') as Date, {});

                expect(copy(input)).toBe(input);
            });
        });

        describe('when the value is a built-in object without a `Symbol.toStringTag`', () => {
            it('returns the original object', () => {
                const segments = runInNewContext('new Intl.Segmenter().segment("ab")') as Iterable<unknown>;
                const script: Script = new Script('1 + 1');

                expect(copy(segments)).toBe(segments);
                expect(Array.from(copy(segments))).toHaveLength(2);
                expect(copy(script)).toBe(script);
            });
        });

        describe('when the value is a null-prototype object with a non-enumerable `Symbol.toStringTag`', () => {
            it('returns the original object, as for a module namespace', () => {
                const input = Object.create(null, {
                    [Symbol.toStringTag]: { value: 'Module' },
                    name: { value: 'module', enumerable: true },
                }) as Record<string, string>;

                expect(copy(input)).toBe(input);
            });
        });

        describe('when the value is an object with a prototype that is not the prototype of a class', () => {
            it('returns the original object', () => {
                const input = Object.create({ inherited: true }) as Record<string, unknown>;

                expect(copy(input)).toBe(input);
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

                expect(copy(input)[Symbol.toStringTag]).toBe('tag1');
                expect(reads).toBe(1);
            });

            it('does not read a non-enumerable getter', () => {
                const input: Record<PropertyKey, unknown> = Object.defineProperty({ a: 1 }, Symbol.toStringTag, {
                    get: () => {
                        throw new Error('Read');
                    },
                });
                copy(input)['a'] = 2;

                expect(input['a']).toBe(1);
                expect(Reflect.ownKeys(copy(input))).toStrictEqual(['a']);
            });
        });

        describe('when the value is a plain object with a non-enumerable `Symbol.toStringTag`', () => {
            it('creates a copy without the tag', () => {
                const input = Object.defineProperty({ a: 1 }, Symbol.toStringTag, { value: 'Record' });
                copy(input).a = 2;

                expect(input.a).toBe(1);
                expect(Reflect.ownKeys(copy(input))).toStrictEqual(['a']);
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

                expect(Object.entries(copy(named))).toStrictEqual([['inherited', 1]]);
                expect(Object.getOwnPropertySymbols(copy(keyed))).toStrictEqual([inheritedKey]);
                expect(calls).toBe(0);
            });
        });

        describe('when the value is an array with a getter that hides another element', () => {
            it('replaces the hidden element with an undefined element', () => {
                expect(Object.entries(copy(hidingElement([1, 2])))).toStrictEqual([['0', 1], ['1', undefined]]);
                expect(Object.entries(copy(hidingElement(Object.assign([1, 2], { title: 'title' })))))
                    .toStrictEqual([['0', 1], ['1', undefined], ['title', 'title']]);
            });
        });

        describe('when the value is a Proxy of an array', () => {
            it('copies the stored elements when the Proxy overrides the iterator', () => {
                const input: number[] = withIterator([1, 2], [9]);

                expect(Array.from(input)).toStrictEqual([9]);
                expect(copy(input)).toStrictEqual([1, 2]);
            });

            it('copies the additional properties when the Proxy reorders the keys', () => {
                const sparse: number[] = [];
                sparse[1] = 2;
                const input = new Proxy(Object.assign(sparse, { title: 'title' }), {
                    ownKeys: (target): (string | symbol)[] => Reflect.ownKeys(target).reverse(),
                });

                expect(Object.entries(copy(input))).toStrictEqual([['0', undefined], ['1', 2], ['title', 'title']]);
            });
        });

        describe('when the value is a Proxy of a Date that throws for an absent property', () => {
            it('returns the original Proxy', () => {
                const input: Date = new Proxy(new Date(0), {
                    get: (_, key): never => {
                        throw new Error(String(key));
                    },
                });

                expect(copy(input)).toBe(input);
            });
        });

        describe('when the value is a built-in object with a replaced prototype', () => {
            it('copies a Date as a Date, and a Map as a record', () => {
                const date = Object.setPrototypeOf(new Date(1), null) as Date;
                const map = Object.setPrototypeOf(new Map([['a', 1]]), null) as Map<string, number>;

                expect(Date.prototype.getTime.call(copy(date))).toBe(1);
                expect(copy(map)).not.toBe(map);
                expect(isMapData(copy(map))).toBe(false);
            });
        });

        describe('when the value is an array with a hole that hides an inherited element', () => {
            it('replaces the hole with an undefined element', () => {
                const input: TitledArray = new TitledArray(1);
                const prototype = Object.create(TitledArray.prototype, { 0: { value: 'inherited' } }) as TitledArray;
                Object.setPrototypeOf(input, prototype);

                expect(input[0]).toBe('inherited');
                expect(Object.entries(copy(input)).slice(0, 1)).toStrictEqual([['0', undefined]]);
            });
        });

        describe('when the value is an array with a non-enumerable element', () => {
            it('replaces the element with an undefined element', () => {
                const input: string[] = Object.defineProperty([], '0', { value: 'hidden' });

                expect(Object.entries(copy(input))).toStrictEqual([['0', undefined]]);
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

                expect(copy(input)).toStrictEqual({ first: 1, second: 2 });
            });
        });

        describe('when the value only inherits the prototype of a built-in class', () => {
            it('returns the original object', () => {
                const date = Object.create(Date.prototype) as Date;
                const map = Object.create(Map.prototype) as Map<string, number>;
                const set = Object.create(Set.prototype) as Set<string>;

                expect(copy(date)).toBe(date);
                expect(copy(map)).toBe(map);
                expect(copy(set)).toBe(set);
            });
        });

        describe('when the value is a RegExp or an Error with the `Object` tag', () => {
            it('returns the original object', () => {
                const regExp = Object.assign(/regexp/u, { [Symbol.toStringTag]: 'Object' });
                const error = Object.assign(new Error('error'), { [Symbol.toStringTag]: 'Object' });

                expect(copy(regExp)).toBe(regExp);
                expect(copy(error)).toBe(error);
            });
        });

        describe('when the value is an instance of a Date subclass with a custom `Symbol.toStringTag`', () => {
            it('creates a copy of the subclass', () => {
                const input = Object.assign(new TitledDate(1), { [Symbol.toStringTag]: 'Custom' });
                const output = copy(input);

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

                expect(copy(input)).toStrictEqual({ first: 1 });
            });
        });

        describe('when the value is a function with the `Object` tag', () => {
            it('returns the original function', () => {
                const input = Object.assign(() => 'called', { [Symbol.toStringTag]: 'Object' });

                expect(copy(input)).toBe(input);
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

                expect(copy(input)).toStrictEqual({ first: 1 });
            });
        });

        describe('when the value is an instance of a class with a private field', () => {
            it('creates a copy without the private field', () => {
                const input: Secret = new Secret();
                const output: Secret = copy(input);

                expect(input.value()).toBe('secret');
                expect(output).toBeInstanceOf(Secret);
                expect(() => output.value()).toThrow(TypeError);
            });
        });

        describe('when the value is an instance of a class with a custom `Symbol.toStringTag`', () => {
            it('returns the original object', () => {
                const input: Tagged = new Tagged();

                expect(copy(input)).toBe(input);
            });
        });

        describe('when the value is a null-prototype object with a custom `Symbol.toStringTag`', () => {
            it('creates a shallow copy with a null prototype', () => {
                const input = Object.create(null) as Record<symbol, string>;
                input[Symbol.toStringTag] = 'Custom';
                const output: Record<symbol, string> = copy(input);

                expect(output).not.toBe(input);
                expect(Object.getPrototypeOf(output)).toBeNull();
                expect(output[Symbol.toStringTag]).toBe('Custom');
            });
        });

        describe('when the value is a plain object with a custom `Symbol.toStringTag`', () => {
            it('creates a shallow copy', () => {
                const input: Record<symbol, string> = { [Symbol.toStringTag]: 'Map' };
                const output: Record<symbol, string> = copy(input);

                expect(output).not.toBe(input);
                expect(output[Symbol.toStringTag]).toBe('Map');
            });
        });

        describe('when the value is a built-in prototype', () => {
            it('creates a copy of `Date.prototype` as of a record', () => {
                const output: Date = copy(Date.prototype);

                expect(output).not.toBe(Date.prototype);
                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
            });

            it('returns `TypeError.prototype` and `Number.prototype`', () => {
                expect(copy(TypeError.prototype)).toBe(TypeError.prototype);
                expect(copy(Number.prototype)).toBe(Number.prototype);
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

describe(copyKind, () => {
    it('returns the kind by the internal data of the value', () => {
        expect([[], new Date(0), new Map(), new Set(), {}].map(copyKind))
            .toStrictEqual(['array', 'date', 'map', 'set', 'object']);

        const foreign = runInNewContext('[[], new Date(0), new Map(), new Set(), {}]') as unknown[][];

        expect(foreign.map(copyKind)).toStrictEqual(['array', 'date', 'map', 'set', 'object']);
    });

    describe('when the value does not have the internal data of its class', () => {
        it('returns the other kind', () => {
            expect(copyKind(Object.create(Date.prototype) as Date)).toBe('other');
            expect(copyKind(new Proxy(new Map(), {}))).toBe('other');
            expect(copyKind(new Proxy(new Set(), {}))).toBe('other');
            expect(copyKind(/regexp/u)).toBe('other');
        });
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
            expect(isOrdinaryObject(Object.create(null) as Record<string, unknown>)).toBe(true);
            expect(isOrdinaryObject({})).toBe(true);
            expect(isOrdinaryObject({ [Symbol.toStringTag]: 'Custom' })).toBe(true);
            expect(isOrdinaryObject(new Team([]))).toBe(true);
        });
    });

    describe('when the value is a tagged instance of a class', () => {
        it('returns false', () => {
            expect(isOrdinaryObject(new Tagged())).toBe(false);
        });
    });

    describe('when the value is a built-in object', () => {
        it('returns false', () => {
            expect(isOrdinaryObject(Math)).toBe(false);
            expect(isOrdinaryObject(argumentsOf(1))).toBe(false);
            expect(isOrdinaryObject(new Error('error'))).toBe(false);
            expect(isOrdinaryObject(new Proxy(new Error('error'), {}))).toBe(false);
        });
    });
});

describe(hasNamespaceTag, () => {
    describe('when the value has the tag of a built-in namespace', () => {
        it('returns true', () => {
            expect([Math, JSON, Reflect, Atomics, Intl].map(hasNamespaceTag)).not.toContain(false);
            expect(hasNamespaceTag(
                Object.create(null, { [Symbol.toStringTag]: { value: 'Module' } }) as Record<string, unknown>,
            )).toBe(true);
        });
    });

    describe('when the value has a custom tag or does not have a tag', () => {
        it('returns false', () => {
            expect(hasNamespaceTag({})).toBe(false);
            expect(hasNamespaceTag({ [Symbol.toStringTag]: 'Custom' })).toBe(false);
            expect(hasNamespaceTag(Object.defineProperty({}, Symbol.toStringTag, { value: 'Custom' }))).toBe(false);
        });
    });
});

describe(hasInheritedKey, () => {
    it('compares the own enumerable keys with the keys of the `Object.prototype`', () => {
        expect(hasInheritedKey({ a: 1, [Symbol.toStringTag]: 'Custom' })).toBe(false);
        expect(hasInheritedKey({ constructor: 'a' })).toBe(true);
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
    it('creates a copy of the array', () => {
        const input: string[] = ['a', 'b'];

        expect(copyOfArray(input)).not.toBe(input);
        expect(copyOfArray(input)).toStrictEqual(input);
    });
});

describe(isDenseArray, () => {
    describe('when the array has only enumerable elements', () => {
        it('returns true', () => {
            expect(isDenseArray([])).toBe(true);
            expect(isDenseArray(['a', undefined])).toBe(true);
        });
    });

    describe('when the array has holes or additional properties', () => {
        it('returns false', () => {
            const sparse: string[] = [];
            sparse.length = 1;

            expect(isDenseArray(sparse)).toBe(false);
            expect(isDenseArray(Object.assign(sparse, { title: 'title' }))).toBe(false);
            expect(isDenseArray(Object.assign(['a'], { title: 'title' }))).toBe(false);
            expect(isDenseArray(Object.assign(['a'], { [Symbol.toStringTag]: 'Custom' }))).toBe(false);
        });
    });
});

describe(copyOfObject, () => {
    it('creates a copy of a record from another realm with the same prototype', () => {
        const input = runInNewContext('({ a: 1 })') as Record<string, number>;
        const output: Record<string, number> = copyOfObject(input);

        expect(output).not.toBe(input);
        expect(Object.entries(output)).toStrictEqual([['a', 1]]);
        expect(Object.getPrototypeOf(output)).toBe(Object.getPrototypeOf(input));
    });
});

describe(withPrototypeOf, () => {
    it('sets the prototype of the source on the same target', () => {
        const target: Record<string, unknown> = {};

        expect(withPrototypeOf(new Team([]), target)).toBe(target);
        expect(target).toBeInstanceOf(Team);
    });
});

describe(withPropertiesOf, () => {
    it('sets the prototype and the own enumerable properties of the source on the same target', () => {
        const source: Team = new Team(['a']);
        const target: Record<string, unknown> = {};
        const output: Team = withPropertiesOf(source, target);

        expect(output).toBe(target);
        expect(output).toBeInstanceOf(Team);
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

            expect(withPropertiesOf(source, {})).toStrictEqual({ first: 1 });
        });
    });

    describe('when the target already has an own property of the source', () => {
        it('replaces the property of the target', () => {
            expect(withPropertiesOf({ a: 1, b: 2 }, { a: 0 })).toStrictEqual({ a: 1, b: 2 });
        });
    });

    describe('when the prototype of the source has a read-only property with the same name', () => {
        it('defines an own property on the target', () => {
            const prototype: Record<string, unknown> = Object.freeze({ name: 'inherited' });
            const source: Record<string, unknown> = Object.create(prototype, {
                name: { value: 'own', enumerable: true },
            }) as Record<string, unknown>;

            expect(Object.entries(withPropertiesOf(source, {}))).toStrictEqual([['name', 'own']]);
        });
    });
});

describe(clone, () => {
    it('creates a deep copy of an array', () => {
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

    it('creates a deep copy of a plain object', () => {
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

    it('creates a deep copy of a plain object with an own `constructor` property', () => {
        const input: Record<string, unknown> = JSON.parse('{"constructor":{"name":"x"}}') as Record<string, unknown>;
        const output: Record<string, unknown> = clone(input);

        expect(output).not.toBe(input);
        expect(Object.keys(output)).toStrictEqual(['constructor']);
        expect(output.constructor).toStrictEqual({ name: 'x' });
        expect(output.constructor).not.toBe(input.constructor);
    });

    describe('when the value is a primitive or a function', () => {
        it('returns the original value', () => {
            expect(clone(null)).toBeNull();
            expect(clone('string')).toBe('string');
            expect(clone(Number.NaN)).toBeNaN();
            expect(clone(clone)).toBe(clone);
        });
    });

    describe('when the value has a nested Date', () => {
        it('copies the Date', () => {
            const input: { date: Date; } = { date: new Date(0) };
            const output: { date: Date; } = clone(input);

            expect(output).toStrictEqual(input);
            expect(output.date).not.toBe(input.date);
        });
    });

    describe('when the value is a Map', () => {
        it('clones the keys and the values', () => {
            const key: string[] = ['key'];
            const value: string[] = ['value'];
            const input: Map<string[], string[]> = new Map([[key, value]]);
            const output: Map<string[], string[]> = clone(input);

            expect(output).toStrictEqual(input);
            expect(output.has(key)).toBe(false);
            expect(Array.from(output.values())[0]).not.toBe(value);
            expect(input.get(key)).toBe(value);
        });
    });

    describe('when the value is a Map with a key that cannot be copied', () => {
        it('shares the key with the clone', () => {
            const key: Error = new Error('key');
            const output: Map<Error, string[]> = clone(new Map([[key, ['value']]]));

            expect(output.get(key)).toStrictEqual(['value']);
        });
    });

    describe('when the value is a Map or a Set from another realm', () => {
        it('clones the content', () => {
            const map = runInNewContext('new Map([["a", ["value"]]])') as Map<string, string[]>;
            const set = runInNewContext('new Set([["element"]])') as Set<string[]>;

            expect(clone(map).get('a')).toHaveLength(1);
            expect(clone(map).get('a')).not.toBe(map.get('a'));
            expect(clone(set).size).toBe(1);
            expect(Array.from(clone(set))[0]).not.toBe(Array.from(set)[0]);
        });
    });

    describe('when the value is an array or a Date with the tag of a collection', () => {
        it('clones the value as an array or as a Date', () => {
            const rows = Object.assign([{ id: 1 }], { [Symbol.toStringTag]: 'Map' });
            const date = Object.assign(new TitledDate(1), { [Symbol.toStringTag]: 'Set' });

            expect(clone(rows)[0]).toStrictEqual({ id: 1 });
            expect(clone(rows)[0]).not.toBe(rows[0]);
            expect(clone({ date }).date.getTime()).toBe(1);
            expect(clone({ date }).date).not.toBe(date);
        });
    });

    describe('when the value is a Map from another realm with a tag that is not copied', () => {
        it('clones the content', () => {
            const map = runInNewContext(`
                Object.defineProperty(new (class extends Map {
                    get [Symbol.toStringTag]() { return this.tag; }
                })(), 'tag', { value: 'Map' })
            `) as Map<string, string[]>;
            const item: string[] = ['item'];
            map.set('key', item);
            const output = clone({ map, item });

            expect(output.item).not.toBe(item);
            expect(output.map.get('key')).toBe(output.item);
        });
    });

    describe('when the value is a sparse array', () => {
        it('replaces the holes with undefined elements', () => {
            const input: string[][] = [];
            input[1] = ['a'];
            const output: string[][] = clone(input);

            expect(Object.keys(output)).toStrictEqual(['0', '1']);
            expect(output).toStrictEqual([undefined, ['a']]);
        });
    });

    describe('when the value is an array with a non-enumerable or an inherited element', () => {
        it('replaces the element with an undefined element', () => {
            const hidden = Object.defineProperty([['a']], '0', { enumerable: false });
            const inherited: string[][] = [];
            inherited.length = 1;
            Object.setPrototypeOf(inherited, Object.create(Array.prototype, { 0: { value: ['a'] } }) as string[][]);

            expect(clone(hidden)).toStrictEqual([undefined]);
            expect(Object.entries(clone(inherited))).toStrictEqual([['0', undefined]]);
        });
    });

    describe('when the value is a Proxy of an array that overrides the iterator', () => {
        it('clones the stored elements', () => {
            const row: number[] = [1];
            const input: number[][] = withIterator([row], []);
            const output: number[][] = clone(input);

            expect(output).toStrictEqual([[1]]);
            expect(output[0]).not.toBe(row);
        });
    });

    describe('when the value is a record with a non-enumerable `Symbol.toStringTag`', () => {
        it('clones the enumerable properties without the tag', () => {
            const input = Object.defineProperty({ items: ['a'] }, Symbol.toStringTag, { value: 'Row' });
            const output = clone(input);
            output.items.push('b');

            expect(input.items).toStrictEqual(['a']);
            expect(Reflect.ownKeys(output)).toStrictEqual(['items']);
        });
    });

    describe('when the value is a record with a custom `Symbol.toStringTag`', () => {
        it('clones the properties', () => {
            const input = { items: ['a'], [Symbol.toStringTag]: 'Row' };
            const output = clone(input);

            expect(output.items).toStrictEqual(['a']);
            expect(output.items).not.toBe(input.items);
            expect(output[Symbol.toStringTag]).toBe('Row');
        });
    });

    describe('when the value is an instance of an Array subclass', () => {
        it('clones the elements and the properties', () => {
            const input: TitledArray = new TitledArray('a', 'b');
            input.title = 'title';
            const output: TitledArray = clone(input);

            expect(output).not.toBe(input);
            expect(output).toStrictEqual(input);
            expect(output).toBeInstanceOf(TitledArray);
            expect(output.title).toBe('title');
        });
    });

    describe('when the value has nested class instances and null-prototype objects', () => {
        it('clones the nested objects and keeps their prototypes', () => {
            const team: Team = new Team(['a']);
            const empty = Object.create(null) as Record<string, unknown>;
            const output = clone({ list: [team], empty });

            expect(output).toStrictEqual({ list: [team], empty });
            expect(output.list[0]).toBeInstanceOf(Team);
            expect(output.list[0].members).not.toBe(team.members);
            expect(output.empty).not.toBe(empty);
            expect(Object.getPrototypeOf(output.empty)).toBeNull();
        });
    });

    describe('when the value is a Set', () => {
        it('clones the elements', () => {
            const element: string[] = ['element'];
            const input: Set<string[]> = new Set([element]);
            const output: Set<string[]> = clone(input);

            expect(output).toStrictEqual(input);
            expect(output.has(element)).toBe(false);
            expect(input.has(element)).toBe(true);
        });
    });

    describe('when the value is an instance of a Map subclass that overrides the methods', () => {
        it('clones the entries without the overridden methods', () => {
            const input: LockedMap = new LockedMap();
            Map.prototype.set.call(input, 'a', 1);
            const output: LockedMap = clone(input);

            expect(output).not.toBe(input);
            expect(output).toBeInstanceOf(LockedMap);
            expect(output.get('a')).toBe(1);
        });
    });

    describe('when the value is an instance of a class', () => {
        it('clones the properties and keeps the prototype', () => {
            const input: Team = new Team(['a']);
            const output: Team = clone(input);

            expect(output).toStrictEqual(input);
            expect(output).toBeInstanceOf(Team);
            expect(output.members).not.toBe(input.members);
            expect(output.size()).toBe(1);
        });
    });

    describe('when the value is a null-prototype object', () => {
        it('clones the properties and keeps the null prototype', () => {
            const input = Object.create(null) as Record<string, string[]>;
            input['list'] = ['a'];
            const output: Record<string, string[]> = clone(input);

            expect(Object.getPrototypeOf(output)).toBeNull();
            expect(output['list']).toStrictEqual(['a']);
            expect(output['list']).not.toBe(input['list']);
        });
    });

    describe('when the value has a symbol key', () => {
        it('clones the property', () => {
            const key: symbol = Symbol('key');
            const list: string[] = ['a'];
            const output: Record<symbol, string[]> = clone({ [key]: list });

            expect(output).toStrictEqual({ [key]: ['a'] });
            expect(Reflect.get(output, key)).not.toBe(list);
        });
    });

    describe('when the value has an own `__proto__` property', () => {
        it('clones the property and keeps the prototype', () => {
            const input = JSON.parse('{"__proto__":{"admin":true}}') as Record<string, unknown>;
            const output: Record<string, unknown> = clone(input);

            expect(Object.entries(output)).toStrictEqual([['__proto__', { admin: true }]]);
            expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
            expect(output['admin']).toBeUndefined();
        });
    });

    describe('when the value has circular references', () => {
        it('keeps the references inside the clone', () => {
            const input: Record<string, unknown> = {};
            input['self'] = input;
            input['map'] = new Map([['parent', input]]);
            const output: Record<string, unknown> = clone(input);

            expect(output).not.toBe(input);
            expect(output['self']).toBe(output);
            expect((output['map'] as Map<string, unknown>).get('parent')).toBe(output);
        });
    });

    describe('when the value has a long circular reference', () => {
        it('clones each object', () => {
            const nodes: Record<string, unknown>[] = Array.from({ length: 20000 }, () => ({}));
            nodes.forEach((node, index) => {
                node['next'] = nodes[(index + 1) % nodes.length];
            });
            const output: Record<string, unknown> = clone(nodes[0]);
            const visited: Set<unknown> = new Set(nodes);
            const last = nodes.reduce<Record<string, unknown>>(current => {
                visited.add(current);
                return current['next'] as Record<string, unknown>;
            }, output);

            expect(last).toBe(output);
            expect(visited.size).toBe(40000);
        });
    });

    describe('when the value has several references to one object', () => {
        it('clones the object once', () => {
            const shared: string[] = ['a'];
            const output: string[][] = clone([shared, shared]);

            expect(output[0]).not.toBe(shared);
            expect(output[1]).toBe(output[0]);
        });
    });

    describe('when the value has a frozen object', () => {
        it('returns a clone that is not frozen', () => {
            const output: { list: string[]; } = clone(Object.freeze({ list: Object.freeze(['a']) as string[] }));
            output.list.push('b');

            expect(output.list).toStrictEqual(['a', 'b']);
        });
    });

    describe('when the value has an object that cannot be copied', () => {
        it('shares the object with the clone', () => {
            const error: Error = new Error('error');

            expect(clone({ error }).error).toBe(error);
        });
    });
});

describe(cloneOnce, () => {
    describe('when the clones have a clone of the value', () => {
        it('returns the same clone', () => {
            const value: string[] = ['value'];
            const known: string[] = ['clone'];

            expect(cloneOnce(value, new Map([[value, known]]))).toBe(known);
        });
    });

    describe('when the clones do not have a clone of the value', () => {
        it('adds a shallow copy to the clones', () => {
            const value: string[] = ['value'];
            const clones: Map<unknown, unknown> = new Map();
            const output: string[] = cloneOnce(value, clones);

            expect(output).not.toBe(value);
            expect(clones.get(value)).toBe(output);
        });
    });
});

describe(cloneEntries, () => {
    it('replaces the entries of the same Map with their clones in the same order', () => {
        const value: string[] = ['value'];
        const map: Map<string, string[]> = new Map([['b', value], ['a', []]]);
        cloneEntries(map, new Map());

        expect(Array.from(map)).toStrictEqual([['b', ['value']], ['a', []]]);
        expect(map.get('b')).not.toBe(value);
    });
});

describe(cloneElements, () => {
    it('replaces the elements of the same Set with their clones in the same order', () => {
        const element: string[] = ['b'];
        const set: Set<string[]> = new Set([element, ['a']]);
        cloneElements(set, new Map());

        expect(Array.from(set)).toStrictEqual([['b'], ['a']]);
        expect(set.has(element)).toBe(false);
    });
});

describe(cloneContent, () => {
    it('replaces the content of the same object with its clones', () => {
        const list: string[] = ['a'];
        const output: Record<string, string[]> = { list };
        cloneContent(output, new Map());

        expect(output).toStrictEqual({ list: ['a'] });
        expect(output['list']).not.toBe(list);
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
