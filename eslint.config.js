import { perfectiveEslintConfig } from '@perfective/eslint-config';
import { jestConfig, jestTypescriptConfig } from '@perfective/eslint-config/jest';

export default perfectiveEslintConfig([
    jestConfig,
    jestTypescriptConfig,
    {
        files: ['src/string/string/lift.spec.ts'],
        rules: {
            // Unicode escapes distinguish code points from UTF-16 code units and combining characters
            'unicorn/no-magic-escape-sequences': 'off',
        },
    },
]);
