"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function SiteNav() {
    const router = useRouter();
    const [hasToken, setHasToken] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("sbd_token");
        setHasToken(Boolean(token));
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("sbd_token");
        setHasToken(false);
        router.push("/auth/login");
    };

    return (
        <header className="sticky top-0 z-40 border-b border-black/5 bg-white/80 backdrop-blur">
            <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
                <Link href="/" className="text-xl font-display tracking-tight">
                    SBD Store
                </Link>
                <nav className="flex items-center gap-4 text-sm font-medium">
                    <Link href="/" className="nav-link">
                        Home
                    </Link>
                    <Link href="/items" className="nav-link">
                        Barang
                    </Link>
                    {hasToken ? (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="nav-link"
                        >
                            Logout
                        </button>
                    ) : (
                        <Link href="/auth/login" className="nav-link">
                            Login
                        </Link>
                    )}
                </nav>
            </div>
        </header>
    );
}
