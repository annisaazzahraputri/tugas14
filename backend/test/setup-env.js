const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '..', '.env.test'),
});

if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
  throw new Error('Konfigurasi .env.test belum lengkap');
}
