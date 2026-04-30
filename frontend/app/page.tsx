import Link from "next/link";
import SiteFooter from "./components/SiteFooter";
import SiteNav from "./components/SiteNav";

export default function Home() {
  return (
    <div className="min-h-screen bg-sand">
      <SiteNav />

      <main className="hero-shell">
        <section className="mx-auto flex w-full max-w-5xl flex-col items-center px-6 py-20 text-center">
          <p className="text-xs uppercase tracking-[0.4em] text-black/50">
            SBD Store selalu memberikan yang terbaik
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-ink md:text-6xl">
            Katalog barang SBD Store.
            <br /> Ringkas, rapi, siap ditampilkan.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-black/70">
            Lihat daftar barang terbaru dengan harga dan stok terkini. Setiap item
            tersusun jelas agar mudah dibaca dan cepat dipresentasikan.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/items"
              className="rounded-full bg-black px-6 py-3 text-sm font-semibold text-white"
            >
              Lihat Katalog
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
