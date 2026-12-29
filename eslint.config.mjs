import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Page images are in-memory blob URLs, which next/image cannot serve.
  { rules: { "@next/next/no-img-element": "off" } },
  globalIgnores([".next/**", ".vitest/**", "next-env.d.ts", "kaggle-submission/**", "pitch-kit/**", "test-report/**"]),
]);
