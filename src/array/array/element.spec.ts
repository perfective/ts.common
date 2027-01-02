import { describe, expect, it } from '@jest/globals';

import {
    append,
    element,
    end,
    first,
    head,
    indexAfter,
    init,
    insert,
    insertInto,
    last,
    prepend,
    remove,
    replace,
    tail,
} from './element';

const numbers: readonly number[] = [1, 2, 3];

describe(head, () => {
    describe('when given a non-empty array', () => {
        it('returns the first element', () => {
            expect(head(numbers))
                .toBe(1);
            expect(head([null, Math.PI]))
                .toBeNull();
            expect(head([undefined, Math.PI]))
                .toBeUndefined();
        });
    });

    describe('when given an empty array', () => {
        it('returns undefined', () => {
            expect(head<string>([]))
                .toBeUndefined();
        });
    });
});

describe(tail, () => {
    describe('when given an array with at least 2 elements', () => {
        it('returns a sub-array of the given array without the first element', () => {
            expect(tail(numbers))
                .toStrictEqual([2, 3]);
            expect(tail([2.71, null]))
                .toStrictEqual([null]);
            expect(tail([2.71, undefined]))
                .toStrictEqual([undefined]);
        });
    });

    describe('when given an empty array', () => {
        it('returns an empty array', () => {
            expect(tail<string>([]))
                .toStrictEqual([]);
        });
    });

    describe('when given an array with one element', () => {
        it('returns an empty array', () => {
            expect(tail<number>([0]))
                .toStrictEqual([]);
        });
    });
});

describe(end, () => {
    describe('when given a non-empty array', () => {
        it('returns the last element', () => {
            expect(end(numbers))
                .toBe(3);
            expect(end([Math.PI, null]))
                .toBeNull();
            expect(end([Math.PI, 2.71, undefined]))
                .toBeUndefined();
        });
    });

    describe('when given an empty array', () => {
        it('returns undefined', () => {
            expect(end<string>([]))
                .toBeUndefined();
        });
    });
});

describe(init, () => {
    describe('when a given array has at least two elements', () => {
        it('returns a sub-array of the given array without the last element', () => {
            expect(init(numbers))
                .toStrictEqual([1, 2]);
            expect(init([null, 2.71]))
                .toStrictEqual([null]);
            expect(init([undefined, 2.71]))
                .toStrictEqual([undefined]);
        });
    });

    describe('when given an empty array', () => {
        it('returns an empty array', () => {
            expect(init<string>([]))
                .toStrictEqual([]);
        });
    });

    describe('when given an array with one element', () => {
        it('returns an empty array', () => {
            expect(init<number>([0]))
                .toStrictEqual([]);
        });
    });
});

describe(element, () => {
    describe('element(index)', () => {
        describe('when element at a given index is defined', () => {
            it('returns the element', () => {
                expect(element(2)(numbers))
                    .toBe(3);
            });
        });

        describe('when element at a given index is not defined', () => {
            it('returns undefined', () => {
                expect(element(2)([2.71, Math.PI]))
                    .toBeUndefined();
            });
        });

        describe('when the `index` is negative, not an integer, or NaN', () => {
            it('returns undefined', () => {
                expect(element(-1)([2.71, Math.PI]))
                    .toBeUndefined();
                expect(element(0.5)([2.71, Math.PI]))
                    .toBeUndefined();
                expect(element(Number.NaN)([2.71, Math.PI]))
                    .toBeUndefined();
            });
        });
    });
});

describe(first, () => {
    describe('first()', () => {
        describe('when input is a non-empty array', () => {
            it('returns a sub-array with the first element of an array', () => {
                expect(first()(numbers))
                    .toStrictEqual([1]);
            });
        });

        describe('when the input array is empty', () => {
            it('returns an empty array', () => {
                expect(first()([]))
                    .toStrictEqual([]);
            });
        });
    });

    describe('first(count)', () => {
        describe('when the input array length is greater than a given `count`', () => {
            it('returns a sub-array with the first n elements of the input array', () => {
                expect(first(3)([0, 2.71, Math.PI, -1]))
                    .toStrictEqual([0, 2.71, Math.PI]);
            });
        });

        describe('when the input array length is less than or equal a given `count`', () => {
            it('returns a shallow copy of the input array', () => {
                expect(first(3)(numbers))
                    .toStrictEqual(numbers);
                expect(first(3)(numbers))
                    .not.toBe(numbers);
                expect(first(4)(numbers))
                    .toStrictEqual(numbers);
            });
        });

        describe('when the input array is empty', () => {
            it('returns an empty array', () => {
                expect(first(3)([]))
                    .toStrictEqual([]);
            });
        });

        describe('when a given `count` is 0', () => {
            it('returns an empty array', () => {
                expect(first(0)([0, 2.71, Math.PI]))
                    .toStrictEqual([]);
            });
        });
    });
});

describe(last, () => {
    describe('last()', () => {
        describe('when the input array is not empty', () => {
            it('returns a sub-array with the last element of the input array', () => {
                expect(last()(numbers))
                    .toStrictEqual([3]);
            });
        });

        describe('when the input array is empty', () => {
            it('returns an empty array', () => {
                expect(last()([]))
                    .toStrictEqual([]);
            });
        });
    });

    describe('last(count)', () => {
        describe('when the input array length is greater than a given `count`', () => {
            it('returns a sub-array with the last n elements of the input array', () => {
                expect(last(3)([0, 2.71, Math.PI, -1]))
                    .toStrictEqual([2.71, Math.PI, -1]);
            });
        });

        describe('when the input array length is less than or equal to a given `count`', () => {
            it('returns a shallow copy of the input array', () => {
                expect(last(3)(numbers))
                    .toStrictEqual(numbers);
                expect(last(3)(numbers))
                    .not.toBe(numbers);
                expect(last(4)(numbers))
                    .toStrictEqual(numbers);
            });
        });

        describe('when the input array is empty', () => {
            it('returns an empty array', () => {
                expect(last(3)([]))
                    .toStrictEqual([]);
            });
        });

        describe('when a given `count` is 0', () => {
            it('returns an empty array', () => {
                expect(last(0)([0, 2.71, Math.PI]))
                    .toStrictEqual([]);
            });
        });
    });
});

describe(append, () => {
    describe('append(element)', () => {
        it('creates a new array with the "element" added to the end of the array', () => {
            expect(append(Math.PI)([]))
                .toStrictEqual([Math.PI]);
            expect(append(Math.PI)(numbers))
                .toStrictEqual([1, 2, 3, Math.PI]);
        });
    });
});

describe(prepend, () => {
    describe('prepend(element)', () => {
        it('creates a new array with the "element" added to the beginning of the array', () => {
            expect(prepend(Math.PI)([]))
                .toStrictEqual([Math.PI]);
            expect(prepend(Math.PI)(numbers))
                .toStrictEqual([Math.PI, 1, 2, 3]);
        });
    });
});

describe(insert, () => {
    describe('insert(index, element)', () => {
        it('creates a new array with a given `element` inserted at the given index', () => {
            expect(insert(0, Math.PI)([]))
                .toStrictEqual([Math.PI]);
            expect(insert(1, Math.PI)([]))
                .toStrictEqual([Math.PI]);
            expect(insert(2, Math.PI)([2.71]))
                .toStrictEqual([2.71, Math.PI]);
            expect(insert(0, Math.PI)([2.71]))
                .toStrictEqual([Math.PI, 2.71]);
        });

        it('does not change the input array', () => {
            const input = [1, 2, 3];
            insert(1, Math.PI)(input);

            expect(input)
                .toStrictEqual([1, 2, 3]);
        });

        describe('when the `index` is negative', () => {
            it('inserts the `element` before the element counted back from the end of the array', () => {
                expect(insert(-1, Math.PI)(numbers))
                    .toStrictEqual([1, 2, Math.PI, 3]);
                expect(insert(-3, Math.PI)(numbers))
                    .toStrictEqual([Math.PI, 1, 2, 3]);
            });

            describe('when the `index` is before the start of the array', () => {
                it('adds the `element` as the first element', () => {
                    expect(insert(-4, Math.PI)(numbers))
                        .toStrictEqual([Math.PI, 1, 2, 3]);
                });
            });
        });

        describe('when the `index` is not an integer', () => {
            it('truncates the `index` to an integer', () => {
                expect(insert(1.5, Math.PI)(numbers))
                    .toStrictEqual([1, Math.PI, 2, 3]);
                expect(insert(-1.5, Math.PI)(numbers))
                    .toStrictEqual([1, 2, Math.PI, 3]);
            });

            describe('when the `index` is `NaN`', () => {
                it('adds the `element` as the first element', () => {
                    expect(insert(Number.NaN, Math.PI)(numbers))
                        .toStrictEqual([Math.PI, 1, 2, 3]);
                });
            });
        });
    });
});

describe(insertInto, () => {
    describe('insertInto(array, index)', () => {
        const input: readonly number[] = [0, Math.PI];
        const element: number = 2.71;

        describe('when the `index` is 0', () => {
            it('inserts element into the beginning of the array and shifts the rest of the elements', () => {
                expect(insertInto<number>([], 0)(element)).toStrictEqual([element]);
                expect(insertInto(input, 0)(element)).toStrictEqual([element, input[0], input[1]]);
            });
        });

        describe('when the `index` is in the middle of the array', () => {
            it('inserts element into the given index between the existing elements', () => {
                expect(insertInto(input, 1)(element)).toStrictEqual([input[0], element, input[1]]);
            });
        });

        describe('when the `index` is at the end of the array or after it', () => {
            it('inserts element after the existing elements', () => {
                expect(insertInto<number>([], 1)(element)).toStrictEqual([element]);
                expect(insertInto(input, input.length)(element)).toStrictEqual([input[0], input[1], element]);
                expect(insertInto(input, input.length + 1)(element)).toStrictEqual([input[0], input[1], element]);
            });
        });

        describe('when the `index` is negative, not an integer, or NaN', () => {
            it('inserts element into the same index as `insert()`', () => {
                expect(insertInto(input, -1)(element)).toStrictEqual([input[0], element, input[1]]);
                expect(insertInto(input, 1.5)(element)).toStrictEqual([input[0], element, input[1]]);
                expect(insertInto(input, Number.NaN)(element)).toStrictEqual([element, input[0], input[1]]);
            });
        });
    });
});

describe(replace, () => {
    describe('replace(index, element)', () => {
        describe('when the `index` is non-negative', () => {
            it('creates a new array with a given `index` replaced by a given `element`', () => {
                expect(replace(1, Math.PI)([]))
                    .toStrictEqual([Math.PI]);
                expect(replace(1, Math.PI)(numbers))
                    .toStrictEqual([1, Math.PI, 3]);
                expect(replace(2, Math.PI)(numbers))
                    .toStrictEqual([1, 2, Math.PI]);
            });
        });

        describe('when the `index` is negative', () => {
            it('replaces the element counted back from the end of the array', () => {
                expect(replace(-1, Math.PI)(numbers))
                    .toStrictEqual([1, 2, Math.PI]);
                expect(replace(-2, Math.PI)(numbers))
                    .toStrictEqual([1, Math.PI, 3]);
                expect(replace(-3, Math.PI)(numbers))
                    .toStrictEqual([Math.PI, 2, 3]);
            });

            describe('when the `index` is before the start of the array', () => {
                it('adds the `element` as the first element', () => {
                    expect(replace(-1, Math.PI)([]))
                        .toStrictEqual([Math.PI]);
                    expect(replace(-4, Math.PI)(numbers))
                        .toStrictEqual([Math.PI, 1, 2, 3]);
                });
            });
        });

        describe('when the `index` is not an integer', () => {
            it('truncates the `index` to an integer, as `insert()` does', () => {
                expect(replace(-1.5, Math.PI)(numbers))
                    .toStrictEqual([1, 2, Math.PI]);
                expect(replace(-0.5, Math.PI)(numbers))
                    .toStrictEqual([Math.PI, 2, 3]);
                expect(replace(1.5, Math.PI)(numbers))
                    .toStrictEqual([1, Math.PI, 3]);
                expect(replace(Number.NaN, Math.PI)(numbers))
                    .toStrictEqual([Math.PI, 2, 3]);
            });
        });
    });
});

describe(remove, () => {
    describe('remove(index)', () => {
        describe('when the `index` is non-negative', () => {
            it('creates a new array without an element at a given `index`', () => {
                expect(remove(1)([]))
                    .toStrictEqual([]);
                expect(remove(0)([Math.PI]))
                    .toStrictEqual([]);
                expect(remove(1)([2.23, 2.71, Math.PI]))
                    .toStrictEqual([2.23, Math.PI]);
            });
        });

        describe('when the `index` is negative', () => {
            it('removes the element counted back from the end of the array', () => {
                expect(remove(-1)(numbers))
                    .toStrictEqual([1, 2]);
                expect(remove(-2)(numbers))
                    .toStrictEqual([1, 3]);
                expect(remove(-3)(numbers))
                    .toStrictEqual([2, 3]);
            });

            describe('when the `index` is before the start of the array', () => {
                it('returns a copy of the input `array`', () => {
                    expect(remove(-1)([]))
                        .toStrictEqual([]);
                    expect(remove(-4)(numbers))
                        .toStrictEqual([1, 2, 3]);
                });
            });
        });

        describe('when the `index` is not an integer', () => {
            it('truncates the `index` to an integer, as `insert()` does', () => {
                expect(remove(-1.5)(numbers))
                    .toStrictEqual([1, 2]);
                expect(remove(-0.5)(numbers))
                    .toStrictEqual([2, 3]);
                expect(remove(1.5)(numbers))
                    .toStrictEqual([1, 3]);
                expect(remove(Number.NaN)(numbers))
                    .toStrictEqual([2, 3]);
            });
        });
    });
});

describe(indexAfter, () => {
    describe('when the `index` is non-negative', () => {
        it('returns the next index', () => {
            expect(indexAfter(0, 3))
                .toBe(1);
            expect(indexAfter(2, 3))
                .toBe(3);
            expect(indexAfter(5, 3))
                .toBe(6);
        });
    });

    describe('when the `index` is -1', () => {
        it('returns the `length`, so `slice()` returns no elements', () => {
            expect(indexAfter(-1, 3))
                .toBe(3);
            expect(indexAfter(-1, 0))
                .toBe(0);
        });
    });

    describe('when the `index` is less than -1', () => {
        it('returns the next index', () => {
            expect(indexAfter(-2, 3))
                .toBe(-1);
            expect(indexAfter(-3, 3))
                .toBe(-2);
            expect(indexAfter(-4, 3))
                .toBe(-3);
        });
    });

    describe('when the `index` is not an integer', () => {
        it('truncates the `index` to an integer', () => {
            expect(indexAfter(1.5, 3))
                .toBe(2);
            expect(indexAfter(-0.5, 3))
                .toBe(1);
            expect(indexAfter(-1.5, 3))
                .toBe(3);
            expect(indexAfter(-2.5, 3))
                .toBe(-1);
        });

        describe('when the `index` is `NaN`', () => {
            it('returns 1, as `NaN` is `0`', () => {
                expect(indexAfter(Number.NaN, 3))
                    .toBe(1);
            });
        });
    });
});
