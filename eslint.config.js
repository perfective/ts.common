import { perfectiveEslintConfig } from '@perfective/eslint-config';
import { jestConfig, jestTypescriptConfig } from '@perfective/eslint-config/jest';

export default perfectiveEslintConfig([
    jestConfig,
    jestTypescriptConfig,
]);
