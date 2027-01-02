import { describe, expect, it } from '@jest/globals';

import {
    charAt,
    charCodeAt,
    codePointAt,
    concat,
    concatTo,
    endsWith,
    includes,
    indexOf,
    lastIndexOf,
    lowerCase,
    normalize,
    padEnd,
    padStart,
    repeat,
    replace,
    replaceWith,
    search,
    slice,
    split,
    startsWith,
    trim,
    upperCase,
} from './lift';

const regionalIndicatorSymbolLetterU = '\u{1F1FA}';
const regionalIndicatorSymbolLetterS = '\u{1F1F8}';
const copyrightSign = '\u{A9}';
const lowSurrogateOfRegionalIndicatorSymbolLetterU = '\u{DDFA}';
const lowSurrogateOfRegionalIndicatorSymbolLetterS = '\u{DDF8}';
const nWithTilde = '\u{F1}';
const combiningTilde = '\u{303}';
const longS = '\u{1E9B}';
const combiningDotBelow = '\u{323}';
const sWithDotBelowAndDotAbove = '\u{1E69}';
const combiningDotAbove = '\u{307}';
const noBreakSpace = '\u{A0}';

describe(charAt, () => {
    describe('charAt(index)', () => {
        it('returns the character at the given index', () => {
            expect(charAt(0)('CharAt')).toBe('C');
            expect(charAt(5)('CharAt')).toBe('t');
        });

        describe('when the index is out of range', () => {
            it('returns an empty string', () => {
                expect(charAt(-1)('CharAt')).toBe('');
                expect(charAt(6)('CharAt')).toBe('');
            });
        });
    });
});

describe(charCodeAt, () => {
    describe('charCodeAt(index)', () => {
        it('returns the Unicode value of the character at the given index', () => {
            expect(charCodeAt(0)('ABC')).toBe(65);
            expect(charCodeAt(1)('ABC')).toBe(66);
            expect(charCodeAt(2)('ABC')).toBe(67);
        });

        describe('when the index is out of range', () => {
            it('returns NaN', () => {
                expect(charCodeAt(-1)('ABC')).toStrictEqual(Number.NaN);
                expect(charCodeAt(3)('ABC')).toStrictEqual(Number.NaN);
            });
        });
    });
});

describe(codePointAt, () => {
    describe('codePointAt(position)', () => {
        /* eslint-disable jest/max-expects -- checking different codepoints */
        describe('when UTF-16 surrogate pair is available', () => {
            it('returns code point value at the given position', () => {
                expect(codePointAt(0)(regionalIndicatorSymbolLetterU)).toBe(0x1F1FA);
                expect(codePointAt(0)('🇺')).toBe(0x1F1FA);
                expect(codePointAt(0)('🇺🇸')).toBe(0x1F1FA);
                expect(codePointAt(0)(regionalIndicatorSymbolLetterS)).toBe(0x1F1F8);
                expect(codePointAt(0)('🇸')).toBe(0x1F1F8);
                expect(codePointAt(2)('🇺🇸')).toBe(0x1F1F8);
            });
        });

        describe('when UTF-16 surrogate pair is not available', () => {
            it('returns code unit at the given position', () => {
                expect(codePointAt(0)(copyrightSign)).toBe(0xA9);
                expect(codePointAt(0)('©')).toBe(0xA9);
                expect(codePointAt(0)(lowSurrogateOfRegionalIndicatorSymbolLetterU)).toBe(0xDDFA);
                expect(codePointAt(1)('🇺')).toBe(0xDDFA);
                expect(codePointAt(1)('🇺🇸')).toBe(0xDDFA);
                expect(codePointAt(0)(lowSurrogateOfRegionalIndicatorSymbolLetterS)).toBe(0xDDF8);
                expect(codePointAt(1)('🇸')).toBe(0xDDF8);
                expect(codePointAt(3)('🇺🇸')).toBe(0xDDF8);
            });
        });

        describe('when no element at the specified position is available', () => {
            it('returns undefined', () => {
                expect(codePointAt(1)('©')).toBeUndefined();
                expect(codePointAt(2)('🇺')).toBeUndefined();
                expect(codePointAt(2)('🇸')).toBeUndefined();
                expect(codePointAt(4)('🇺🇸')).toBeUndefined();
            });
        });
        /* eslint-enable jest/max-expects */
    });
});

describe(concat, () => {
    describe('concat(strings)', () => {
        it('concatenates provided strings to the end', () => {
            expect(concat('!')('Hello')).toBe('Hello!');
            expect(concat(' ', 'World', '!')('Hello')).toBe('Hello World!');
            // eslint-disable-next-line unicorn/no-useless-spread -- a demo of a spread for testing only
            expect(concat(...[' ', 'World', '!'])('Hello')).toBe('Hello World!');
        });
    });
});

describe(concatTo, () => {
    describe('concatTo(value)', () => {
        it('concatenates input strings to the given value', () => {
            expect(concatTo('Hello')('!')).toBe('Hello!');
            expect(concatTo('Hello')([' ', 'World', '!'])).toBe('Hello World!');
        });

        it('concatenates more input strings than a function call accepts as arguments', () => {
            const input: string[] = Array.from({ length: 200_000 }, () => 'a');

            expect(concatTo('b')(input)).toHaveLength(200_001);
        });

        it('can be passed to the `Promise.then()` method', async () => {
            const output: string = await Promise.resolve([' ', 'World', '!']).then(concatTo('Hello'));

            expect(output).toBe('Hello World!');
        });
    });
});

describe(endsWith, () => {
    describe('endsWith(search)', () => {
        describe('when the given value ends with the search substring', () => {
            it('returns true', () => {
                expect(endsWith('World')('Hello World')).toBe(true);
            });
        });

        describe('when the given value does not end with the search substring', () => {
            it('returns false', () => {
                expect(endsWith('World')('Hello World!')).toBe(false);
            });
        });
    });

    describe('endsWith(search, endPosition)', () => {
        describe('when the part of the value before `endPosition` ends with the search substring', () => {
            it('returns true', () => {
                expect(endsWith('Hello', 5)('Hello World')).toBe(true);
            });
        });

        describe('when the part of the value before `endPosition` does not end with the search substring', () => {
            it('returns false', () => {
                expect(endsWith('World', 5)('Hello World')).toBe(false);
            });
        });
    });
});

describe(includes, () => {
    describe('includes(search)', () => {
        describe('when the given value includes the search substring', () => {
            it('returns true', () => {
                expect(includes('H')('Hello World')).toBe(true);
                expect(includes('W')('Hello World')).toBe(true);
                expect(includes('o W')('Hello World')).toBe(true);
            });
        });

        describe('when the given value does not include the search substring', () => {
            it('returns false', () => {
                expect(includes('!')('Hello World')).toBe(false);
                expect(includes('O W')('Hello World')).toBe(false);
            });
        });
    });

    describe('includes(search, from)', () => {
        describe('when the given value starting at the "from" index includes the search substring', () => {
            it('returns true', () => {
                expect(includes('W', 6)('Hello World')).toBe(true);
                expect(includes('W', -1)('Hello World')).toBe(true);
            });
        });

        describe('when the given value starting at the "from" index does not include the search substring', () => {
            it('returns false', () => {
                expect(includes('W', 7)('Hello World')).toBe(false);
                expect(includes('W', 11)('Hello World')).toBe(false);
            });
        });
    });
});

describe(indexOf, () => {
    describe('indexOf(search)', () => {
        describe('when substring is present', () => {
            it('returns the index of the search substring in the given value', () => {
                expect(indexOf('')('Hello World')).toBe(0);
                expect(indexOf('World')('Hello World')).toBe(6);
            });
        });

        describe('when the search substring is not present in the given value', () => {
            it('returns -1', () => {
                expect(indexOf('Earth')('Hello World')).toBe(-1);
            });
        });

        describe('when the substring has a different case', () => {
            it('returns -1', () => {
                expect(indexOf('world')('Hello World')).toBe(-1);
            });
        });
    });

    describe('indexOf(search, from)', () => {
        describe('when substring is present', () => {
            it('returns the index of the search substring in the given value', () => {
                expect(indexOf('', 6)('Hello World')).toBe(6);
                expect(indexOf('World', 6)('Hello World')).toBe(6);
                expect(indexOf('World', -5)('Hello World')).toBe(6);
            });
        });

        describe('when the from index is negative', () => {
            it('returns the index of the search substring', () => {
                expect(indexOf('Hello', -5)('Hello World')).toBe(0);
                expect(indexOf('World', -5)('Hello World')).toBe(6);
            });
        });

        describe('when the search substring is not present in the given value', () => {
            it('returns -1', () => {
                expect(indexOf('Hello', 6)('Hello World')).toBe(-1);
                expect(indexOf('world', 6)('Hello World')).toBe(-1);
            });
        });
    });
});

describe(lastIndexOf, () => {
    describe('lastIndexOf(search)', () => {
        it('returns the index of the last occurrence of the search value', () => {
            expect(lastIndexOf('One')('One, two, three. One.'))
                .toBe(17);
        });

        describe('when the search value is not found', () => {
            it('returns -1', () => {
                expect(lastIndexOf('Four')('One, two, three. One.'))
                    .toBe(-1);
            });
        });

        describe('when the substring has a different case', () => {
            it('returns -1', () => {
                expect(lastIndexOf('one')('One, two, three. One.'))
                    .toBe(-1);
            });
        });
    });

    describe('lastIndexOf(search, from)', () => {
        describe('when "from" index less than string length', () => {
            it('returns the index of the last occurrence', () => {
                expect(lastIndexOf('two', 17)('One, two, three. One, two.'))
                    .toBe(5);
            });
        });

        describe('when "from" index above string length', () => {
            it('returns the index of the last occurrence', () => {
                expect(lastIndexOf('two', 26)('One, two, three. One, two.'))
                    .toBe(22);
            });
        });

        describe('when the string starts with the "search"', () => {
            describe('when the "from" index is less than or equal to 0', () => {
                it('returns 0', () => {
                    expect(lastIndexOf('One', 0)('One, two, three. One, two.'))
                        .toBe(0);
                    expect(lastIndexOf('One', -24)('One, two, three. One, two.'))
                        .toBe(0);
                });
            });
        });

        describe('when the string does not start with the "search"', () => {
            describe('when the "from" index is less than or equal to 0', () => {
                it('returns -1', () => {
                    expect(lastIndexOf('two', 0)('One, two, three. One, two.'))
                        .toBe(-1);
                    expect(lastIndexOf('two', -24)('One, two, three. One, two.'))
                        .toBe(-1);
                });
            });
        });
    });
});

describe(lowerCase, () => {
    describe('lowerCase(value)', () => {
        it('returns a string with all characters in lower case', () => {
            expect(lowerCase('Example String'))
                .toBe('example string');
        });
    });
});

describe(normalize, () => {
    describe('normalize()', () => {
        it('uses canonical equivalence normalization in composed form by default', () => {
            expect(normalize()(nWithTilde))
                .toStrictEqual(normalize()(`n${combiningTilde}`));
        });
    });

    /* eslint-disable unicorn/no-unnecessary-default-arguments -- test of the explicit default argument */
    describe(`normalize('NFC')`, () => {
        it('normalizes a unicode string with canonical equivalence normalization in composed form', () => {
            expect(normalize('NFC')(nWithTilde))
                .toHaveLength(1);
            expect(normalize('NFC')(`n${combiningTilde}`))
                .toHaveLength(1);
            expect(normalize('NFC')(nWithTilde))
                .toStrictEqual(normalize('NFC')(`n${combiningTilde}`));
        });
    });
    /* eslint-enable unicorn/no-unnecessary-default-arguments */

    describe(`normalize('NFD')`, () => {
        it('normalizes a unicode string with canonical equivalence normalization in decomposed form', () => {
            expect(normalize('NFD')(nWithTilde))
                .toHaveLength(2);
            expect(normalize('NFD')(`n${combiningTilde}`))
                .toHaveLength(2);
            expect(normalize('NFD')(nWithTilde))
                .toStrictEqual(normalize('NFD')(`n${combiningTilde}`));
        });
    });

    describe(`normalize('NFKC')`, () => {
        it('normalize a unicode string with compatibility-composed normalization', () => {
            expect(normalize('NFKC')(`${longS}${combiningDotBelow}`))
                .toBe(sWithDotBelowAndDotAbove);
        });
    });

    describe(`normalize('NFKD')`, () => {
        it('normalize a unicode string with compatibility-decomposed normalization', () => {
            expect(normalize('NFKD')(`${longS}${combiningDotBelow}`))
                .toBe(`s${combiningDotBelow}${combiningDotAbove}`);
        });
    });
});

describe(padEnd, () => {
    describe('padEnd(length)', () => {
        describe('when the target `length` is greater than the input string length', () => {
            it('makes a string of the target "length" by adding spaces to the end of the string', () => {
                expect(padEnd(15)('Hello, World!'))
                    .toBe('Hello, World!  ');
            });
        });

        describe('when the given `length` is less than or equal to the input string length', () => {
            it('returns the input string as is', () => {
                expect(padEnd(10)('Hello, World!'))
                    .toBe('Hello, World!');
            });
        });
    });

    describe('padEnd(length, fill)', () => {
        it('makes a string of the given `length` by adding "fill" strings to the end of the string', () => {
            expect(padEnd(15, '?!')('Hello, World!'))
                .toBe('Hello, World!?!');
            expect(padEnd(16, '?!')('Hello, World!'))
                .toBe('Hello, World!?!?');
            expect(padEnd(17, '?!')('Hello, World!'))
                .toBe('Hello, World!?!?!');
        });
    });
});

describe(padStart, () => {
    describe('padStart(length)', () => {
        describe('when the given `length` is greater than the input string length', () => {
            it('makes a string of the target "length" by adding spaces to the beginning of the string', () => {
                expect(padStart(15)('Hello, World!'))
                    .toBe('  Hello, World!');
            });
        });

        describe('when the given `length` is less than or equal to the input string length', () => {
            it('returns the input string as is', () => {
                expect(padStart(10)('Hello, World!'))
                    .toBe('Hello, World!');
            });
        });
    });

    describe('padStart(length, fill)', () => {
        it('makes a string of the target "length" by adding "fill" strings to the beginning of the string', () => {
            expect(padStart(15, '* ')('Hello, World!'))
                .toBe('* Hello, World!');
            expect(padStart(16, '* ')('Hello, World!'))
                .toBe('* *Hello, World!');
            expect(padStart(17, '* ')('Hello, World!'))
                .toBe('* * Hello, World!');
        });
    });
});

describe(repeat, () => {
    describe('repeat(count)', () => {
        it('repeats the input string the given "count" of times', () => {
            expect(repeat(3)('A'))
                .toBe('AAA');
            expect(repeat(2)('Abc'))
                .toBe('AbcAbc');
            expect(repeat(1)('Abc'))
                .toBe('Abc');
        });

        describe('when the given `count` is 0', () => {
            it('returns an empty string', () => {
                expect(repeat(0)('A'))
                    .toBe('');
            });
        });

        describe('when the given `count` is a fraction', () => {
            it('ignores the fractional part', () => {
                expect(repeat(2.9)('A'))
                    .toBe('AA');
            });
        });

        describe('when the given `count` is infinite', () => {
            it('throws a RangeError', () => {
                expect(() => repeat(Number.POSITIVE_INFINITY)('A'))
                    .toThrow(RangeError);
            });
        });

        describe('when the given `count` is a negative number', () => {
            it('throws a RangeError', () => {
                expect(() => repeat(-1)('A'))
                    .toThrow(RangeError);
            });
        });
    });
});

describe(replace, () => {
    describe('replace(search, replacement)', () => {
        describe('when the `search` is a string', () => {
            it('replaces the first occurrence', () => {
                expect(replace('One', 'Uno')('One, two, three. One, two.'))
                    .toBe('Uno, two, three. One, two.');
            });
        });

        describe('when the `search` is a RegExp without a global flag', () => {
            it('replaces the first occurrence', () => {
                expect(replace(/One/u, 'Uno')('One, two, three. One, two.'))
                    .toBe('Uno, two, three. One, two.');
            });
        });

        describe('when the `search` is a RegExp with a global flag', () => {
            it('replaces all occurrences', () => {
                expect(replace(/One/gu, 'Uno')('One, two, three. One, two.'))
                    .toBe('Uno, two, three. Uno, two.');
            });
        });

        it('expands the special replacement patterns', () => {
            expect(replace('two', '[$&]')('One, two, three.'))
                .toBe('One, [two], three.');
            expect(replace(/(\w+), (\w+)/u, '$2, $1')('One, two, three.'))
                .toBe('two, One, three.');
            expect(replace('two', '$$2')('One, two, three.'))
                .toBe('One, $2, three.');
        });
    });
});

describe(replaceWith, () => {
    describe('replaceWith(search, replacement)', () => {
        it('inserts the special replacement patterns as is', () => {
            expect(replaceWith('two', () => '[$&]')('One, two, three.'))
                .toBe('One, [$&], three.');
        });

        describe('when the `search` is a string', () => {
            it('replaces the first occurrence', () => {
                expect(replaceWith('One', match => match.toLowerCase())('One, two, three. One, two.'))
                    .toBe('one, two, three. One, two.');
            });
        });

        describe('when the `search` is a RegExp without a global flag', () => {
            it('replaces the first occurrence', () => {
                expect(replaceWith(/(\w{3}), (\w{3})/u, match => match.toLowerCase())('One, two, three. One, two.'))
                    .toBe('one, two, three. One, two.');
            });
        });

        describe('when the `search` is a RegExp with a global flag', () => {
            it('replaces all occurrences', () => {
                expect(replaceWith(/(\w{3}), (\w{3})/gu, match => match.toLowerCase())('One, two, three. One, two.'))
                    .toBe('one, two, three. one, two.');
            });
        });
    });
});

describe(search, () => {
    describe('search(search)', () => {
        it('returns an index of the first match between the regular expression and the given string', () => {
            expect(search(/\w{5}/u)('One, two, three. Six, seven, eight.'))
                .toBe(10);
        });

        describe('when no match is found', () => {
            it('returns -1', () => {
                expect(search(/\w{6}/u)('One, two, three. Six, seven, eight.'))
                    .toBe(-1);
            });
        });
    });
});

describe(slice, () => {
    describe('slice(start)', () => {
        describe('when the `start` is positive', () => {
            it('returns a substring from the `start` index', () => {
                expect(slice(7)('Hello, World'))
                    .toBe('World');
            });
        });

        describe('when the `start` is negative', () => {
            it('returns a substring from the `start` index', () => {
                expect(slice(-5)('Hello, World'))
                    .toBe('World');
            });
        });
    });

    describe('slice(start, end)', () => {
        describe('when the `start` and `end` are positive', () => {
            it('returns a substring from the `start` index to the `end` index', () => {
                expect(slice(17, 20)('One, two, three. One, two.'))
                    .toBe('One');
            });
        });

        describe('when the `start` and `end` are negative', () => {
            it('returns a substring from the `start` index to the `end` index', () => {
                expect(slice(-9, -6)('One, two, three. One, two.'))
                    .toBe('One');
            });
        });
    });
});

describe(split, () => {
    describe('split(separator)', () => {
        it('returns an array of strings split by a separator', () => {
            expect(split(',')('a,b,c'))
                .toStrictEqual(['a', 'b', 'c']);
        });

        describe('when a given separator is not in the string', () => {
            it('returns an array with the original string', () => {
                expect(split(',')('abc'))
                    .toStrictEqual(['abc']);
            });
        });
    });

    describe('split(RegExp)', () => {
        it('returns an array of strings split by a regular expression', () => {
            expect(split(/[,;]/u)('a,b;c'))
                .toStrictEqual(['a', 'b', 'c']);
        });

        it('adds the matches of the capturing groups to the output', () => {
            expect(split(/(,)|;/u)('a,b;c'))
                .toStrictEqual(['a', ',', 'b', undefined, 'c']);
        });
    });

    describe('split(separator, limit)', () => {
        it('returns an array of strings split by a separator up to the limit count', () => {
            expect(split(',', 2)('a,b,c'))
                .toStrictEqual(['a', 'b']);
        });

        describe('when then given `limit` is a float number', () => {
            it('returns an array with the floored limit value', () => {
                expect(split(',', 2.9)('a,b,c'))
                    .toStrictEqual(['a', 'b']);
            });
        });

        describe('when the given `limit` is zero', () => {
            it('returns an empty array', () => {
                expect(split(',', 0)('a,b,c'))
                    .toStrictEqual([]);
            });
        });

        describe('when the given `limit` is negative', () => {
            it('returns an array with all split elements', () => {
                expect(split(',', -1)('a,b,c'))
                    .toStrictEqual(['a', 'b', 'c']);
            });
        });
    });
});

describe(startsWith, () => {
    describe('startsWith(search)', () => {
        describe('when the string starts with the given "search"', () => {
            it('returns true', () => {
                expect(startsWith('Hello')('Hello, World'))
                    .toBe(true);
            });
        });

        describe('when the string does not start with the given "search"', () => {
            it('returns false', () => {
                expect(startsWith('World')('Hello, World'))
                    .toBe(false);
            });
        });

        describe('when the "search" has a different case', () => {
            it('returns false', () => {
                expect(startsWith('hello')('Hello, World'))
                    .toBe(false);
            });
        });
    });

    describe('startsWith(search, from)', () => {
        describe('when the string starts with the given "search" in the "from" index', () => {
            it('returns true', () => {
                expect(startsWith('World', 7)('Hello, World'))
                    .toBe(true);
            });
        });

        describe('when the string does not start with the given "search" in the "from" index', () => {
            it('returns false', () => {
                expect(startsWith('Hello', 7)('Hello, World'))
                    .toBe(false);
            });
        });
    });
});

describe(trim, () => {
    describe('trim(value)', () => {
        it('removes the leading and trailing white spaces, line terminators from a string', () => {
            expect(trim(` \tabc${noBreakSpace}\n`))
                .toBe('abc');
        });
    });
});

describe(upperCase, () => {
    describe('upperCase(value)', () => {
        it('returns a string with all characters in upper case', () => {
            expect(upperCase('Example String'))
                .toBe('EXAMPLE STRING');
        });
    });
});
