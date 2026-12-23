const express = require('express');
const path = require('path');
const { db, siapkanDatabase } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// rapihin teks dari user: null/undefined jadi string kosong, spasi di ujung dibuang
function rapikan(teks) {
  return teks == null ? '' : String(teks).trim();
}

// balikin pesan error kalau data nggak valid, atau null kalau aman
function cekData({ name, eventName, rating, comment, status }) {
  if (!name || name.length > 60) return 'name wajib diisi (maksimal 60 karakter)';
  if (!eventName || eventName.length > 100) return 'eventName wajib diisi (maksimal 100 karakter)';
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return 'rating harus 1-5';
  if (comment.length > 500) return 'comment maksimal 500 karakter';
  if (status !== 'open' && status !== 'resolved') return 'status harus "open" atau "resolved"';
  return null;
}

async function cariFeedback(id) {
  const [baris] = await db.execute('SELECT * FROM feedback WHERE id = ?', [id]);
  return baris[0];
}

// error dari fungsi async diterusin ke error handler di bawah
const tangani = fn => (req, res, next) => fn(req, res).catch(next);

// id harus angka
app.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) return res.status(404).json({ message: 'Feedback tidak ditemukan' });
  next();
});

// READ - ambil semua feedback
app.get('/api/feedback', tangani(async (req, res) => {
  const [baris] = await db.execute('SELECT * FROM feedback ORDER BY id');
  res.json(baris);
}));

// CREATE - buat feedback baru
app.post('/api/feedback', tangani(async (req, res) => {
  const baru = {
    name: rapikan(req.body.name),
    eventName: rapikan(req.body.eventName),
    rating: Number(req.body.rating),
    comment: rapikan(req.body.comment),
    status: 'open'
  };
  const salah = cekData(baru);
  if (salah) return res.status(400).json({ message: salah });

  // pakai ? biar input user nggak bisa nyisipin perintah SQL
  const [hasil] = await db.execute(
    'INSERT INTO feedback (name, eventName, rating, comment, status, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [baru.name, baru.eventName, baru.rating, baru.comment, baru.status, new Date()]
  );
  res.status(201).json(await cariFeedback(hasil.insertId));
}));

// UPDATE - ubah field (status wajib bisa di-update)
app.put('/api/feedback/:id', tangani(async (req, res) => {
  const item = await cariFeedback(req.params.id);
  if (!item) return res.status(404).json({ message: 'Feedback tidak ditemukan' });

  // field yang nggak dikirim tetap pakai nilai lama
  const { status, eventName, rating, comment } = req.body;
  if (status !== undefined) item.status = status;
  if (eventName !== undefined) item.eventName = rapikan(eventName);
  if (rating !== undefined) item.rating = Number(rating);
  if (comment !== undefined) item.comment = rapikan(comment);

  // cek semuanya dulu, baru disimpan
  const salah = cekData(item);
  if (salah) return res.status(400).json({ message: salah });

  await db.execute(
    'UPDATE feedback SET eventName = ?, rating = ?, comment = ?, status = ? WHERE id = ?',
    [item.eventName, item.rating, item.comment, item.status, item.id]
  );
  res.json(item);
}));

// DELETE - hapus 1 feedback
app.delete('/api/feedback/:id', tangani(async (req, res) => {
  const [hasil] = await db.execute('DELETE FROM feedback WHERE id = ?', [req.params.id]);
  if (hasil.affectedRows === 0) return res.status(404).json({ message: 'Feedback tidak ditemukan' });

  res.json({ message: 'Feedback dihapus' });
}));

// error handler: JSON rusak = 400, sisanya (misal MySQL mati) = 500
app.use((err, req, res, next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ message: 'Request tidak valid' });
  console.error(err);
  res.status(500).json({ message: 'Terjadi error di server' });
});

siapkanDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log('Server jalan di http://localhost:' + PORT);
    });
  })
  .catch(err => {
    console.error('Gagal connect ke MySQL:', err.code || err.message);
    console.error('Pastikan MySQL di XAMPP Control Panel sudah di-Start, dan isi .env sudah benar (kalau pakai).');
    process.exit(1);
  });
