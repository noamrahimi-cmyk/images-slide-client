import js from '@eslint/js';
import pluginQuery from '@tanstack/eslint-plugin-query';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import unusedImports from 'eslint-plugin-unused-imports';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public']),

  // 1. Every JS/TS file: core recommended + team rules
  {
    name: 'team/base',
    files: ['**/*.{js,mjs,cjs,ts,tsx}'],
    extends: [js.configs.recommended],
    rules: {
      'arrow-body-style': ['error', 'as-needed'],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportDefaultDeclaration',
          message: 'Default exports are banned - use a named export.',
        },
      ],
      'no-console': ['warn', { allow: ['log', 'warn', 'error'] }],
      'prefer-const': 'error',
      eqeqeq: 'error',
    },
  },

  // 2. TypeScript files: type-aware strict + stylistic presets, team TS rules
  {
    name: 'team/typescript',
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'error',
      '@typescript-eslint/no-empty-function': 'error',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'no-type-imports' }],
      '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true }],
      // strictTypeChecked enables this; without the option it forbids the team's documented
      // handler style `const handleX = () => setX(value);`
      '@typescript-eslint/no-confusing-void-expression': ['error', { ignoreArrowShorthand: true }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'unused-imports/no-unused-imports': 'error',
    },
  },

  // 3. Browser app code: classic React hooks rules (no React Compiler), Fast Refresh, TanStack Query
  {
    name: 'team/react',
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactRefresh.configs.vite, pluginQuery.configs['flat/recommended']],
    plugins: {
      'react-hooks': reactHooks,
    },
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },

  // 4. Tooling/config files run in Node and must use default exports
  {
    name: 'team/config-files',
    files: ['vite.config.ts', 'eslint.config.js'],
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      'no-restricted-syntax': 'off',
    },
  },

  // 5. Must stay LAST: turns off every stylistic rule that would fight Prettier
  eslintConfigPrettier,
]);
