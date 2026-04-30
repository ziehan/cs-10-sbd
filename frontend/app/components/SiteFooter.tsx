export default function SiteFooter() {
    return (
        <footer className="border-t border-black/5 bg-white">
            <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10">
                <div className="grid gap-8 md:grid-cols-[1.2fr_1fr_1fr]">
                    <div>
                        <p className="font-display text-2xl text-ink">SBD Store</p>
                        <p className="mt-2 text-sm text-black/70">
                            SBD Store adalah toko online yang menjual berbagai macam barang dengan kualitas terbaik.
                        </p>
                    </div>
                    <div className="text-sm">
                        <p className="text-xs uppercase tracking-[0.25em] text-black/50">
                            Navigasi
                        </p>
                        <div className="mt-3 space-y-2">
                            <a href="/" className="nav-link block">Home</a>
                            <a href="/items" className="nav-link block">Barang</a>
                            <a href="/auth/login" className="nav-link block">Login</a>
                        </div>
                    </div>
                    <div className="text-sm">
                        <p className="text-xs uppercase tracking-[0.25em] text-black/50">
                            Kontak
                        </p>
                        <div className="mt-3 space-y-2 text-black/70">
                            <p>SCD Store Customer Service</p>
                            <p>Depok, Indonesia</p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-col gap-2 border-t border-black/5 pt-6 text-xs text-black/50 md:flex-row md:items-center md:justify-between">
                    <p>© 2026 SBD Store. All rights reserved.</p>
                    <p>Built for Modul 10.</p>
                </div>
            </div>
        </footer>
    );
}
