// eslint.config.js
module.exports = [
  {
    files: ["src/**/*.ts"],
    languageOptions: {
      parser: require("@typescript-eslint/parser"),
      parserOptions: {
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": require("@typescript-eslint/eslint-plugin"),
    },
    rules: {
      ...require("@typescript-eslint/eslint-plugin").configs[
        "recommended-type-checked"
      ].rules, // Use type-checked rules
      "no-console": "error", // Disallow console.log
      "@typescript-eslint/no-unused-vars": "error", // Warn on unused variables
      "@typescript-eslint/explicit-function-return-type": "warn", // Require explicit return types on functions and class methods
      "@typescript-eslint/explicit-module-boundary-types": "warn", // Require explicit return and argument types on exported functions' and classes' public class methods.
      "@typescript-eslint/no-explicit-any": "error", // Disallow usage of the any type
      "@typescript-eslint/no-floating-promises": "error", // Require handling of promises appropriately
      "@typescript-eslint/no-misused-promises": "error", // Disallows usage of promises in places not designed for them.
      "@typescript-eslint/consistent-type-assertions": [
        "error",
        {
          assertionStyle: "as",
          objectLiteralTypeAssertions: "allow-as-parameter",
        },
      ], // Enforces consistent usage of type assertions
      // "@typescript-eslint/prefer-nullish-coalescing": "warn", // Suggest using the nullish coalescing operator
      // "@typescript-eslint/prefer-optional-chain": "warn", // Suggest using the optional chaining operator
      "@typescript-eslint/no-unnecessary-type-assertion": "error", // Disallows unnecessary type assertions
      // "@typescript-eslint/no-unnecessary-condition": "error", // Disallows unnecessary conditions
      "@typescript-eslint/restrict-template-expressions": "error", // Enforce template literal expressions to be of string type
      "@typescript-eslint/restrict-plus-operands": "error", // Restricts the types allowed in "+" operator
      "no-unused-expressions": "error", // Disallow unused expressions
      "prefer-const": "warn", // Suggest using const where possible
      "no-var": "error", // Require let or const instead of var
      eqeqeq: "error", // Require === and !==
      "no-shadow": "error", // Disallow variable declarations from shadowing variables declared in the outer scope.
    },
  },
];
