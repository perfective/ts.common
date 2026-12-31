import { describe, expect, it } from '@jest/globals';

import { replacedTokens, tokenKey, Tokens, tokens } from './tokens';

describe(tokens, () => {
    describe('tokens(string[])', () => {
        it('creates a Tokens record using array indices', () => {
            expect(tokens(['first', 'second', 'third']))
                .toStrictEqual({
                    0: 'first',
                    1: 'second',
                    2: 'third',
                });
        });
    });

    describe('tokens(unknown[])', () => {
        it('converts each value to a string', () => {
            expect(tokens([undefined, null, 1.5, ['a', 'b']]))
                .toStrictEqual({
                    0: 'undefined',
                    1: 'null',
                    2: '1.5',
                    3: 'a,b',
                });
        });

        it('skips the empty slots of a sparse array', () => {
            const input: unknown[] = [];
            input[1] = 'second';

            expect(tokens(input)).toStrictEqual({ 1: 'second' });
        });
    });

    describe('tokens(Tokens)', () => {
        it('returns original Tokens record', () => {
            const input: Tokens = {
                first: '1st',
                second: '2nd',
                third: '3rd',
            };

            expect(tokens(input)).toBe(input);
        });
    });
});

/* eslint-disable @typescript-eslint/no-deprecated -- tests the deprecated function until its removal */
describe(tokenKey, () => {
    it('creates a regular expression to find a token', () => {
        const value: RegExp = tokenKey('id');

        expect(value).toStrictEqual(/\{\{id\}\}/gu);
        expect(value.test('User ID {{id}}')).toBe(true);
    });

    describe('when key has a dash', () => {
        it('creates a regular expression to find a token', () => {
            const value: RegExp = tokenKey('user-id');

            expect(value).toStrictEqual(/\{\{user-id\}\}/gu);
            expect(value.test('User ID {{user-id}}')).toBe(true);
        });
    });

    describe('when key has an underscore', () => {
        it('creates a regular expression to find a token', () => {
            const value: RegExp = tokenKey('user_id');

            expect(value).toStrictEqual(/\{\{user_id\}\}/gu);
            expect(value.test('User ID {{user_id}}')).toBe(true);
        });
    });

    describe('when key has a $ symbol', () => {
        it('create a regular expression to find a token', () => {
            const value: RegExp = tokenKey('id$');

            expect(value).toStrictEqual(/\{\{id\$\}\}/gu);
            expect(value.test('User ID {{id$}}')).toBe(true);
        });
    });

    describe('when key contains regular expression syntax characters', () => {
        it('creates a regular expression to find only the token', () => {
            const value: RegExp = tokenKey('a.b');

            expect(value.test('Value {{a.b}}')).toBe(true);
            expect(tokenKey('a.b').test('Value {{axb}}')).toBe(false);
            expect(tokenKey('(a|b)*').test('Value {{(a|b)*}}')).toBe(true);
            expect(tokenKey('[a]\\^').test('Value {{[a]\\^}}')).toBe(true);
            expect(tokenKey('{a}?+').test('Value {{{a}?+}}')).toBe(true);
        });
    });
});
/* eslint-enable @typescript-eslint/no-deprecated */

describe(replacedTokens, () => {
    it('replaces each token with its value', () => {
        expect(replacedTokens('User {{id}}: {{name}} ({{id}})', {
            id: '1',
            name: 'Alice',
        })).toBe('User 1: Alice (1)');
    });

    it('replaces each token with the output of its value', () => {
        expect(replacedTokens('User {{id}}', { id: '1' }, value => `<${value}>`))
            .toBe('User <1>');
    });

    it('replaces the tokens with a dash, an underscore, a $ symbol, or a # symbol in the key', () => {
        expect(replacedTokens('{{user-id}} {{user_id}} {{id$}} {{id#}}', {
            'user-id': 'a',
            // eslint-disable-next-line @typescript-eslint/naming-convention -- token key under test
            'user_id': 'b',
            'id$': 'c',
            'id#': 'd',
        })).toBe('a b c d');
    });

    it('replaces the tokens with regular expression syntax characters in the key', () => {
        expect(replacedTokens('{{a.b}} {{axb}} {{(a|b)*}} {{[a]\\^}}', {
            'a.b': '1',
            '(a|b)*': '2',
            '[a]\\^': '3',
        })).toBe('1 {{axb}} 2 3');
    });

    it('keeps the tokens with curly braces in the key', () => {
        expect(replacedTokens('{{{a}}}', { '{a}': 'x', 'a': 'y' }))
            .toBe('{y}');
    });

    it('keeps the tokens that are not in the tokens', () => {
        expect(replacedTokens('{{first}} and {{second}}', { first: '1st' }))
            .toBe('1st and {{second}}');
    });

    it('keeps the tokens of the inherited keys', () => {
        expect(replacedTokens('{{constructor}} {{toString}} {{__proto__}}', {}))
            .toBe('{{constructor}} {{toString}} {{__proto__}}');
    });

    it('outputs the token values with replacement patterns as is', () => {
        expect(replacedTokens('Price: {{price}}', { price: "$&5 $1 $$ $` $'" }))
            .toBe("Price: $&5 $1 $$ $` $'");
    });

    it('does not replace the tokens in the token values', () => {
        expect(replacedTokens('{{a}} {{b}}', { a: '{{b}}', b: 'x' }))
            .toBe('{{b}} x');
        expect(replacedTokens('{{a}} {{b}}', { b: 'x', a: '{{b}}' }))
            .toBe('{{b}} x');
        expect(replacedTokens('{{a}}', { a: '{{a}}' }))
            .toBe('{{a}}');
    });
});
