// https://docs.expo.dev/guides/using-eslint/
const path = require('node:path');
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

const PASCAL_CASE = /^[A-Z][A-Za-z0-9]*$/;
const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*(\.test)?$/;

/**
 * File naming: React component files (.tsx) are PascalCase and named after their component;
 * everything else (.ts: domain, hooks, utils, data) is kebab-case. Expo Router routes in src/app
 * are exempt, because their file names are URLs.
 */
const fileNaming = {
  meta: { type: 'suggestion', schema: [], messages: { name: '{{file}} should be {{expected}}.' } },
  create(context) {
    return {
      Program(node) {
        const file = context.filename;
        const ext = path.extname(file);
        const base = path.basename(file, ext);
        const isComponent = ext === '.tsx';
        const ok = isComponent ? PASCAL_CASE.test(base) : KEBAB_CASE.test(base);
        if (!ok) {
          context.report({
            node,
            messageId: 'name',
            data: { file: path.basename(file), expected: isComponent ? 'PascalCase' : 'kebab-case' },
          });
        }
      },
    };
  },
};

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/app/**'],
    plugins: { local: { rules: { 'file-naming': fileNaming } } },
    rules: {
      'local/file-naming': 'error',
      // One component per file; helpers that render JSX get their own file next to their parent.
      'react/no-multi-comp': ['error', { ignoreStateless: false }],
    },
  },
]);
