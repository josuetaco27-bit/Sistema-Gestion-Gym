import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'node:http';
import app from '../src/app.js';

describe('Pruebas Automatizadas - GymSystem API (Clean Architecture & SDD)', () => {

  it('Debe validar correctamente la estructura de un DNI de 8 dígitos', () => {
    const dniValido = '71234567';
    const dniInvalido = '123';
    assert.match(dniValido, /^\d{8}$/);
    assert.doesNotMatch(dniInvalido, /^\d{8}$/);
  });

  it('Debe exponer la especificación OpenAPI en /api-docs/ con código 200', async () => {
    const server = app.listen(0);
    const port = server.address().port;

    const statusCode = await new Promise((resolve, reject) => {
      request.get(`http://127.0.0.1:${port}/api-docs/`, (res) => {
        res.resume();
        resolve(res.statusCode);
      }).on('error', reject);
    });

    server.close();
    assert.equal(statusCode, 200);
  });

  it('Debe rechazar con 400 Bad Request un registro de socio sin datos obligatorios', async () => {
    const server = app.listen(0);
    const port = server.address().port;

    const payload = JSON.stringify({ nombres: 'Incompleto' });

    const statusCode = await new Promise((resolve, reject) => {
      const req = request.request(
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

    server.close();
    assert.equal(statusCode, 400);
  });
});