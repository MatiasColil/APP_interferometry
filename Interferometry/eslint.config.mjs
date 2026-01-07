// eslint.config.mjs
import reactNativeConfig from '@react-native/eslint-config/flat';

export default [
  ...reactNativeConfig,
  {
    ignores: [
      'node_modules/**',
      'android/**',
      'ios/**',
      'build/**',
      'dist/**',
      'babel.config.js',
      'metro.config.js',
      'jest.config.js',
      '.prettierrc.js',
    ],
  },
];
