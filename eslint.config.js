import { perfectiveEslintConfig } from '@perfective/eslint-config';
import { jestConfig, jestTypescriptConfig } from '@perfective/eslint-config/jest';

export default perfectiveEslintConfig([
    jestConfig,
    jestTypescriptConfig,
    {
        rules: {
            // Not compatible with functional programming (to be turned off in @perfective/eslint-config)
            'unicorn/consistent-boolean-name': 'off',
            'unicorn/max-nested-calls': 'off',
        },
    },
]);
