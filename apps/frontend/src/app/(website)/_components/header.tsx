"use client";

import appConfig from "@letter-terminal/config/app.config";
import Link from "next/link";
import { LuGithub } from "react-icons/lu";

export default function Header() {
    return (
        <nav
            className={`bg-opacity-5 sticky top-0 z-50 mx-auto flex h-[50px] w-full items-center justify-between
                border-b border-[var(--border)] backdrop-blur-xl backdrop-filter gap-2 px-5`}
        >
            <div className="flex items-center font-semibold">Letter Terminal</div>

            <div className="flex gap-3 sm:ml-0">
                <Link
                    aria-label="View the repository on GitHub"
                    href={appConfig.social.github}
                    rel="noopener noreferrer"
                    target="_blank"
                    title="View the repository on GitHub"
                >
                    <LuGithub className="size-5" />
                </Link>
            </div>
        </nav>
    );
}
