import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // The default react/no-unescaped-entities rule is a noisy aesthetic
  // warning that conflicts with how the marketing copy reads. Apostrophes
  // and quotes in JSX text render fine in every modern browser, so we
  // disable it globally rather than escape every instance.
  {
    rules: {
      "react/no-unescaped-entities": "off",
      // Allow the `_foo` convention for intentionally-unused props / locals
      // (e.g. destructured props accepted on a surface but not yet rendered).
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
