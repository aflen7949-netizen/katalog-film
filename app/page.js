import Link from "next/link";
import pool from "@/lib/db";
import KartuFilm from "@/components/KartuFilm";

export default async function Beranda({ searchParams }) {
  const params = await searchParams;
  const tipeDipilih = String(params?.tipe || "").trim();
  const genreDipilih = String(params?.genre || "").trim();
  const kataKunci = String(params?.q || "").trim();

  let sql = `
    SELECT
      film.id,
      film.imdb_id,
      film.judul,
      film.tahun,
      film.runtime,
      film.tipe,
      film.rating,
      film.coming_soon,
      film.plot,
      film.poster,
      kategori.nama AS nama_kategori
    FROM film
    JOIN kategori ON kategori.id = film.kategori_id
  `;

  const conditions = [];
  const values = [];

  if (tipeDipilih === "movie" || tipeDipilih === "series") {
    conditions.push("film.tipe = ?");
    values.push(tipeDipilih);
  }

  if (genreDipilih) {
    conditions.push("LOWER(TRIM(kategori.nama)) = LOWER(TRIM(?))");
    values.push(genreDipilih);
  }

  if (kataKunci) {
    conditions.push(
      "(film.judul LIKE ? OR film.plot LIKE ? OR film.actors LIKE ? OR film.director LIKE ? OR kategori.nama LIKE ?)"
    );
    const pola = `%${kataKunci}%`;
    values.push(pola, pola, pola, pola, pola);
  }

  if (conditions.length > 0) {
    sql += " WHERE " + conditions.join(" AND ");
  }

  sql += " ORDER BY film.id ASC";

  const [films] = await pool.query(sql, values);

  const [topRated] = await pool.query(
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
      WHERE film.rating IS NOT NULL
      ORDER BY CAST(film.rating AS DECIMAL(3,1)) DESC, film.id ASC
      LIMIT 8
    `
  );

  const sorotan =
    films.find(
      (f) =>
        f.imdb_id === "tt0499549" ||
        String(f.judul || "").toLowerCase().includes("avatar")
    ) ||
    films[0] ||
    null;

  let backdropSorotan = sorotan?.poster || null;
  if (sorotan) {
    const [imgs] = await pool.query(
      `SELECT url_gambar FROM film_gambar WHERE film_id = ? ORDER BY urutan ASC, id ASC LIMIT 1`,
      [sorotan.id]
    );
    if (imgs[0]?.url_gambar) {
      backdropSorotan = imgs[0].url_gambar;
    }
  }

  const sedangDifilter = Boolean(kataKunci || tipeDipilih || genreDipilih);

  const judulSeksi = kataKunci
    ? `Hasil pencarian "${kataKunci}" (${films.length})`
    : genreDipilih
    ? `Genre: ${genreDipilih}`
    : tipeDipilih === "movie"
    ? "Daftar Film"
    : tipeDipilih === "series"
    ? "Daftar Serial"
    : "Semua Katalog Film & Serial";

  return (
    <div>
      {sorotan && !sedangDifilter ? (
        <section className="sorotan-hero">
          {backdropSorotan ? (
            <img
              src={backdropSorotan}
              alt={sorotan.judul}
              className="sorotan-bg"
            />
          ) : null}
          <div className="sorotan-overlay" />

          <div className="sorotan-konten">
            <div className="sorotan-label">SOROTAN UTAMA</div>
            <h1 className="sorotan-judul">{sorotan.judul}</h1>
            <div className="sorotan-meta">
              {sorotan.rating ? <span>★ {sorotan.rating}</span> : null}
              <span>{sorotan.tahun}</span>
              {sorotan.runtime && sorotan.runtime !== "N/A" ? (
                <span>{sorotan.runtime}</span>
              ) : null}
              <span>{sorotan.nama_kategori}</span>
            </div>
            <p className="sorotan-plot">{sorotan.plot}</p>
            <div className="hero-aksi">
              <Link href={`/film/${sorotan.id}`} className="btn btn-merah">
                Lihat Detail
              </Link>
              <Link href="/daftar-tontonan" className="btn btn-sekunder">
                Daftar Tontonan
              </Link>
            </div>
          </div>
        </section>
      ) : null}

      {!sedangDifilter && topRated.length > 0 ? (
        <div style={{ marginBottom: "28px" }}>
          <h2 className="seksi-judul">Rating Tertinggi</h2>
          <div className="daftar-film">
            {topRated.map((item) => (
              <KartuFilm
                key={`top-${item.imdb_id}`}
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
        </div>
      ) : null}

      <h2 className="seksi-judul">{judulSeksi}</h2>

      {films.length === 0 ? (
        <div className="detail-box">
          <p style={{ margin: 0 }}>Tidak ada film atau serial yang cocok.</p>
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