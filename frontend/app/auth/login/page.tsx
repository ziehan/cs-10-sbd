"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import { API_BASE_URL } from "../../lib/api";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
        "idle"
    );
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        const token = localStorage.getItem("sbd_token");
        if (token) {
            router.replace("/items");
        }
    }, [router]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatus("loading");
        setMessage(null);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const isJson = response.headers
                .get("content-type")
                ?.includes("application/json");
            const data = isJson ? await response.json() : null;
            if (!response.ok || !data?.success) {
                const fallback = !isJson
                    ? await response.text().catch(() => "")
                    : "";
                throw new Error(data?.message || fallback || "Login gagal");
            }

            if (typeof window !== "undefined") {
                localStorage.setItem("sbd_token", data?.payload?.token || "");
            }

            setStatus("success");
            setMessage("Login berhasil. Token disimpan di browser.");
            router.push("/items");
        } catch (error) {
            setStatus("error");
            setMessage(error instanceof Error ? error.message : "Login gagal");
        }
    };

    return (
        <div className="min-h-screen bg-sand">
            <SiteNav />
            <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-16">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-black/50">Login</p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="card-shadow rounded-3xl border border-black/5 bg-white p-8"
                >
                    <div className="grid gap-6">
                        <label className="grid gap-2 text-sm">
                            Email
                            <input
                                type="email"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="nama@email.com"
                            />
                        </label>

                        <label className="grid gap-2 text-sm">
                            Password
                            <input
                                type="password"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={password}
                                onChange={(event) => setPassword(event.target.value)}
                                placeholder="Password"
                            />
                        </label>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-4">
                        <button
                            type="submit"
                            disabled={status === "loading"}
                            className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
                        >
                            {status === "loading" ? "Memproses..." : "Login"}
                        </button>
                        <p className="text-sm text-black/70">
                            Belum punya akun?
                        </p>
                        <Link className="text-sm text-black/70 hover:text-black" href="/auth/register">
                            Daftar
                        </Link>
                    </div>

                    {message ? (
                        <p
                            className={`mt-4 text-sm ${status === "error" ? "text-red-600" : "text-emerald-700"
                                }`}
                        >
                            {message}
                        </p>
                    ) : null}
                </form>
            </main>
            <SiteFooter />
        </div>
    );
}
