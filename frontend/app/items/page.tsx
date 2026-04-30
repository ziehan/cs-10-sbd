"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import SiteFooter from "../components/SiteFooter";
import SiteNav from "../components/SiteNav";
import { API_BASE_URL } from "../lib/api";

type Item = {
    id: number;
    name: string;
    price: number;
    stock: number;
};

const formatRupiah = (value: number) =>
    new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(value);

const parseJsonSafe = async (response: Response) => {
    const isJson = response.headers
        .get("content-type")
        ?.includes("application/json");
    return isJson ? response.json() : null;
};

export default function ItemsPage() {
    const [items, setItems] = useState<Item[]>([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [token, setToken] = useState<string | null>(null);
    const [createForm, setCreateForm] = useState({
        name: "",
        price: "",
        stock: "",
    });
    const [stockForm, setStockForm] = useState({
        itemId: "",
        addStock: "",
    });
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const selectedItem = useMemo(
        () => items.find((item) => String(item.id) === stockForm.itemId),
        [items, stockForm.itemId]
    );

    const fetchItems = async () => {
        try {
            setErrorMessage("");
            const response = await fetch(`${API_BASE_URL}/items`, {
                cache: "no-store",
            });
            const data = await parseJsonSafe(response);
            if (!response.ok || !data?.success) {
                throw new Error(data?.message || "Gagal memuat data barang");
            }
            setItems(Array.isArray(data?.payload) ? data.payload : []);
        } catch (error) {
            setErrorMessage(
                error instanceof Error ? error.message : "Gagal memuat data barang"
            );
        }
    };

    useEffect(() => {
        setToken(localStorage.getItem("sbd_token"));
        fetchItems();
    }, []);

    const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatusMessage(null);
        setIsSubmitting(true);

        try {
            if (!token) {
                throw new Error("Login dulu untuk menambah barang.");
            }

            const payload = {
                name: createForm.name.trim(),
                price: Number(createForm.price),
                stock: Number(createForm.stock),
            };

            const response = await fetch(`${API_BASE_URL}/items`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await parseJsonSafe(response);
            if (!response.ok || !data?.success) {
                throw new Error(data?.message || "Gagal menambah barang");
            }

            setStatusMessage("Barang baru berhasil ditambahkan.");
            setCreateForm({ name: "", price: "", stock: "" });
            await fetchItems();
        } catch (error) {
            setStatusMessage(
                error instanceof Error ? error.message : "Gagal menambah barang"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleStockSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setStatusMessage(null);
        setIsSubmitting(true);

        try {
            if (!token) {
                throw new Error("Login dulu untuk menambah stok.");
            }

            if (!selectedItem) {
                throw new Error("Pilih barang dulu.");
            }

            const addStock = Number(stockForm.addStock);
            if (Number.isNaN(addStock) || addStock <= 0) {
                throw new Error("Jumlah stok harus lebih dari 0.");
            }

            const response = await fetch(`${API_BASE_URL}/items/${selectedItem.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ stock: selectedItem.stock + addStock }),
            });

            const data = await parseJsonSafe(response);
            if (!response.ok || !data?.success) {
                throw new Error(data?.message || "Gagal menambah stok");
            }

            setStatusMessage("Stok berhasil ditambah.");
            setStockForm({ itemId: "", addStock: "" });
            await fetchItems();
        } catch (error) {
            setStatusMessage(
                error instanceof Error ? error.message : "Gagal menambah stok"
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-sand">
            <SiteNav />
            <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-16">
                <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-black/50">Barang</p>
                    <p className="mt-2 text-sm text-black/70">
                        Tambahkan barang baru atau update stok barang yang sudah ada.
                    </p>
                </div>

                {token ? null : (
                    <div className="rounded-2xl border border-red-200 bg-red-100 p-4 text-sm text-amber-800">
                        Login terlebih dahulu untuk menambah barang atau stok.
                    </div>
                )}

                {statusMessage ? (
                    <div className="rounded-2xl border border-black/10 bg-white p-4 text-sm text-black/70">
                        {statusMessage}
                    </div>
                ) : null}

                <section className="grid gap-6 lg:grid-cols-2">
                    <form
                        onSubmit={handleCreateSubmit}
                        className="card-shadow rounded-3xl border border-black/5 bg-white p-6"
                    >
                        <p className="font-display text-2xl text-ink">Tambah barang baru</p>
                        <div className="mt-4 grid gap-4">
                            <label className="grid gap-2 text-sm">
                                Nama barang
                                <input
                                    type="text"
                                    required
                                    className="rounded-xl border border-black/10 px-4 py-3"
                                    value={createForm.name}
                                    onChange={(event) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            name: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="grid gap-2 text-sm">
                                Harga
                                <input
                                    type="number"
                                    min="0"
                                    required
                                    className="rounded-xl border border-black/10 px-4 py-3"
                                    value={createForm.price}
                                    onChange={(event) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            price: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                            <label className="grid gap-2 text-sm">
                                Stok awal
                                <input
                                    type="number"
                                    min="0"
                                    required
                                    className="rounded-xl border border-black/10 px-4 py-3"
                                    value={createForm.stock}
                                    onChange={(event) =>
                                        setCreateForm((prev) => ({
                                            ...prev,
                                            stock: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-6 rounded-full bg-black px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
                        >
                            Tambah barang
                        </button>
                    </form>

                    <form
                        onSubmit={handleStockSubmit}
                        className="card-shadow rounded-3xl border border-black/5 bg-white p-6"
                    >
                        <p className="font-display text-2xl text-ink">Tambah stok barang</p>
                        <div className="mt-4 grid gap-4">
                            <label className="grid gap-2 text-sm">
                                Pilih barang
                                <select
                                    required
                                    className="rounded-xl border border-black/10 px-4 py-3"
                                    value={stockForm.itemId}
                                    onChange={(event) =>
                                        setStockForm((prev) => ({
                                            ...prev,
                                            itemId: event.target.value,
                                        }))
                                    }
                                >
                                    <option value="">Pilih barang</option>
                                    {items.map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.name} (stok {item.stock})
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="grid gap-2 text-sm">
                                Tambah stok
                                <input
                                    type="number"
                                    min="1"
                                    required
                                    className="rounded-xl border border-black/10 px-4 py-3"
                                    value={stockForm.addStock}
                                    onChange={(event) =>
                                        setStockForm((prev) => ({
                                            ...prev,
                                            addStock: event.target.value,
                                        }))
                                    }
                                />
                            </label>
                        </div>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="mt-6 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:opacity-60"
                        >
                            Tambah stok
                        </button>
                    </form>
                </section>

                {errorMessage ? (
                    <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                        {errorMessage}
                    </div>
                ) : null}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {items.map((item) => (
                        <div
                            key={item.id}
                            className="card-shadow rounded-3xl border border-black/5 bg-white p-6"
                        >
                            <p className="text-xs uppercase tracking-[0.2em] text-black/40">
                                ID {item.id}
                            </p>
                            <h2 className="mt-2 text-xl font-semibold text-ink">{item.name}</h2>
                            <p className="mt-4 text-2xl font-display text-ink">
                                {formatRupiah(Number(item.price))}
                            </p>
                            <div className="mt-4 flex items-center justify-between text-sm text-black/70">
                                <span>Stok</span>
                                <span className="font-semibold text-ink">{item.stock}</span>
                            </div>
                        </div>
                    ))}
                </div>

                {!errorMessage && items.length === 0 ? (
                    <div className="rounded-2xl border border-black/10 bg-white p-6 text-sm text-black/70">
                        Belum ada data barang. Jalankan seed database terlebih dahulu.
                    </div>
                ) : null}
            </main>
            <SiteFooter />
        </div>
    );
}
