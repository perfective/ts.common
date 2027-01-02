import { describe, expect, it } from '@jest/globals';

import { format, formatted } from './format';
import { Tokens } from './tokens';

describe(format, () => {
    describe('format(string)', () => {
        it('creates a Format record without tokens', () => {
            expect(format('Output string'))
                .toStrictEqual({
                    template: 'Output string',
                    tokens: {},
                });
        });
    });

    describe('format(string, unknown[])', () => {
        it('creates a Format record with named tokens converted from positional tokens', () => {
            expect(format('Absent values are {{0}} and {{1}}', [undefined, null]))
                .toStrictEqual({
                    template: 'Absent values are {{0}} and {{1}}',
                    tokens: {
                        0: 'undefined',
                        1: 'null',
                    },
                });
        });
    });

    describe('format(string, Tokens)', () => {
        it('creates a Format record with the given Tokens', () => {
            const tokens: Tokens = {
                first: '1st',
                second: '2n',
            };

            expect(format('Output values: {{first}}, {{second}}', tokens))
                .toStrictEqual({
                    template: 'Output values: {{first}}, {{second}}',
                    tokens,
                });
        });
    });
});

describe(formatted, () => {
    it('replaces named tokens in the string', () => {
        expect(formatted({
            template: 'Formatted values: {{first}}, {{second}}, {{third}}',
            tokens: {
                first: '1st',
                second: '2nd',
                third: 'and 3rd',
            },
        })).toBe('Formatted values: 1st, 2nd, and 3rd');
    });

    it('replaces each occurrence of a repeated token', () => {
        expect(formatted(format('{{a}}, {{b}}, {{a}}', { a: 'x', b: 'y' })))
            .toBe('x, y, x');
    });

    describe('when a token is not defined', () => {
        it('skips the token', () => {
            expect(formatted({
                template: 'Formatted values: {{first}}, {{second}}, {{third}}, and {{fourth}}',
                tokens: {
                    first: '1st',
                    second: '2nd',
                    third: 'and 3rd',
                },
            })).toBe('Formatted values: 1st, 2nd, and 3rd, and {{fourth}}');
            expect(formatted({
                template: 'Formatted values: {{first}}, {{second}}',
                tokens: {
                    first: '1st',
                    second: '2nd',
                    third: 'and 3rd',
                },
            })).toBe('Formatted values: 1st, 2nd');
        });
    });

    it('outputs token values with replacement patterns as is', () => {
        expect(formatted({
            template: 'Price: {{price}}',
            tokens: {
                price: "$&5 $1 $$ $` $'",
            },
        })).toBe("Price: $&5 $1 $$ $` $'");
    });

    it('does not replace the tokens in the token values', () => {
        expect(formatted(format('{{a}} {{b}}', { a: '{{b}}', b: 'x' })))
            .toBe('{{b}} x');
        expect(formatted(format('{{a}} {{b}}', { b: 'x', a: '{{b}}' })))
            .toBe('{{b}} x');
        expect(formatted(format('{{0}} and {{1}}', ['{{1}}', 'b'])))
            .toBe('{{1}} and b');
    });

    it('keeps the tokens with an empty key', () => {
        expect(formatted(format('{{}} {{a}}', { '': 'x', 'a': 'y' })))
            .toBe('{{}} y');
    });

    it('keeps the tokens with a key in other spaces', () => {
        expect(formatted(format('{{ a }} {{a}}', { a: 'x' })))
            .toBe('{{ a }} x');
    });

    it('keeps the tokens of the inherited keys', () => {
        expect(formatted(format('{{constructor}}')))
            .toBe('{{constructor}}');
    });
});
