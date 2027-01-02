import { replacedTokens, Tokens, tokens as prepared } from './tokens';

/**
 * Represents a template with tokens that can be turned into a string.
 *
 * @since v0.3.0
 */
export interface Format {
    /**
     * A string with tokens wrapped in double curly braces.
     */
    readonly template: string;

    /**
     * A map of the tokens of the {@linkcode Format.template} and their values.
     */
    readonly tokens: Tokens;
}

/**
 * Creates a {@link Format} record with the given `template` and `tokens`.
 *
 * @since v0.3.0
 */
export function format(template: string, tokens: Tokens | unknown[] = {}): Format {
    return {
        template,
        tokens: prepared(tokens),
    };
}

/**
 * Replaces {@link Format.tokens} in the {@link Format.template} and returns the resulting string.
 *
 * Each token is wrapped in the double curly braces.
 * For example, a template with a token `{{foo}}` will be replaced by the string value of the token `foo`.
 * Replaces all tokens in one pass, so the tokens in the token values stay as they are.
 * Keeps the tokens that are not own keys of {@link Format.tokens} as they are.
 * A token key cannot be empty, cannot contain curly braces, and has to match exactly, including spaces.
 *
 * @since v0.3.0
 */
export function formatted(input: Format): string {
    return replacedTokens(input.template, input.tokens);
}
