const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const getHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('gymsystem_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

const handleResponse = async (res) => {
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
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
    return handleResponse(res);
  },
  getSocios: async () => {
    const res = await fetch(`${API_URL}/socios`, { headers: getHeaders() });
    return handleResponse(res);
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
    return handleResponse(res);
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
    return handleResponse(res);
  },
  reservarCupo: async (reserva) => {
    const res = await fetch(`${API_URL}/reservas`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(reserva),
    });
    return handleResponse(res);
  },

  // Reporte Administrativo (Prueba RBAC)
  getReporteAdmin: async () => {
    const res = await fetch(`${API_URL}/admin/reportes`, { headers: getHeaders() });
    return handleResponse(res);
  },

  consultarAsistente: async (pregunta) => {
    const res = await fetch(`${API_URL}/asistente/consultar`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ pregunta }),
    });
    return handleResponse(res);
  },
};