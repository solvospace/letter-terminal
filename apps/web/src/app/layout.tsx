import appConfig from "@letter-terminal/config/app.config";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "next-themes";
import { Inter } from "next/font/google";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./../styles/main.scss";

const inter = Inter({
    weight: ["400", "500", "600", "700", "800", "900"],
    subsets: ["latin"],
    display: "swap",
});

const websiteUrl = appConfig.links.website.href;
const organizationUrl = appConfig.links.website.href;

export const metadata: Metadata = {
    metadataBase: new URL(websiteUrl),
    title: {
        default: `${appConfig.name}: ${appConfig.description}`,
        template: `%s | ${appConfig.name}`,
    },
    description: appConfig.description,
    openGraph: {
        type: "website",
        siteName: appConfig.name,
        title: appConfig.name,
        description: appConfig.description,
        url: websiteUrl,
    },
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
};

const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
        {
            "@type": "Organization",
            "@id": `${organizationUrl}/#organization`,
            name: appConfig.owner.name,
            url: organizationUrl,
            sameAs: [
                appConfig.owner.links.github.href,
                appConfig.owner.links.linkedin.href,
                appConfig.owner.links.x.href,
            ],
        },
        {
            "@type": "WebSite",
            "@id": `${websiteUrl}/#website`,
            name: appConfig.name,
            url: websiteUrl,
            publisher: {
                "@id": `${organizationUrl}/#organization`,
            },
        },
        {
            "@type": "SoftwareApplication",
            "@id": `${websiteUrl}/#software`,
            name: appConfig.name,
            url: websiteUrl,
            applicationCategory: "BusinessApplication",
            operatingSystem: "Web",
            publisher: {
                "@id": `${organizationUrl}/#organization`,
            },
            mainEntityOfPage: {
                "@id": `${websiteUrl}/#website`,
            },
        },
    ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html
            lang="en"
            className={inter.className}
        >
            <head>
                <meta
                    name="apple-mobile-web-app-title"
                    content={appConfig.name}
                />

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                    }}
                />
            </head>

            <body>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                >
                    {children}
                </ThemeProvider>

                <Analytics />
            </body>
        </html>
    );
}
