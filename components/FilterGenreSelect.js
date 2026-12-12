"use client";

import { useRouter, useSearchParams } from "next/navigation";

export default function FilterGenreSelect({ daftarGenre }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const genreAktif = searchParams.get("genre") || "";
  const qAktif = searchParams.get("q") || "";
  const tipeAktif = searchParams.get("tipe") || "";

  function handleChange(e) {
    const nilaiGenre = e.target.value;
    const params = new URLSearchParams();

    if (tipeAktif) params.set("tipe", tipeAktif);
    if (qAktif) params.set("q", qAktif);
    if (nilaiGenre) params.set("genre", nilaiGenre);

    const queryString = params.toString();
    router.push(queryString ? `/?${queryString}` : "/");
  }

  return (
    <select
      name="genre"
      value={genreAktif}
      onChange={handleChange}
      className="cari-input"
      aria-label="Filter Genre"
    >
      <option value="">Semua Genre</option>
      {daftarGenre.map((g) => (
        <option key={g.id} value={g.nama}>
          {g.nama}
        </option>
      ))}
    </select>
  );
}