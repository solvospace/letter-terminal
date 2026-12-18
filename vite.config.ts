import { defineConfig } from "vite-plus";

export default defineConfig({
    fmt: {
        useTabs: false,
        tabWidth: 4,
        printWidth: 122,
        singleQuote: false,
        jsxSingleQuote: false,
        quoteProps: "as-needed",
        trailingComma: "all",
        semi: true,
        arrowParens: "always",
        bracketSameLine: false,
        bracketSpacing: true,
        singleAttributePerLine: true,
        ignorePatterns: [],
        sortImports: {
            newlinesBetween: false,
            order: "asc",
            ignoreCase: true,
            groups: ["value-builtin", "value-default-import", "value-named-import", "type-import", "unknown"],
        },
    },
    lint: {
        plugins: ["typescript", "unicorn", "oxc"],
        categories: {
            correctness: "error",
        },
        rules: {
            "eslint/no-unused-vars": [
                "warn",
                {
                    args: "all",
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_",
                },
            ],
            "no-debugger": "warn",
            "vite-plus/prefer-vite-plus-imports": "error",
        },
        env: {
            builtin: true,
        },
        options: {
            typeAware: true,
            typeCheck: true,
        },
        jsPlugins: [
            {
                name: "vite-plus",
                specifier: "vite-plus/oxlint-plugin",
            },
        ],
    },
    staged: {
        "*": "vp check --fix --deny-warnings",
    },
});
