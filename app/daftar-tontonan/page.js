import Link from "next/link";
import pool from "@/lib/db";
import KartuFilm from "@/components/KartuFilm";

export const metadata = {
  title: "Daftar Tontonan · Katalog Film",
};

export default async function DaftarTontonan() {
  const [films] = await pool.query(
    `
      SELECT
        film.id,
        film.imdb_id,
        film.judul,
        film.tahun,
        film.tipe,
        film.rating,
        film.coming_soon,
        film.plot,
        film.poster,
        kategori.nama AS nama_kategori
      FROM film
      JOIN kategori ON kategori.id = film.kategori_id
      ORDER BY film.id ASC
    `
  );

  return (
    <div>
      <div className="detail-box" style={{ marginBottom: "20px" }}>
        <Link href="/">← Kembali ke beranda</Link>
        <h1 style={{ margin: "12px 0 6px" }}>Daftar Tontonan</h1>
        <p className="plot" style={{ margin: 0 }}>
          Kumpulan judul film dan serial ({films.length}) yang siap ditonton dari katalog.
        </p>
      </div>

      {films.length === 0 ? (
        <div className="detail-box">
          <p style={{ margin: 0 }}>Belum ada judul di daftar tontonan.</p>
        </div>
      ) : (
        <div className="daftar-film">
          {films.map((item) => (
            <KartuFilm
              key={item.imdb_id}
              id={item.id}
              judul={item.judul}
              tahun={item.tahun}
              tipe={item.tipe}
              kategori={item.nama_kategori}
              rating={item.rating}
              plot={item.plot}
              comingSoon={item.coming_soon}
              poster={item.poster}
            />
          ))}
        </div>
      )}
    </div>
  );
}