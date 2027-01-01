// eslint-disable-next-line max-classes-per-file -- provide example classes required for testing
import { runInNewContext } from 'node:vm';

import { describe, expect, it } from '@jest/globals';

import {
    addClone,
    clone,
    cloneContent,
    cloneElements,
    cloneEntries,
    cloneOnce,
    copy,
    copyWithData,
    dataOrNull,
    hasMethod,
    hasNoMethod,
    hasTag,
    isOrdinaryObject,
    storedElements,
    withPropertiesOf,
} from './object';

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
                expect(copy(hasTag)).toBe(hasTag);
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

                expect(storedElements(array)).toStrictEqual(['a', 'b']);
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

        describe('when the value is an object with the tag of a built-in class', () => {
            it('returns the original object', () => {
                const input: Record<symbol, string> = { [Symbol.toStringTag]: 'Map' };

                expect(copy(input)).toBe(input);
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
            it('returns the original object', () => {
                const input: Record<symbol, string> = { [Symbol.toStringTag]: 'Custom' };

                expect(copy(input)).toBe(input);
            });
        });

        describe('when the value is a built-in prototype without a `Symbol.toStringTag`', () => {
            it('creates a copy as of a record', () => {
                const output: Date = copy(Date.prototype);

                expect(output).not.toBe(Date.prototype);
                expect(Object.getPrototypeOf(output)).toBe(Object.prototype);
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

describe(withPropertiesOf, () => {
    it('sets the prototype and the own enumerable properties of the source on the same target', () => {
        const source: Team = new Team(['a']);
        const target: Record<string, unknown> = {};
        const output: Team = withPropertiesOf(source, target);

        expect(output).toBe(target);
        expect(output).toBeInstanceOf(Team);
        expect(Object.entries(output)).toStrictEqual([['members', ['a']]]);
    });

    describe('when the target already has an own property of the source', () => {
        it('keeps the property of the target', () => {
            expect(withPropertiesOf({ a: 1, b: 2 }, { a: 0 })).toStrictEqual({ a: 0, b: 2 });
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

describe(dataOrNull, () => {
    describe('when the function returns a value', () => {
        it('returns the value', () => {
            expect(dataOrNull(() => 'data')).toBe('data');
        });
    });

    describe('when the function throws', () => {
        it('returns null', () => {
            expect(dataOrNull(() => {
                throw new TypeError('No data');
            })).toBeNull();
        });
    });
});

describe(hasTag, () => {
    describe('when the value has the given tag', () => {
        it('returns true', () => {
            expect(hasTag({}, 'Object')).toBe(true);
            expect(hasTag(new Team([]), 'Object')).toBe(true);
            expect(hasTag(new Date(0), 'Date')).toBe(true);
            expect(hasTag({ [Symbol.toStringTag]: 'Custom' }, 'Custom')).toBe(true);
        });
    });

    describe('when the value has another tag', () => {
        it('returns false', () => {
            expect(hasTag(null, 'Object')).toBe(false);
            expect(hasTag([], 'Object')).toBe(false);
            expect(hasTag(Math, 'Object')).toBe(false);
            expect(hasTag({ [Symbol.toStringTag]: 'Custom' }, 'Object')).toBe(false);
        });
    });
});

describe(isOrdinaryObject, () => {
    describe('when the value is a record, an instance of a class, or a built-in prototype', () => {
        it('returns true', () => {
            expect(isOrdinaryObject({})).toBe(true);
            expect(isOrdinaryObject(new Team([]))).toBe(true);
            expect(isOrdinaryObject(Error.prototype)).toBe(true);
        });
    });

    describe('when the value has a custom `Symbol.toStringTag`', () => {
        it('returns false', () => {
            expect(isOrdinaryObject(new Tagged())).toBe(false);
            expect(isOrdinaryObject({ [Symbol.toStringTag]: 'Object' })).toBe(false);
        });
    });

    describe('when the value is an Error, a RegExp, or their Proxy', () => {
        it('returns false', () => {
            expect(isOrdinaryObject(new Error('error'))).toBe(false);
            expect(isOrdinaryObject(/regexp/u)).toBe(false);
            expect(isOrdinaryObject(new Proxy(new Error('error'), {}))).toBe(false);
            expect(isOrdinaryObject(new Proxy(/regexp/u, {}))).toBe(false);
        });
    });
});

describe(storedElements, () => {
    it('returns the elements by their indexes', () => {
        expect(storedElements(new OverriddenArray('a', 'b'))).toStrictEqual(['a', 'b']);
    });
});

describe(copyWithData, () => {
    describe('when the data function returns an object', () => {
        it('returns the object with the properties of the value', () => {
            const target: Record<string, unknown> = {};

            expect(copyWithData({ a: 1 }, () => target)).toBe(target);
            expect(target).toStrictEqual({ a: 1 });
        });
    });

    describe('when the data function throws', () => {
        it('returns the original value', () => {
            const value: Record<string, unknown> = {};

            expect(copyWithData(value, () => {
                throw new TypeError('No data');
            })).toBe(value);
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
        it('adds the clone to the clones', () => {
            const value: string[] = ['value'];
            const clones: Map<unknown, unknown> = new Map();
            const output: string[] = cloneOnce(value, clones);

            expect(output).not.toBe(value);
            expect(clones.get(value)).toBe(output);
        });
    });
});

describe(addClone, () => {
    describe('when the value can be copied', () => {
        it('adds a deep copy of the value to the clones', () => {
            const value: string[][] = [['a']];
            const clones: Map<unknown, unknown> = new Map();
            addClone(value, clones);

            expect(clones.get(value)).toStrictEqual([['a']]);
            expect(clones.get(value)).not.toBe(value);
            expect(clones.get(value[0])).not.toBe(value[0]);
        });
    });

    describe('when the value cannot be copied', () => {
        it('adds the value to the clones', () => {
            const value: Error = new Error('error');
            const clones: Map<unknown, unknown> = new Map();
            addClone(value, clones);

            expect(clones.get(value)).toBe(value);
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
