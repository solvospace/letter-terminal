"use client";

import Footer from "./_components/footer";
import Header from "./_components/header";
import appConfig from "@letter-terminal/config/app.config";

export default function Home() {
    return (
        <main className="main-container">
            <Header />

            <section className="flex h-[calc(100vh-100px)] flex-col items-center justify-center p-8 text-center">
                <h1 className="mb-2 text-4xl font-bold sm:text-7xl">Letter Terminal</h1>

                <div className="mb-4 text-sm">{appConfig.description}</div>
            </section>

            <Footer />
        </main>
    );
}
