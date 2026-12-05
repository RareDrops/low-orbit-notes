import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import eslintPluginAstro from 'eslint-plugin-astro';
import { localPlugin } from './eslint/feature-boundaries.mjs';

export default [
  {
    ignores: ['dist/**', '.astro/**', 'node_modules/**', '.verify-artifacts/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...eslintPluginAstro.configs.recommended,
  {
    files: ['*.config.{js,mjs,ts}', 'scripts/**/*.mjs', 'eslint/**/*.{mjs,ts}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  {
    files: ['scripts/verify.mjs'],
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
      },
    },
  },
  {
    files: ['src/**/*.{ts,astro}'],
    plugins: {
      local: localPlugin,
    },
    rules: {
      'local/no-cross-feature-imports': 'error',
      'no-console': ['error', { allow: ['warn', 'error'] }],
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-nocheck': true,
          'ts-expect-error': 'allow-with-description',
          minimumDescriptionLength: 10,
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
    },
  },
  {
    files: ['src/lib/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'astro:*',
                '@features/*',
                '@components/*',
                '@layouts/*',
                '**/features/**',
                '**/components/**',
                '**/layouts/**',
                '**/pages/**',
              ],
              message:
                'Keep `src/lib/` pure and framework-agnostic. Pass parsed data from boundary modules instead.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/components/**/*.{astro,ts}', 'src/layouts/**/*.{astro,ts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'astro:content',
              message:
                'Shared primitives in `src/components/` and `src/layouts/` must not import content collections, pages, or feature internals; pass typed props from pages or features.',
            },
          ],
          patterns: [
            {
              group: ['@features/*', '**/features/**', '**/pages/**'],
              message:
                'Shared primitives in `src/components/` and `src/layouts/` must not import content collections, pages, or feature internals; pass typed props from pages or features.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message:
            'Do not call `fetch()` inside UI primitives or layouts. Route external data loading through a typed boundary helper in `src/lib/` or `src/features/<name>/repository.ts`.',
        },
      ],
    },
  },
  {
    files: ['src/pages/**/*.{astro,ts}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'astro:content',
              message:
                'Do not import `astro:content` directly in pages. Use the canonical feature repository (e.g. `@features/posts/repository`) so draft filtering, sorting, and types stay single-owned.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**/*.{astro,ts}'],
    ignores: ['src/features/**/repository.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'astro:content',
              message:
                "Only `src/features/<feature>/repository.ts` may import `astro:content`. Keep domain models and UI components decoupled from Astro's content layer.",
            },
          ],
        },
      ],
    },
  },
];
