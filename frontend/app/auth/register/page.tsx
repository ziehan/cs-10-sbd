"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import SiteNav from "../../components/SiteNav";
import SiteFooter from "../../components/SiteFooter";
import { API_BASE_URL } from "../../lib/api";

export default function RegisterPage() {
    const router = useRouter();
    const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
        "idle"
    );
    const [message, setMessage] = useState<string | null>(null);
    const [form, setForm] = useState({
        name: "",
        username: "",
        email: "",
        phone: "",
        password: "",
    });

    useEffect(() => {
        const token = localStorage.getItem("sbd_token");
        if (token) {
            router.replace("/items");
        }
    }, [router]);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatus("loading");
        setMessage(null);

        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const isJson = response.headers
                .get("content-type")
                ?.includes("application/json");
            const data = isJson ? await response.json() : null;
            if (!response.ok || !data?.success) {
                const fallback = !isJson
                    ? await response.text().catch(() => "")
                    : "";
                throw new Error(data?.message || fallback || "Register gagal");
            }

            setStatus("success");
            setMessage("Register berhasil. Mengarahkan ke login...");
            setForm({ name: "", username: "", email: "", phone: "", password: "" });
            router.push("/auth/login");
        } catch (error) {
            setStatus("error");
            setMessage(error instanceof Error ? error.message : "Register gagal");
        }
    };

    return (
        <div className="min-h-screen bg-sand">
            <SiteNav />
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-16">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-black/50">Register</p>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="card-shadow rounded-3xl border border-black/5 bg-white p-8"
                >
                    <div className="grid gap-6 md:grid-cols-2">
                        <label className="grid gap-2 text-sm">
                            Nama Lengkap
                            <input
                                type="text"
                                name="name"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Nama lengkap"
                            />
                        </label>
                        <label className="grid gap-2 text-sm">
                            Username
                            <input
                                type="text"
                                name="username"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={form.username}
                                onChange={handleChange}
                                placeholder="username"
                            />
                        </label>
                        <label className="grid gap-2 text-sm">
                            Email
                            <input
                                type="email"
                                name="email"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="nama@email.com"
                            />
                        </label>
                        <label className="grid gap-2 text-sm">
                            Nomor Telepon
                            <input
                                type="text"
                                name="phone"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="08xxxxxxxxxx"
                            />
                        </label>
                        <label className="grid gap-2 text-sm md:col-span-2">
                            Password
                            <input
                                type="password"
                                name="password"
                                required
                                className="rounded-xl border border-black/10 px-4 py-3"
                                value={form.password}
                                onChange={handleChange}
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
                            {status === "loading" ? "Memproses..." : "Register"}
                        </button>
                        <p className="text-sm text-black/70">
                            Sudah punya akun?
                        </p>
                        <Link className="text-sm text-black/70 hover:text-black" href="/auth/login">
                            Login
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
