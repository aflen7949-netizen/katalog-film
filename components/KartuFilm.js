import Link from "next/link";

export default function KartuFilm({
  id,
  judul,
  tahun,
  tipe,
  kategori,
  rating,
  plot,
  comingSoon,
  poster,
}) {
  return (
    <div className="kartu">
      <Link href={`/film/${id}`} className="poster-wrap">
        {poster ? <img src={poster} alt={judul} className="poster" /> : null}
        {comingSoon ? <span className="badge-status">Coming Soon</span> : null}

        <div className="poster-gradient">
          <h2>{judul}</h2>
          <div className="meta-bawah">
            ★ {rating ?? "N/A"} · {tahun} · {tipe}
          </div>
        </div>
      </Link>

      <div className="kartu-bodi">
        <div className="meta-bawah">
          <strong>Kategori:</strong> {kategori}
        </div>
        <p className="plot">{plot}</p>
        <Link href={`/film/${id}`} className="kartu-link">
          Lihat detail →
        </Link>
      </div>
    </div>
  );
}