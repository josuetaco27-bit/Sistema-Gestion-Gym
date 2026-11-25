import dotenv from 'dotenv';
import app from './app.js';
import { pool } from './infrastructure/config/db.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await pool.query('SELECT 1');
    console.log('✅ Conexión exitosa a PostgreSQL (gymsystem_db)');

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Servidor GymSystem API ejecutándose en http://localhost:${PORT}`);
      console.log(`📘 Documentación Swagger UI (SDD) en http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error('❌ Error al iniciar el servidor o conectar a PostgreSQL:', error.message);
    process.exit(1);
  }
};

startServer();