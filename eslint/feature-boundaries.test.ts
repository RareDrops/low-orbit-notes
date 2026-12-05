import { describe, it } from 'vitest';
import { RuleTester } from 'eslint';
import { noCrossFeatureImportsRule } from './feature-boundaries.mjs';

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const ruleTester = new RuleTester({
  languageOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
});

ruleTester.run('no-cross-feature-imports', noCrossFeatureImportsRule, {
  valid: [
    {
      name: 'allows relative imports within the same feature',
      filename: '/repo/src/features/posts/repository.ts',
      code: "import { selectPublishedPosts } from './model';",
    },
    {
      name: 'allows imports from shared lib utilities',
      filename: '/repo/src/features/posts/PostCard.astro',
      code: "import { formatUtcDate } from '@lib/format-date';",
    },
    {
      name: 'allows imports from shared UI components',
      filename: '/repo/src/features/posts/PostArticle.astro',
      code: "import SiteHeader from '@components/SiteHeader.astro';",
    },
    {
      name: 'allows imports from features when caller is outside src/features/',
      filename: '/repo/src/pages/index.astro',
      code: "import { getPublishedPosts } from '@features/posts/index';",
    },
  ],
  invalid: [
    {
      name: 'blocks relative cross-feature imports',
      filename: '/repo/src/features/posts/repository.ts',
      code: "import { getTags } from '../tags/model';",
      errors: [
        {
          message:
            "Cross-feature import from 'src/features/posts' to 'src/features/tags' is forbidden. Extract shared pure logic into 'src/lib/' or shared UI primitives into 'src/components/'.",
        },
      ],
    },
    {
      name: 'blocks @features alias cross-feature imports',
      filename: '/repo/src/features/posts/model.ts',
      code: "import { tagSlug } from '@features/tags/index';",
      errors: [
        {
          message:
            "Cross-feature import from 'src/features/posts' to 'src/features/tags' is forbidden. Extract shared pure logic into 'src/lib/' or shared UI primitives into 'src/components/'.",
        },
      ],
    },
    {
      name: 'blocks re-exports from another feature',
      filename: '/repo/src/features/posts/index.ts',
      code: "export { renderTagBadge } from '../tags/TagBadge.astro';",
      errors: [
        {
          message:
            "Cross-feature import from 'src/features/posts' to 'src/features/tags' is forbidden. Extract shared pure logic into 'src/lib/' or shared UI primitives into 'src/components/'.",
        },
      ],
    },
  ],
});
