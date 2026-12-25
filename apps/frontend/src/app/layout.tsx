import appConfig from "@letter-terminal/config/app.config";
import { Analytics } from "@vercel/analytics/next";
import { ThemeProvider } from "next-themes";
import { Inter } from "next/font/google";
import type { Metadata } from "next";
import "./globals.css";
import "./../styles/main.scss";

const inter = Inter({
    weight: ["400", "500", "600", "700", "800", "900"],
    subsets: ["latin"],
    display: "swap",
});

export const metadata: Metadata = {
    title: `${appConfig.name}: ${appConfig.description}`,
    description: appConfig.description,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="en">
            <head>
                <meta
                    name="apple-mobile-web-app-title"
                    content={appConfig.name}
                />
            </head>

            <body className={`${inter.className}`}>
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
