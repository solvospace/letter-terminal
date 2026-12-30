import type { VercelConfig } from "@vercel/config/v1";

// NOTE: The trailing ... in --filter={/apps/web}... tells Turborepo to include the selected package
// and its internal workspace dependencies when running tasks.

export const config: VercelConfig = {
    framework: "nextjs",
    installCommand: "cd ../.. && pnpm install --frozen-lockfile",
    buildCommand: "cd ../.. && turbo run build --filter={apps/web}...",
    outputDirectory: ".next",
};
