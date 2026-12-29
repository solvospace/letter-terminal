"use client";

import appConfig from "@letter-terminal/config/app.config";
import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/shared/ui/button";
import { Spinner } from "@/components/shared/ui/spinner";
import { letterTerminalClient } from "@/lib/api-client";
import { letterTerminalEndpoints } from "@/lib/endpoints";
import { useEffect, useState } from "react";
import { FaGithub } from "react-icons/fa";

export default function Header() {
    const [stars, setStars] = useState<string>("");
    const [fetchingRepoStars, setFetchingRepoStars] = useState<boolean>(true);

    useEffect(() => {
        void fetchRepoStars();
    }, []);

    async function fetchRepoStars() {
        try {
            const response = await letterTerminalClient.get(letterTerminalEndpoints.github.repoStars);
            const count = new Intl.NumberFormat("en-US", {
                notation: "compact",
                maximumFractionDigits: 1,
            }).format(response.data.data.count);
            setStars(count);
        } catch (error) {
            console.error(error instanceof Error ? error.message : JSON.stringify(error));
        } finally {
            setFetchingRepoStars(false);
        }
    }

    return (
        <nav
            className={`bg-opacity-5 sticky top-0 z-50 mx-auto flex h-[50px] w-full items-center justify-between
                border-b border-[var(--border)] backdrop-blur-xl backdrop-filter gap-2 px-5`}
        >
            <div className="flex items-center font-semibold gap-2">
                <Image
                    src="/images/black-logo.svg"
                    alt="logo"
                    width={22}
                    height={22}
                />
                Letter Terminal
            </div>

            <div className="flex items-center gap-4 sm:ml-0">
                <Link
                    className="flex items-center gap-1"
                    aria-label="View the repository on GitHub"
                    href={appConfig.links.github}
                    rel="noopener noreferrer"
                    target="_blank"
                    title="View the repository on GitHub"
                >
                    <FaGithub size={18} />
                    <div className="text-[13px] text-center min-w-[16px] m-auto">
                        {fetchingRepoStars ? <Spinner /> : stars}
                    </div>
                </Link>

                <Link
                    href={"/"}
                    className={buttonVariants({ variant: "default", size: "xs" })}
                >
                    Sign in
                </Link>
            </div>
        </nav>
    );
}
