import { Suspense } from "react";
import Link from "next/link";
import pool from "@/lib/db";
import FilterGenreSelect from "@/components/FilterGenreSelect";
import "./globals.css";

export const metadata = {
  title: "Katalog Film",
};

export default async function RootLayout({ children }) {
  const [daftarGenre] = await pool.query(
    "SELECT id, nama FROM kategori ORDER BY nama ASC"
  );

  return (
    <html lang="id">
      <body>
        <nav className="menu">
          <Link href="/" className="logo">
            Katalog Film
          </Link>
          <Link href="/">Semua</Link>
          <Link href="/?tipe=movie">Movie</Link>
          <Link href="/?tipe=series">Series</Link>

          <form action="/" method="GET" className="cari-form">
            <Suspense
              fallback={
                <select className="cari-input">
                  <option value="">Semua Genre</option>
                </select>
              }
            >
              <FilterGenreSelect daftarGenre={daftarGenre} />
            </Suspense>

            <input
              type="text"
              name="q"
              placeholder="Cari film..."
              className="cari-input"
            />
            <button type="submit" className="btn btn-sekunder">
              Cari
            </button>
          </form>
        </nav>

        <main className="isi">{children}</main>
      </body>
    </html>
  );
}