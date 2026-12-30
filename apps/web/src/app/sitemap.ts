import appConfig from "@letter-terminal/config/app.config";
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        {
            url: appConfig.links.website.href,
            lastModified: new Date("2026-12-29"),
        },
    ];
}
