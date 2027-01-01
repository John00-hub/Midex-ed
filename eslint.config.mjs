import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

const sourceFiles = ["**/*.{js,mjs,cjs,ts,tsx}"];
const nextCoreWebVitals = nextPlugin.configs["core-web-vitals"];

export default defineConfig([
  {
    ...js.configs.recommended,
    files: sourceFiles,
    languageOptions: {
      ...js.configs.recommended.languageOptions,
      globals: { ...globals.browser, ...globals.node, ...globals.es2021 },
    },
  },
  ...tseslint.configs.recommended,
  {
    files: sourceFiles,
    plugins: nextCoreWebVitals.plugins,
    rules: nextCoreWebVitals.rules,
  },
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "playwright-report/**",
    "test-results/**",
    "coverage/**",
  ]),
]);
