import { perfectiveEslintConfig } from '@perfective/eslint-config';
import { jestConfig, jestTypescriptConfig } from '@perfective/eslint-config/jest';

export default perfectiveEslintConfig([
    jestConfig,
    jestTypescriptConfig,
    {
        rules: {
            // Reports Unicode escape sequences in the string tests
            'unicorn/no-magic-escape-sequences': 'off',
        },
    },
]);
