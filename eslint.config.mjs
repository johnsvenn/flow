import js from "@eslint/js";
import globals from "globals";
import pluginVue from "eslint-plugin-vue";
import jsdoc from "eslint-plugin-jsdoc";
import { defineConfig } from "eslint/config";

export default defineConfig([
    { files: ["**/*.{js,mjs,cjs,vue}"], plugins: { js, jsdoc }, extends: ["js/recommended"], languageOptions: { globals: { ...globals.browser, ...globals.node } } },
    pluginVue.configs["flat/essential"],
    // Project rules for JS and Vue files
    {
        files: ['src/**/*.{js,vue}'],
        rules: {
            'no-unused-vars': 'warn',
            'vue/multi-word-component-names': 'off',
            'semi': ['error', 'always'],
            'indent': ['error', 4, {
                SwitchCase: 1,
            }],
            'no-trailing-spaces': 'error',
            'quotes': ['error', 'single', {
                avoidEscape: true,
                allowTemplateLiterals: true,
            }],
            'comma-dangle': ['error', 'only-multiline'],
            'no-multiple-empty-lines': ['error', { max: 1 }],
            'space-before-function-paren': ['error', 'never'],
            'space-infix-ops': 'error',
            'sort-imports': ['error', {
                ignoreCase: false,
                ignoreDeclarationSort: false,
                ignoreMemberSort: true,
                memberSyntaxSortOrder: ['none', 'all', 'single', 'multiple'],
            }],
            'jsdoc/tag-lines': [
                'error',
                'any',
                {
                    startLines: 1,
                    endLines: 0,
                },
            ],
        },
    },
]);
