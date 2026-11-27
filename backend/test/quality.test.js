import { describe, it, expect } from '@jest/globals';
import http from 'node:http';
import app from '../src/app.js';

const request = (port, { method = 'GET', path = '/', headers = {}, body = null }) => {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const reqHeaders = { ...headers };
    if (payload) {
      reqHeaders['Content-Type'] = 'application/json';
      reqHeaders['Content-Length'] = Buffer.byteLength(payload);
    }

    const req = http.request(`http://127.0.0.1:${port}${path}`, { method, headers: reqHeaders }, (res) => {
      let raw = '';
      res.on('data', (chunk) => (raw += chunk));
      res.on('end', () => {
        let json = null;
        try {
          json = raw ? JSON.parse(raw) : null;
        } catch {
          json = raw;
        }
        resolve({ statusCode: res.statusCode, headers: res.headers, body: json });
      });
    });

    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
};

describe('Validación de Atributos de Calidad (ESC-01, ESC-02, ESC-04)', () => {
  it('ESC-04 (Seguridad JWT + RBAC): Debe bloquear sin token (401), bloquear rol no autorizado (403) y permitir ADMIN (200)', async () => {
    const server = app.listen(0);
    const port = server.address().port;

    try {
      // 1. Acceso sin token -> 401 Unauthorized
      const sinToken = await request(port, { path: '/api/admin/reportes' });
      expect(sinToken.statusCode).toBe(401);

      // 2. Login como RECEPCION e intento de acceso a ruta ADMIN -> 403 Forbidden
      const loginRecep = await request(port, {
        method: 'POST',
        path: '/api/auth/login',
        body: { email: 'recepcion@gymsystem.com', password: 'Recep123*' },
      });
      expect(loginRecep.statusCode).toBe(200);

      const accesoDenegadoRol = await request(port, {
        path: '/api/admin/reportes',
        headers: { Authorization: `Bearer ${loginRecep.body.token}` },
      });
      expect(accesoDenegadoRol.statusCode).toBe(403);

      // 3. Login como ADMIN y acceso autorizado -> 200 OK
      const loginAdmin = await request(port, {
        method: 'POST',
        path: '/api/auth/login',
        body: { email: 'admin@gymsystem.com', password: 'Admin123*' },
      });
      expect(loginAdmin.statusCode).toBe(200);

      const accesoPermitido = await request(port, {
        path: '/api/admin/reportes',
        headers: { Authorization: `Bearer ${loginAdmin.body.token}` },
      });
      expect(accesoPermitido.statusCode).toBe(200);
      expect(accesoPermitido.body.rol).toBe('ADMIN');
    } finally {
      server.close();
    }
  });

  it('ESC-01 & ESC-02 (Rendimiento <= 200ms y Escalabilidad >= 500 req/min): Debe procesar 100 peticiones concurrentes con 0% error', async () => {
    const server = app.listen(0);
    const port = server.address().port;

    try {
      const totalPeticiones = 100;
      const inicio = performance.now();

      const promesas = Array.from({ length: totalPeticiones }, () =>
        request(port, { path: '/api-docs/' })
      );
      const resultados = await Promise.all(promesas);
      const duracionTotalMs = performance.now() - inicio;

      const exitosas = resultados.filter((r) => r.statusCode === 200).length;
      const latenciaPromedioMs = duracionTotalMs / totalPeticiones;
      const throughputPorMinuto = Math.round((totalPeticiones / (duracionTotalMs / 1000)) * 60);

      console.log(
        `[Métrica ESC-01/ESC-02] ${exitosas}/${totalPeticiones} OK | Tiempo total: ${duracionTotalMs.toFixed(2)}ms | Promedio: ${latenciaPromedioMs.toFixed(2)}ms/req | Capacidad estimada: ${throughputPorMinuto} req/min`
      );

      expect(exitosas).toBe(totalPeticiones); // 0% de tasa de error
      expect(latenciaPromedioMs).toBeLessThan(200); // Cumple <= 200ms
      expect(throughputPorMinuto).toBeGreaterThan(500); // Supera 500 req/min
    } finally {
      server.close();
    }
  });
});