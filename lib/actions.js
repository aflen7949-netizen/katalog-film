"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import pool from "@/lib/db";

function parseImages(rawImages) {
  return String(rawImages || "")
    .split(/[\n,]+/)
    .map((url) => url.trim())
    .filter(Boolean);
}

export async function tambahFilm(formData) {
  const imdb_id = String(formData.get("imdb_id") || "").trim();
  const judul = String(formData.get("judul") || "").trim();
  const tahun = String(formData.get("tahun") || "").trim();
  const rated = String(formData.get("rated") || "").trim() || null;
  const released = String(formData.get("released") || "").trim() || null;
  const runtime = String(formData.get("runtime") || "").trim() || null;
  const tipe = String(formData.get("tipe") || "movie").trim();
  const total_seasons = String(formData.get("total_seasons") || "").trim() || null;
  const ratingRaw = String(formData.get("rating") || "").trim();
  const metascore = String(formData.get("metascore") || "").trim() || null;
  const imdb_votes = String(formData.get("imdb_votes") || "").trim() || null;
  const kategori_id = Number(formData.get("kategori_id"));
  const coming_soon = formData.get("coming_soon") === "on";
  const plot = String(formData.get("plot") || "").trim();
  const director = String(formData.get("director") || "").trim() || null;
  const writer = String(formData.get("writer") || "").trim() || null;
  const actors = String(formData.get("actors") || "").trim() || null;
  const language = String(formData.get("language") || "").trim() || null;
  const country = String(formData.get("country") || "").trim() || null;
  const awards = String(formData.get("awards") || "").trim() || null;
  const poster = String(formData.get("poster") || "").trim() || null;
  const response_status = String(formData.get("response_status") || "True").trim() || "True";
  const daftarGambar = parseImages(formData.get("images"));

  if (!imdb_id || !judul || !tahun || !kategori_id) {
    throw new Error("IMDb ID, Judul, Tahun, dan Kategori wajib diisi.");
  }

  const rating = ratingRaw === "" ? null : Number(ratingRaw);

  const [result] = await pool.query(
    `INSERT INTO film (
      imdb_id, judul, tahun, rated, released, runtime, tipe, total_seasons,
      rating, metascore, imdb_votes, coming_soon, plot, director, writer, actors,
      language, country, awards, poster, response_status, kategori_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      imdb_id, judul, tahun, rated, released, runtime, tipe, total_seasons,
      rating, metascore, imdb_votes, coming_soon, plot, director, writer, actors,
      language, country, awards, poster, response_status, kategori_id
    ]
  );

  for (let i = 0; i < daftarGambar.length; i++) {
    await pool.query(
      "INSERT INTO film_gambar (film_id, url_gambar, urutan) VALUES (?, ?, ?)",
      [result.insertId, daftarGambar[i], i + 1]
    );
  }

  revalidatePath("/");
  redirect("/");
}

export async function hapusFilm(formData) {
  const id = Number(formData.get("id"));
  if (!id) return;

  await pool.query("DELETE FROM film WHERE id = ?", [id]);

  revalidatePath("/");
  redirect("/");
}

export async function ubahFilm(formData) {
  const id = Number(formData.get("id"));
  const imdb_id = String(formData.get("imdb_id") || "").trim();
  const judul = String(formData.get("judul") || "").trim();
  const tahun = String(formData.get("tahun") || "").trim();
  const rated = String(formData.get("rated") || "").trim() || null;
  const released = String(formData.get("released") || "").trim() || null;
  const runtime = String(formData.get("runtime") || "").trim() || null;
  const tipe = String(formData.get("tipe") || "movie").trim();
  const total_seasons = String(formData.get("total_seasons") || "").trim() || null;
  const ratingRaw = String(formData.get("rating") || "").trim();
  const metascore = String(formData.get("metascore") || "").trim() || null;
  const imdb_votes = String(formData.get("imdb_votes") || "").trim() || null;
  const kategori_id = Number(formData.get("kategori_id"));
  const coming_soon = formData.get("coming_soon") === "on";
  const plot = String(formData.get("plot") || "").trim();
  const director = String(formData.get("director") || "").trim() || null;
  const writer = String(formData.get("writer") || "").trim() || null;
  const actors = String(formData.get("actors") || "").trim() || null;
  const language = String(formData.get("language") || "").trim() || null;
  const country = String(formData.get("country") || "").trim() || null;
  const awards = String(formData.get("awards") || "").trim() || null;
  const poster = String(formData.get("poster") || "").trim() || null;
  const response_status = String(formData.get("response_status") || "True").trim() || "True";
  const daftarGambar = parseImages(formData.get("images"));

  if (!id || !imdb_id || !judul || !tahun || !kategori_id) {
    throw new Error("ID, IMDb ID, Judul, Tahun, dan Kategori wajib diisi.");
  }

  const rating = ratingRaw === "" ? null : Number(ratingRaw);

  await pool.query(
    `UPDATE film SET
      imdb_id = ?, judul = ?, tahun = ?, rated = ?, released = ?, runtime = ?,
      tipe = ?, total_seasons = ?, rating = ?, metascore = ?, imdb_votes = ?,
      coming_soon = ?, plot = ?, director = ?, writer = ?, actors = ?,
      language = ?, country = ?, awards = ?, poster = ?, response_status = ?,
      kategori_id = ?
     WHERE id = ?`,
    [
      imdb_id, judul, tahun, rated, released, runtime,
      tipe, total_seasons, rating, metascore, imdb_votes,
      coming_soon, plot, director, writer, actors,
      language, country, awards, poster, response_status,
      kategori_id, id
    ]
  );

  if (formData.has("images")) {
    await pool.query("DELETE FROM film_gambar WHERE film_id = ?", [id]);
    for (let i = 0; i < daftarGambar.length; i++) {
      await pool.query(
        "INSERT INTO film_gambar (film_id, url_gambar, urutan) VALUES (?, ?, ?)",
        [id, daftarGambar[i], i + 1]
      );
    }
  }

  revalidatePath("/");
  revalidatePath(`/film/${id}`);
  redirect(`/film/${id}`);
}

export async function tambahKategori(formData) {
  const nama = String(formData.get("nama") || "").trim();
  if (!nama) return;

  await pool.query("INSERT INTO kategori (nama) VALUES (?)", [nama]);

  revalidatePath("/kategori");
  revalidatePath("/film/tambah");
}