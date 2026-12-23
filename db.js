const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config({ path: path.join(__dirname, '.env'), quiet: true });

// default-nya ngikutin settingan bawaan XAMPP (user root, tanpa password)
const config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  charset: 'utf8mb4',
  timezone: 'Z' // waktu disimpan dalam UTC
};
const DB_NAME = process.env.DB_NAME || 'bncc_feedback';

const db = mysql.createPool({ ...config, database: DB_NAME });

// bikin database, tabel, dan data contoh kalau belum ada
async function siapkanDatabase() {
  const koneksi = await mysql.createConnection(config);
  try {
    await koneksi.query('CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4', [DB_NAME]);
    await koneksi.query('USE ??', [DB_NAME]);

    const [tabel] = await koneksi.query("SHOW TABLES LIKE 'feedback'");
    if (tabel.length > 0) return;

    await koneksi.query(`
      CREATE TABLE feedback (
        id        INT AUTO_INCREMENT PRIMARY KEY,
        name      VARCHAR(60) NOT NULL,
        eventName VARCHAR(100) NOT NULL,
        rating    TINYINT NOT NULL,
        comment   VARCHAR(500) NOT NULL DEFAULT '',
        status    ENUM('open', 'resolved') NOT NULL DEFAULT 'open',
        createdAt DATETIME(3) NOT NULL
      )
    `);

    const sekarang = new Date();
    await koneksi.query('INSERT INTO feedback (name, eventName, rating, comment, status, createdAt) VALUES ?', [[
      ['Aldi Pratama', 'Workshop Express.js', 5, 'Materinya jelas dan pematerinya asik banget!', 'open', sekarang],
      ['Sinta Maharani', 'Seminar UI/UX', 4, 'Bagus, tapi waktunya kurang panjang.', 'resolved', sekarang],
      ['Budi Santoso', 'Workshop Express.js', 3, '', 'open', sekarang]
    ]]);
  } finally {
    await koneksi.end();
  }
}

module.exports = { db, siapkanDatabase };
