const RAW_API_URL = import.meta.env.VITE_API_URL || 'https://sistema-gestion-gym.onrender.com/api';
const API_URL = RAW_API_URL.replace(/\/+$/, '');

const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('gymsystem_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res, fallback = null) => {
  if (res.status === 204) return fallback;
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Respuesta no válida del servidor (esperaba JSON, recibió ${contentType || 'HTML'}). Revisa VITE_API_URL.`);
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || `Error HTTP ${res.status}`);
  }
  return data;
};

export const api = {
  login: async (email, password) => {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  // Membresías y Socios
  getMembresias: async () => {
    const res = await fetch(`${API_URL}/membresias`, { headers: getHeaders() });
    const data = await handleResponse(res, []);
    return Array.isArray(data) ? data : [];
  },
  getSocios: async () => {
    const res = await fetch(`${API_URL}/socios`, { headers: getHeaders() });
    const data = await handleResponse(res, []);
    return Array.isArray(data) ? data : [];
  },
  createSocio: async (socio) => {
    const res = await fetch(`${API_URL}/socios`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(socio),
    });
    return handleResponse(res);
  },
  updateSocio: async (id, socio) => {
    const res = await fetch(`${API_URL}/socios/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(socio),
    });
    return handleResponse(res);
  },
  deleteSocio: async (id) => {
    const res = await fetch(`${API_URL}/socios/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    return handleResponse(res);
  },

  // Clases y Reservas
  getClases: async () => {
    const res = await fetch(`${API_URL}/clases`, { headers: getHeaders() });
    const data = await handleResponse(res, []);
    return Array.isArray(data) ? data : [];
  },
  createClase: async (clase) => {
    const res = await fetch(`${API_URL}/clases`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(clase),
    });
    return handleResponse(res);
  },
  getReservas: async () => {
    const res = await fetch(`${API_URL}/reservas`, { headers: getHeaders() });
    const data = await handleResponse(res, []);
    return Array.isArray(data) ? data : [];
  },
  reservarCupo: async (reserva) => {
    const res = await fetch(`${API_URL}/reservas`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reserva),
    });
    return handleResponse(res);
  },

  // Pasarela de Pagos (ADR-004 Patrón Adapter)
  getPagos: async () => {
    const res = await fetch(`${API_URL}/pagos`, { headers: getHeaders() });
    const data = await handleResponse(res, []);
    return Array.isArray(data) ? data : [];
  },
  procesarPago: async (pagoData) => {
    const res = await fetch(`${API_URL}/pagos/procesar`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(pagoData),
    });
    return handleResponse(res);
  },

  // Reporte Administrativo (Prueba RBAC)
  getReporteAdmin: async () => {
    const res = await fetch(`${API_URL}/admin/reporte`, { headers: getHeaders() });
    return handleResponse(res, {});
  },

  consultarAsistente: async (pregunta, historial = []) => {
    const res = await fetch(`${API_URL}/asistente/consultar`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ pregunta, historial }),
    });
    return handleResponse(res);
  },
};