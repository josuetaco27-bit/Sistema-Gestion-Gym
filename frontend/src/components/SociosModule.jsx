import { useEffect, useState } from 'react';
import { api } from '../services/api';

const initialForm = {
  dni: '',
  nombres: '',
  apellidos: '',
  email: '',
  telefono: '',
  membresiaId: 1,
  estado: 'ACTIVO',
};

export default function SociosModule({ rol }) {
  const [socios, setSocios] = useState([]);
  const [membresias, setMembresias] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  const [loading, setLoading] = useState(false);

  const cargarDatos = async () => {
    try {
      const [listaSocios, listaMembresias] = await Promise.all([
        api.getSocios(),
        api.getMembresias(),
      ]);
      setSocios(listaSocios);
      setMembresias(listaMembresias);
      if (listaMembresias.length > 0 && !editId) {
        setForm((prev) => ({ ...prev, membresiaId: listaMembresias[0].id }));
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: '', texto: '' });
    setLoading(true);
    try {
      const payload = {
        ...form,
        membresiaId: Number(form.membresiaId),
      };
      if (editId) {
        await api.updateSocio(editId, payload);
        setMensaje({ tipo: 'ok', texto: 'Socio actualizado correctamente' });
        setEditId(null);
      } else {
        await api.createSocio(payload);
        setMensaje({ tipo: 'ok', texto: 'Socio registrado con éxito (201 Created)' });
      }
      setForm({ ...initialForm, membresiaId: membresias[0]?.id || 1 });
      await cargarDatos();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (socio) => {
    setEditId(socio.id);
    setForm({
      dni: socio.dni,
      nombres: socio.nombres,
      apellidos: socio.apellidos,
      email: socio.email,
      telefono: socio.telefono || '',
      membresiaId: socio.membresia_id || socio.membresiaId || 1,
      estado: socio.estado || 'ACTIVO',
    });
  };

  const handleDelete = async (id) => {
    setMensaje({ tipo: '', texto: '' });
    try {
      await api.deleteSocio(id);
      setMensaje({ tipo: 'ok', texto: 'Socio eliminado (204 No Content)' });
      await cargarDatos();
    } catch (err) {
      // Si el rol es RECEPCION, el backend devolverá 403 Forbidden (validando RBAC en vivo)
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  return (
    <div className="module-grid">
      <div className="card">
        <h2>{editId ? `Editar Socio #${editId}` : 'Registrar Nuevo Socio'}</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            DNI (8 dígitos)
            <input
              type="text"
              maxLength={8}
              value={form.dni}
              onChange={(e) => setForm({ ...form, dni: e.target.value })}
              required
            />
          </label>
          <label>
            Nombres
            <input
              type="text"
              value={form.nombres}
              onChange={(e) => setForm({ ...form, nombres: e.target.value })}
              required
            />
          </label>
          <label>
            Apellidos
            <input
              type="text"
              value={form.apellidos}
              onChange={(e) => setForm({ ...form, apellidos: e.target.value })}
              required
            />
          </label>
          <label>
            Correo Electrónico
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>
          <label>
            Teléfono
            <input
              type="text"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            />
          </label>
          <label>
            Plan de Membresía
            <select
              value={form.membresiaId}
              onChange={(e) => setForm({ ...form, membresiaId: e.target.value })}
            >
              {membresias.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} — S/ {m.precio} ({m.duracion_dias || m.duracionDias} días)
                </option>
              ))}
            </select>
          </label>
          <label>
            Estado
            <select
              value={form.estado}
              onChange={(e) => setForm({ ...form, estado: e.target.value })}
            >
              <option value="ACTIVO">ACTIVO</option>
              <option value="INACTIVO">INACTIVO</option>
            </select>
          </label>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {editId ? 'Guardar Cambios' : 'Registrar Socio'}
            </button>
            {editId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditId(null);
                  setForm(initialForm);
                }}
              >
                Cancelar
              </button>
            )}
          </div>
        </form>

        {mensaje.texto && (
          <div className={mensaje.tipo === 'error' ? 'alert-error' : 'alert-ok'}>
            {mensaje.texto}
          </div>
        )}
      </div>

      <div className="card">
        <div className="card-header-row">
          <h2>Padrón de Socios ({socios.length})</h2>
          <span className="badge-info">Rol activo: {rol}</span>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>DNI</th>
                <th>Nombre Completo</th>
                <th>Membresía</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {socios.map((s) => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td>{s.dni}</td>
                  <td>
                    <strong>{s.nombres} {s.apellidos}</strong>
                    <div className="subtext">{s.email}</div>
                  </td>
                  <td>{s.membresia_nombre || `Plan #${s.membresia_id || s.membresiaId}`}</td>
                  <td>
                    <span className={s.estado === 'ACTIVO' ? 'badge-active' : 'badge-inactive'}>
                      {s.estado}
                    </span>
                  </td>
                  <td className="action-buttons">
                    <button className="btn-sm" onClick={() => handleEdit(s)}>
                      Editar
                    </button>
                    <button
                      className="btn-sm btn-danger"
                      title={rol !== 'ADMIN' ? 'Solo ADMIN puede eliminar (probará 403 RBAC)' : 'Eliminar socio'}
                      onClick={() => handleDelete(s.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
              {socios.length === 0 && (
                <tr>
                  <td colSpan={6} className="empty-cell">No hay socios registrados aún.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}