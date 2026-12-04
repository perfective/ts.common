import { createRequire } from 'node:module';

import { perfectiveEslintConfig, typescriptFiles } from '@perfective/eslint-config';
import { jestConfig, jestTypescriptConfig } from '@perfective/eslint-config/jest';

export default perfectiveEslintConfig([
    jestConfig,
    jestTypescriptConfig,
    {
        files: typescriptFiles,
        settings: {
            'import-x/resolver': {
                typescript: {
                    alwaysTryTypes: true,
                    // @perfective/build v0.22 exports its tsconfig only under `require`,
                    // so eslint-import-resolver-typescript v4 cannot resolve the `extends` of `./tsconfig.json`
                    // (fixed in @perfective/build v0.23.1).
                    project: createRequire(import.meta.url).resolve('@perfective/build/tsconfig.strict.json'),
                },
            },
        },
    },
    {
        rules: {
            'jsdoc/no-undefined-types': 'off',
            // ES target is before ES2020
            'unicorn/prefer-bigint-literals': 'off',
            // Reports nothing on ESLint v10 and prints a warning on each run
            'import-x/no-unused-modules': 'off',
            // @perfective/eslint-config v0.35.0: disabled until the source is migrated.
            // The fix changes the public API or the behavior of an export
            'unicorn/consistent-boolean-name': 'off',
            'unicorn/no-unsafe-string-replacement': 'off',
            'unicorn/prefer-number-is-safe-integer': 'off',
            'unicorn/prefer-options-parameter': 'off',
            // Existing rules that report more problems
            '@stylistic/no-extra-parens': 'off',
            '@typescript-eslint/no-unnecessary-type-assertion': 'off',
            'jest/no-conditional-in-test': 'off',
            'unicorn/explicit-length-check': 'off',
            // New rules
            '@stylistic/list-style': 'off',
            '@typescript-eslint/no-unsafe-class-instance-assignment': 'off',
            '@typescript-eslint/strict-void-return': 'off',
            'jsdoc/normalize-see-links': 'off',
            'unicorn/max-nested-calls': 'off',
            'unicorn/no-array-front-mutation': 'off',
            'unicorn/no-return-array-push': 'off',
            'unicorn/no-unnecessary-default-arguments': 'off',
            'unicorn/no-unnecessary-parameters': 'off',
            'unicorn/no-unreadable-for-of-expression': 'off',
            'unicorn/prefer-early-return': 'off',
            'unicorn/prefer-includes-over-repeated-comparisons': 'off',
            'unicorn/prefer-literal-ascii': 'off',
            'unicorn/prefer-math-abs': 'off',
            'unicorn/prefer-math-constants': 'off',
            'unicorn/prefer-number-coercion': 'off',
            'unicorn/prefer-unicode-code-point-escapes': 'off',
            'unicorn/require-spread-parentheses': 'off',
        },
    },
]);
