import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Asegurar variables de entorno mínimas para el entorno de CI
process.env.PORT = process.env.PORT || '3000';
process.env.DB_HOST = process.env.DB_HOST || 'localhost';
process.env.DB_PORT = process.env.DB_PORT || '5432';
process.env.DB_USER = process.env.DB_USER || 'gymsystem_user';
process.env.DB_PASSWORD = process.env.DB_PASSWORD || 'gymsystem_test';
process.env.DB_NAME = process.env.DB_NAME || 'gymsystem_db';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { default: app } = await import('../src/app.js');

describe('Pruebas Automatizadas - GymSystem API (Clean Architecture & SDD)', () => {
  it('Debe validar correctamente la estructura de un DNI de 8 dígitos', () => {
    const dniValido = '71234567';
    const dniInvalido = '123';
    assert.match(dniValido, /^\d{8}$/);
    assert.doesNotMatch(dniInvalido, /^\d{8}$/);
  });

  it('Debe contar con el contrato OpenAPI 3.0 en el repositorio (SDD)', () => {
    const specPath = path.resolve(__dirname, '../docs/openapi.yaml');
    const altSpecPath = path.resolve(__dirname, '../openapi.yaml');
    const exists = fs.existsSync(specPath) || fs.existsSync(altSpecPath);
    assert.equal(exists, true, 'El archivo openapi.yaml debe existir para SDD');
  });

  it('Debe exponer la especificación OpenAPI en /api-docs/ con código 200', async () => {
    const server = app.listen(0);
    const port = server.address().port;

    try {
      const statusCode = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${port}/api-docs/`, (res) => {
          res.resume();
          resolve(res.statusCode);
        }).on('error', reject);
      });
      assert.equal(statusCode, 200);
    } finally {
      server.close();
    }
  });

  it('Debe rechazar con 400 Bad Request un registro de socio sin datos obligatorios', async () => {
    const server = app.listen(0);
    const port = server.address().port;
    const payload = JSON.stringify({ nombres: 'Incompleto' });

    try {
      const statusCode = await new Promise((resolve, reject) => {
        const req = http.request(
          `http://127.0.0.1:${port}/api/socios`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Content-Length': Buffer.byteLength(payload),
            },
          },
          (res) => {
            res.resume();
            resolve(res.statusCode);
          }
        );
        req.on('error', reject);
        req.write(payload);
        req.end();
      });
      assert.equal(statusCode, 400);
    } finally {
      server.close();
    }
  });
});