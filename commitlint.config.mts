import type { UserConfig } from "@commitlint/types";

const config: UserConfig = {
    extends: ["@commitlint/config-conventional"],
    rules: {
        "type-empty": [2, "never"],
        "type-enum": [
            2,
            "always",
            ["build", "chore", "ci", "docs", "feat", "fix", "perf", "refactor", "revert", "style", "test"],
        ],
        "type-case": [2, "always", "lower-case"],
        "scope-empty": [2, "never"],
        "scope-case": [2, "always", ["lower-case"]],
        "header-max-length": [2, "always", 1000],
        "subject-case": [0],
        "subject-empty": [2, "never"],
        "body-leading-blank": [2, "always"],
        "body-max-line-length": [2, "always", 100],
        "footer-leading-blank": [2, "always"],
        "footer-max-line-length": [2, "always", 100],
    },
};

export default config;
