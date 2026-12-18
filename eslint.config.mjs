import tseslint from 'typescript-eslint';
import globals from 'globals';

// The dependency rule of docs/architecture.md, checked on each import of the sources (tests are free).
// In a flat config the last object that sets a rule replaces it, so each folder gets its whole list.
const SOURCES = 'src';

// A layer is reached by its alias in the job (@domain/), by the alias of a module or of shared in the API
// (@bank-position/domain/), or by a relative path.
const layer = (name) => ({
  regex: `^(@${name}/|@[\\w-]+/(.*/)?${name}/|(\\.\\.?/)+(.*/)?${name}/)`,
  message: `This layer cannot import ${name}: see rule 2 of AGENTS.md.`,
});

const FRAMEWORKS = {
  group: ['@nestjs/*', 'pg', 'express'],
  message: 'Domain and application are framework-agnostic: see AGENTS.md.',
};

// The order of domain/ in docs/architecture.md: a folder never imports one that comes after it.
const DOMAIN_ORDER = [
  ['errors', 'validations', 'dates'],
  ['value-objects'],
  ['entities'],
  ['aggregates'],
  ['services'],
  ['factories'],
];

const restrictImports = (patterns) => ({
  'no-restricted-imports': ['error', { patterns }],
});

const domainFolderRules = DOMAIN_ORDER.flatMap((level, index) => {
  const later = DOMAIN_ORDER.slice(index + 1).flat();
  return level.map((folder) => ({
    files: [`${SOURCES}/**/domain/${folder}/**/*.ts`],
    rules: restrictImports([
      layer('application'),
      layer('infrastructure'),
      FRAMEWORKS,
      ...(later.length === 0
        ? []
        : [
            {
              regex: `^(@domain/|@[\\w-]+/domain/|\\.\\./)(${later.join('|')})/`,
              message: `domain/${folder} cannot import ${later.join(', ')}: see the order of domain/ in AGENTS.md.`,
            },
          ]),
    ]),
  }));
});

const dependencyRules = [
  { files: [`${SOURCES}/**/*.ts`], rules: restrictImports([]) },
  {
    files: [`${SOURCES}/**/domain/**/*.ts`],
    rules: restrictImports([layer('application'), layer('infrastructure'), FRAMEWORKS]),
  },
  ...domainFolderRules,
  {
    files: [`${SOURCES}/**/application/**/*.ts`],
    rules: restrictImports([layer('infrastructure'), FRAMEWORKS]),
  },
];

export default tseslint.config(
  {
    ignores: ['**/*.d.ts', 'dist/**', 'build/**', 'node_modules/**', '**/.eslintrc.cjs'],
  },
  ...tseslint.configs.recommended,
  ...tseslint.configs.stylistic,
  {
    languageOptions: {
      ecmaVersion: 2020,
      sourceType: 'module',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.node,
        ...globals.jest,
      },
    },
    rules: {
      'max-params': 'off',
      '@typescript-eslint/max-params': 'error',
      '@typescript-eslint/no-array-delete': 'error',
      '@typescript-eslint/no-empty-interface': 'error',
      '@typescript-eslint/interface-name-prefix': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'default', format: ['camelCase'] },
        { selector: 'variableLike', format: ['camelCase'] },
        { selector: 'memberLike', format: ['camelCase'] },
        { selector: 'method', format: ['camelCase'] },
        { selector: 'typeLike', format: ['PascalCase'] },
        { selector: 'enumMember', format: ['PascalCase'] },
        {
          selector: 'variable',
          types: ['boolean'],
          format: ['PascalCase'],
          prefix: ['is', 'should', 'has', 'can', 'did', 'will'],
        },
        {
          selector: 'memberLike',
          modifiers: ['private'],
          format: ['camelCase'],
          leadingUnderscore: 'require',
        },
        {
          selector: 'memberLike',
          modifiers: ['#private'],
          format: ['camelCase'],
          leadingUnderscore: 'require',
        },
        {
          selector: 'typeAlias',
          format: ['PascalCase'],
          custom: {
            // Disallow names starting or ending with 'Type'
            regex: '^(Type.*|.*Type)$',
            match: false,
          },
        },
        {
          selector: 'interface',
          format: ['PascalCase'],
          custom: {
            // Disallow names starting or ending with 'I' or 'Interface'
            regex: '^((I|Interface).*|.*(I|Interface))$',
            match: false,
          },
        },
        {
          selector: 'enum',
          format: ['PascalCase'],
          custom: {
            // Disallow names starting or ending with 'Enum'
            regex: '^(Enum.*|.*Enum)$',
            match: false,
          },
        },
        {
          // Global const functions (e.g. serverRunner, loadEnvironment): camelCase
          // Must come before the non-function rule — types have higher specificity
          selector: 'variable',
          modifiers: ['const', 'global'],
          types: ['function'],
          format: ['camelCase'],
        },
        {
          // Global non-function consts: UPPER_CASE (e.g. HTTP_4XX_STATUS_MESSAGES)
          // or PascalCase (e.g. HttpConfigurableModuleClass used as base class)
          selector: 'variable',
          modifiers: ['const', 'global'],
          format: ['UPPER_CASE', 'PascalCase'],
        },
      ],
      '@typescript-eslint/method-signature-style': ['error', 'method'],
      '@typescript-eslint/no-useless-empty-export': 'error',
      '@typescript-eslint/restrict-plus-operands': 'error',
      '@typescript-eslint/no-for-in-array': 'error',
      '@typescript-eslint/no-implied-eval': 'error',
      '@typescript-eslint/no-import-type-side-effects': 'error',
      '@typescript-eslint/no-meaningless-void-operator': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/no-mixed-enums': 'error',
      '@typescript-eslint/no-non-null-asserted-nullish-coalescing': 'error',
      '@typescript-eslint/no-redundant-type-constituents': 'error',
      '@typescript-eslint/no-require-imports': 'error',
      '@typescript-eslint/only-throw-error': 'error',
      '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'error',
      '@typescript-eslint/no-unnecessary-condition': 'error',
      '@typescript-eslint/no-unnecessary-qualifier': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/no-unused-vars': 'error',
      'no-useless-constructor': 'off',
      '@typescript-eslint/no-useless-constructor': 'error',
      '@typescript-eslint/consistent-type-definitions': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
    },
  },
  ...dependencyRules,
  {
    files: ['**/*.{js,cjs,mjs}'],
    ...tseslint.configs.disableTypeChecked,
  },
);
