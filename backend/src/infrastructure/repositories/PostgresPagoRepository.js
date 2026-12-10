import { pool } from '../config/db.js';

export class PostgresPagoRepository {
  async ensureTable() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS pagos (
        id SERIAL PRIMARY KEY,
        socio_id INTEGER NOT NULL REFERENCES socios(id) ON DELETE CASCADE,
        membresia_id INTEGER NOT NULL REFERENCES membresias(id) ON DELETE RESTRICT,
        monto DECIMAL(10, 2) NOT NULL CHECK (monto > 0),
        metodo_pago VARCHAR(30) NOT NULL CHECK (metodo_pago IN ('TARJETA', 'YAPE_PLIN', 'EFECTIVO')),
        referencia_pasarela VARCHAR(80) NOT NULL UNIQUE,
        ultimos_digitos VARCHAR(4),
        estado VARCHAR(20) NOT NULL DEFAULT 'APROBADO' CHECK (estado IN ('APROBADO', 'RECHAZADO')),
        fecha_pago TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
  }

  async findAll() {
    await this.ensureTable();
    const { rows } = await pool.query(`
      SELECT 
        p.id,
        p.socio_id AS "socioId",
        s.nombres || ' ' || s.apellidos AS "socioNombre",
        s.dni AS "socioDni",
        p.membresia_id AS "membresiaId",
        m.nombre AS "membresiaNombre",
        p.monto,
        p.metodo_pago AS "metodoPago",
        p.referencia_pasarela AS "referenciaPasarela",
        p.ultimos_digitos AS "ultimosDigitos",
        p.estado,
        p.fecha_pago AS "fechaPago"
      FROM pagos p
      JOIN socios s ON s.id = p.socio_id
      JOIN membresias m ON m.id = p.membresia_id
      ORDER BY p.fecha_pago DESC
    `);
    return rows;
  }

  async registrarPagoYActivarMembresia({
    socioId,
    membresiaId,
    monto,
    metodoPago,
    referenciaPasarela,
    ultimosDigitos,
  }) {
    await this.ensureTable();
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const pagoRes = await client.query(
        `INSERT INTO pagos (socio_id, membresia_id, monto, metodo_pago, referencia_pasarela, ultimos_digitos, estado)
         VALUES ($1, $2, $3, $4, $5, $6, 'APROBADO')
         RETURNING id, socio_id AS "socioId", membresia_id AS "membresiaId", monto, metodo_pago AS "metodoPago",
                   referencia_pasarela AS "referenciaPasarela", ultimos_digitos AS "ultimosDigitos", estado, fecha_pago AS "fechaPago"`,
        [socioId, membresiaId, monto, metodoPago, referenciaPasarela, ultimosDigitos]
      );

      await client.query(
        `UPDATE socios SET membresia_id = $1, estado = 'ACTIVO' WHERE id = $2`,
        [membresiaId, socioId]
      );

      await client.query('COMMIT');
      return pagoRes.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}