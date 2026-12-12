import Link from "next/link";
import pool from "@/lib/db";

export default async function DetailFilm({ params }) {
  const { id } = await params;

  const [rows] = await pool.query(
    `
      SELECT
        film.*,
        kategori.nama AS nama_kategori
      FROM film
      JOIN kategori ON kategori.id = film.kategori_id
      WHERE film.id = ?
    `,
    [id]
  );

  const film = rows[0];

  if (!film) {
    return (
      <div className="detail-box">
        <h1>Data tidak ditemukan</h1>
        <p>Judul dengan ID {id} tidak ada di database.</p>
        <Link href="/">← Kembali ke daftar</Link>
      </div>
    );
  }

  const [galeri] = await pool.query(
    `
      SELECT id, url_gambar, urutan
      FROM film_gambar
      WHERE film_id = ?
      ORDER BY urutan ASC, id ASC
    `,
    [film.id]
  );

  return (
    <div className="detail-box">
      <Link href="/">← Kembali ke daftar</Link>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "24px",
          marginTop: "16px",
          alignItems: "flex-start",
        }}
      >
        {film.poster ? (
          <img
            src={film.poster}
            alt={film.judul}
            className="poster-detail"
            style={{
              width: "230px",
              maxWidth: "100%",
              height: "auto",
              objectFit: "cover",
              borderRadius: "10px",
              flexShrink: 0,
            }}
          />
        ) : null}

        <div style={{ flex: 1, minWidth: "260px" }}>
          <div className="meta-bawah" style={{ marginBottom: "6px" }}>
            {film.tipe.toUpperCase()}
            {film.total_seasons ? ` · ${film.total_seasons} Seasons` : ""}
            {film.coming_soon ? " · COMING SOON" : ""}
          </div>

          <h1 style={{ margin: "0 0 10px" }}>
            {film.judul} ({film.tahun})
          </h1>

          <p
            className="plot"
            style={{
              WebkitLineClamp: "unset",
              lineClamp: "unset",
              overflow: "visible",
              marginBottom: "14px",
            }}
          >
            {film.plot}
          </p>

          <p><strong>IMDb ID:</strong> {film.imdb_id}</p>
          <p><strong>Kategori (Genre):</strong> {film.nama_kategori}</p>
          <p><strong>Rated:</strong> {film.rated ?? "N/A"}</p>
          <p><strong>Released:</strong> {film.released ?? "N/A"}</p>
          <p><strong>Runtime:</strong> {film.runtime ?? "N/A"}</p>
          <p><strong>IMDb Rating:</strong> {film.rating ?? "N/A"} ({film.imdb_votes ?? "N/A"} votes)</p>
          <p><strong>Metascore:</strong> {film.metascore ?? "N/A"}</p>
          <p><strong>Director:</strong> {film.director ?? "N/A"}</p>
          <p><strong>Writer:</strong> {film.writer ?? "N/A"}</p>
          <p><strong>Actors:</strong> {film.actors ?? "N/A"}</p>
          <p><strong>Language:</strong> {film.language ?? "N/A"}</p>
          <p><strong>Country:</strong> {film.country ?? "N/A"}</p>
          <p><strong>Awards:</strong> {film.awards ?? "N/A"}</p>
          <p><strong>Response:</strong> {film.response_status ?? "True"}</p>
        </div>
      </div>

      {galeri.length > 0 ? (
        <div style={{ marginTop: "24px" }}>
          <h2 className="seksi-judul" style={{ marginTop: 0 }}>
            Galeri Gambar ({galeri.length})
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
              gap: "12px",
            }}
          >
            {galeri.map((img) => (
              <img
                key={img.id}
                src={img.url_gambar}
                alt={`${film.judul} still ${img.urutan}`}
                style={{
                  width: "100%",
                  height: "145px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: "1px solid #1e293b",
                }}
              />
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}