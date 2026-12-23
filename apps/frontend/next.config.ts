import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
    agentRules: false,
    experimental: {
        agentUpgrade: false,
    },
    cacheComponents: true,
    partialPrefetching: true,

    compiler: {
        removeConsole: isProduction && {
            exclude: ["error", "warn", "info"],
        },
    },

    reactCompiler: true,
    typedRoutes: true,

    devIndicators: false,
    productionBrowserSourceMaps: false,
    reactStrictMode: false,

    images: {},
};

export default nextConfig;
