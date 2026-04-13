import coreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...coreWebVitals,
  ...nextTypescript,
  {
    rules: {
      "@typescript-eslint/no-explicit-any": "warn",
    },
  },
  {
    // shadcn/ui auto-generated components — skip React Compiler checks
    ignores: ["components/ui/**"],
  },
];

export default eslintConfig;
