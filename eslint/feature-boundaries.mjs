import path from 'node:path';

const FEATURE_PATH_RE = /\/src\/features\/([^/]+)\//;

function normalizePath(filePath) {
  return filePath.replaceAll('\\', '/');
}

function getFeatureName(filePath) {
  const match = FEATURE_PATH_RE.exec(normalizePath(filePath));
  return match ? match[1] : null;
}

function resolveTargetFeature(sourceValue, currentFilePath) {
  if (typeof sourceValue !== 'string') {
    return null;
  }

  if (sourceValue.startsWith('@features/')) {
    const rest = sourceValue.slice('@features/'.length);
    const [targetFeature] = rest.split('/');
    return targetFeature || null;
  }

  if (sourceValue.startsWith('.')) {
    const resolved = normalizePath(path.resolve(path.dirname(currentFilePath), sourceValue));
    return getFeatureName(`${resolved}/`);
  }

  return null;
}

/** @type {import('eslint').Rule.RuleModule} */
export const noCrossFeatureImportsRule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow imports across isolated feature directories under src/features/',
    },
    schema: [],
    messages: {
      crossFeature:
        "Cross-feature import from 'src/features/{{from}}' to 'src/features/{{to}}' is forbidden. Extract shared pure logic into 'src/lib/' or shared UI primitives into 'src/components/'.",
    },
  },
  create(context) {
    const filename = normalizePath(context.filename);
    const currentFeature = getFeatureName(filename);

    if (!currentFeature) {
      return {};
    }

    function checkSource(node) {
      if (!node.source || typeof node.source.value !== 'string') {
        return;
      }

      const targetFeature = resolveTargetFeature(node.source.value, filename);
      if (targetFeature && targetFeature !== currentFeature) {
        context.report({
          node: node.source,
          messageId: 'crossFeature',
          data: {
            from: currentFeature,
            to: targetFeature,
          },
        });
      }
    }

    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
    };
  },
};

export const localPlugin = {
  meta: {
    name: 'local',
    version: '1.0.0',
  },
  rules: {
    'no-cross-feature-imports': noCrossFeatureImportsRule,
  },
};
