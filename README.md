# BNCC Internal Event Feedback System

Quest Rolling Week RnD BNCC 38 Alam Sutera, **Kelompok 9**.

Website CRUD sederhana buat ngumpulin dan ngelola feedback peserta acara BNCC (workshop / seminar / kelas internal).

## Anggota & Pembagian Tugas

| Nama | NIM | Role | Tugas |
|------|-----|------|-------|
| Patricia Valerie Gunawan | 2902559573 | Frontend Developer | `index.html` (Feedback Form) dan `admin.html` (Admin Panel) |
| Aaron Samuel Bernard Kosasih | 2902607276 | Backend Developer | `server.js` (Express.js + API) dan `db.js` (database MySQL) |

## Cara Menjalankan (Lokal)

Butuh [Node.js](https://nodejs.org) versi 18 ke atas dan [XAMPP](https://www.apachefriends.org) (buat MySQL).

1. Buka XAMPP Control Panel, lalu klik **Start** di **MySQL**. Kalau mau lihat datanya lewat phpMyAdmin, Start **Apache** juga.
2. Jalankan di folder project:

```bash
npm install
npm start
```

Lalu buka:

- Form feedback: http://localhost:3000/index.html
- Admin panel: http://localhost:3000/admin.html

Alternatif tanpa npm script: `node server.js`. Buat development (auto-restart): `npm run dev`.

Database `bncc_feedback` dan tabel `feedback` dibuat otomatis pas server pertama kali jalan, lengkap dengan 3 data contoh. Datanya bisa dilihat di http://localhost/phpmyadmin.

Default-nya pakai settingan bawaan XAMPP (user `root`, tanpa password, port 3306). Kalau punya kamu beda, copy `.env.example` jadi `.env` lalu ubah isinya.

## Arsitektur Mini

```
Frontend (HTML/CSS/JS)  <->  Backend (Express.js)  <->  MySQL (XAMPP)
```

Express juga yang nyajiin file di folder `public/`, jadi frontend dan API jalan di satu server yang sama (nggak perlu CORS). Data disimpan di database MySQL, jadi **tetap ada walaupun server di-restart**.

## Fitur

- **Create:** peserta ngirim feedback lewat form publik (nama, acara, rating 1-5, komentar opsional).
- **Read:** admin lihat semua feedback, lengkap dengan statistik, pencarian, dan filter status.
- **Update:** admin bisa ubah status (`open` <-> `resolved`) dan edit acara, rating, komentar.
- **Delete:** admin bisa hapus 1 feedback (ada konfirmasi dulu).

## Struktur Data

Tabel `feedback`:

| Field | Tipe | Keterangan |
|-------|------|------------|
| `id` | number | unik, otomatis |
| `name` | string | nama peserta |
| `eventName` | string | nama acara |
| `rating` | number | 1 sampai 5 |
| `comment` | string | opsional |
| `status` | string | `"open"` atau `"resolved"`, default `"open"` |
| `createdAt` | string | waktu dibuat (ISO), otomatis |

## API

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| `GET` | `/api/feedback` | list semua feedback |
| `POST` | `/api/feedback` | buat feedback baru |
| `PUT` | `/api/feedback/:id` | update field (termasuk `status`) |
| `DELETE` | `/api/feedback/:id` | hapus feedback |

Contoh body `POST`:

```json
{
  "name": "Aldi",
  "eventName": "Workshop Express.js",
  "rating": 5,
  "comment": "Materinya jelas!"
}
```

Contoh body `PUT` (cukup kirim field yang mau diubah):

```json
{ "status": "resolved" }
```

## Screenshot

**Feedback Form** (`index.html`)

![Feedback Form](docs/form.png)

**Admin Panel** (`admin.html`)

![Admin Panel](docs/admin.png)

## Tech Stack

- Frontend: HTML + CSS + Vanilla JS
- Backend: Express.js
- Data: MySQL lewat XAMPP (library `mysql2`)
