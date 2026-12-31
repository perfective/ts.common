/**
 * A mapping between a token and its string value.
 *
 * @since v0.3.0
 */
export interface Tokens
    extends Record<string, string> {}

/**
 * Creates {@link Tokens} record from a given array of positional tokens,
 * where each token is an index of each value in the given array.
 * Converts each value with `String()` (for example, `undefined` to `'undefined'`),
 * and skips the empty slots of a sparse array.
 *
 * If given a {@link Tokens} object returns the given object.
 *
 * @since v0.3.0
 */
export function tokens(tokens: unknown[] | Tokens): Tokens {
    if (Array.isArray(tokens)) {
        return tokens.reduce((tokens: Tokens, value: unknown, i: number): Tokens => {
            // eslint-disable-next-line @typescript-eslint/no-base-to-string -- generic function
            tokens[i.toString(10)] = String(value);
            return tokens;
        }, {});
    }
    return tokens;
}

/**
 * Creates a token RegExp from a key.
 * Escapes the regular expression syntax characters in the given key.
 *
 * @protected
 *
 * @since v0.3.0
 * @deprecated Since v0.12.0. Use {@link replacedTokens} instead.
 */
export function tokenKey(key: string): RegExp {
    // eslint-disable-next-line security/detect-non-literal-regexp -- TODO(https://github.com/perfective/ts.common/issues/52)
    return new RegExp(
        `\\{\\{${key.replace(/[$()*+.?[\\\]^{|}]/gu, '\\$&')}\\}\\}`,
        'gu',
    );
}

/**
 * Replaces each token in a given `template` with the `output` of its value, in one pass.
 * A token is a key of the given `tokens` wrapped in the double curly braces (for example, `{{id}}`).
 * A key cannot contain curly braces.
 *
 * Keeps a token as it is when its key is not an own key of the given `tokens`.
 * Does not replace the tokens in the token values.
 *
 * @protected
 *
 * @since v0.12.0
 */
export function replacedTokens(
    template: string,
    tokens: Tokens,
    output: (value: string) => string = value => value,
): string {
    return template.replace(/\{\{([^{}]+)\}\}/gu, (token: string, key: string): string => {
        if (Object.prototype.hasOwnProperty.call(tokens, key)) {
            // eslint-disable-next-line security/detect-object-injection -- reading an own property only
            return output(tokens[key]);
        }
        return token;
    });
}
