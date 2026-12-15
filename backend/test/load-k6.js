import http from 'k6/http';
import { check, sleep } from 'k6';

// Configuración de carga: rampa gradual hasta 30 usuarios virtuales concurrentes
export const options = {
  stages: [
    { duration: '10s', target: 10 }, // Calentamiento: sube a 10 usuarios
    { duration: '20s', target: 30 }, // Carga sostenida: 30 usuarios concurrentes
    { duration: '10s', target: 0 },  // Enfriamiento: baja a 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // El 95% de las peticiones debe responder en menos de 500ms
    http_req_failed: ['rate<0.01'],   // Tasa de fallos inferior al 1%
  },
};

const BASE_URL = __ENV.API_URL || 'https://sistema-gestion-gym.onrender.com/api';

// Obtener token JWT una vez al iniciar la prueba (Setup)
export function setup() {
  const loginRes = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({
      email: __ENV.TEST_EMAIL || 'admin@giovacoach.com',
      password: __ENV.TEST_PASSWORD || 'admin123',
    }),
    { headers: { 'Content-Type': 'application/json' } }
  );

  const body = loginRes.json();
  return { token: body?.token || '' };
}

export default function (data) {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${data.token}`,
  };

  // 1. Consultar Clases (Endpoint con Caché en memoria - Criterio 11)
  const resClases = http.get(`${BASE_URL}/clases`, { headers });
  check(resClases, {
    'GET /clases status 200': (r) => r.status === 200,
  });

  // 2. Consultar Membresías (Endpoint con Caché en memoria)
  const resMembresias = http.get(`${BASE_URL}/membresias`, { headers });
  check(resMembresias, {
    'GET /membresias status 200': (r) => r.status === 200,
  });

  // 3. Consultar Historial de Pagos (Pasarela GiovaPay)
  const resPagos = http.get(`${BASE_URL}/pagos`, { headers });
  check(resPagos, {
    'GET /pagos status 200': (r) => r.status === 200,
  });

  sleep(1);
}