// @ts-check
import eslint from '@eslint/js';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import jestDom from 'eslint-plugin-jest-dom';
import testingLibrary from 'eslint-plugin-testing-library';

/**
 * Reglas de la guía de estilo de Airbnb (https://github.com/airbnb/javascript).
 * El paquete eslint-config-airbnb-base es legacy y no admite la flat config,
 * así que se activan a mano las reglas de la guía que no son de formato (el
 * formato es de Prettier). El número indica la sección de la guía. En TypeScript
 * se usa la versión de typescript-eslint de la regla.
 */
const reglasAirbnb = {
  // 2. Referencias
  'prefer-const': 'error', // 2.1
  'no-var': 'error', // 2.2
  // 3. Objetos
  'no-object-constructor': 'error', // 3.1
  'object-shorthand': 'error', // 3.3, 3.4
  'prefer-object-spread': 'error', // 3.8
  // 4. Arrays
  'no-array-constructor': 'off',
  '@typescript-eslint/no-array-constructor': 'error', // 4.1
  // 6. Cadenas
  'prefer-template': 'error', // 6.3
  'no-eval': 'error', // 6.4
  'no-useless-escape': 'error', // 6.5
  // 7. Funciones
  'no-new-func': 'error', // 7.10
  'no-param-reassign': 'error', // 7.12
  'prefer-rest-params': 'error', // 7.6
  'prefer-spread': 'error', // 7.14
  'default-param-last': 'off',
  '@typescript-eslint/default-param-last': 'error', // 7.9
  // 9. Clases
  'no-useless-constructor': 'off',
  '@typescript-eslint/no-useless-constructor': 'error', // 9.5
  'max-classes-per-file': ['error', 1],
  // 10. Módulos
  'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }], // 10.4
  // 11. Iteradores
  'no-restricted-syntax': [
    'error',
    'ForInStatement',
    'ForOfStatement',
    'LabeledStatement',
    'WithStatement',
  ], // 11.1
  // 13. Variables
  'one-var': ['error', 'never'], // 13.2
  'no-multi-assign': 'error', // 13.5
  'no-plusplus': 'error', // 13.6
  'no-use-before-define': 'off',
  '@typescript-eslint/no-use-before-define': 'error', // 14
  // 15. Comparaciones
  eqeqeq: ['error', 'always', { null: 'ignore' }], // 15.1
  'no-nested-ternary': 'error', // 15.6
  'no-unneeded-ternary': ['error', { defaultAssignment: false }], // 15.7
  // 16. Bloques
  'no-else-return': ['error', { allowElseIf: false }], // 16.3
  // 22. Conversión de tipos
  'no-new-wrappers': 'error', // 22.2
  radix: 'error', // 22.3
  // 23. Nombres
  camelcase: ['error', { properties: 'never' }], // 23.2
  'new-cap': ['error', { newIsCap: true, capIsNew: false }], // 23.3
  'no-underscore-dangle': 'error', // 23.4
  // Buenas prácticas de eslint-config-airbnb-base
  'default-case': 'error',
  'dot-notation': 'off',
  '@typescript-eslint/dot-notation': 'error',
  'no-return-assign': ['error', 'always'],
  'no-throw-literal': 'off',
  '@typescript-eslint/only-throw-error': 'error',
  'no-useless-return': 'error',
  'no-await-in-loop': 'error',
  'no-console': 'warn',
  'no-lonely-if': 'error',
  'prefer-promise-reject-errors': 'error',
  'no-void': ['error', { allowAsStatement: true }],
  'no-shadow': 'off',
  '@typescript-eslint/no-shadow': 'error',
};

export default tseslint.config(
  { ignores: ['eslint.config.mjs', 'dist/**', 'coverage/**', 'reports/**'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  eslintPluginPrettierRecommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      globals: { ...globals.node, ...globals.jest },
      sourceType: 'commonjs',
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-floating-promises': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      ...reglasAirbnb,
    },
  },
  // Reglas distintas para el código y los tests
  {
    files: ['**/errores.ts'],
    rules: { 'max-classes-per-file': 'off' },
  },
  {
    files: ['**/*.spec.ts', '**/test/**/*.ts'],
    rules: {
      'max-classes-per-file': 'off',
      'no-await-in-loop': 'off',
    },
  },
  // Scripts del navegador
  {
    files: ['apps/*/src/presentation/public/js/**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      sourceType: 'script',
      globals: { ...globals.browser, axios: 'readonly' },
    },
  },
  // Tests de los scripts de navegador
  {
    files: ['apps/*/test/navegador/**/*.ts'],
    extends: [
      testingLibrary.configs['flat/dom'],
      jestDom.configs['flat/recommended']
    ],
  },
);
