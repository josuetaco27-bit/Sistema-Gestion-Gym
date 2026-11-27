import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function ClasesReservasModule() {
  const [clases, setClases] = useState([]);
  const [socios, setSocios] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [nuevaClase, setNuevaClase] = useState({
    nombre: '',
    entrenador: '',
    fechaHora: '2026-11-30T19:00',
    cupoMaximo: 15,
  });
  const [nuevaReserva, setNuevaReserva] = useState({ socioId: '', claseId: '' });
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  const normalizarLista = (res) => {
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.data)) return res.data;
    if (res && Array.isArray(res.reservas)) return res.reservas;
    if (res && Array.isArray(res.clases)) return res.clases;
    if (res && Array.isArray(res.socios)) return res.socios;
    return [];
  };

  const cargarTodo = async () => {
    try {
      const [resClases, resSocios, resReservas] = await Promise.all([
        api.getClases(),
        api.getSocios(),
        api.getReservas(),
      ]);

      const listaClases = normalizarLista(resClases);
      const listaSocios = normalizarLista(resSocios);
      const listaReservas = normalizarLista(resReservas);

      setClases(listaClases);
      setSocios(listaSocios);
      setReservas(listaReservas);

      if (listaSocios.length > 0 && !nuevaReserva.socioId) {
        setNuevaReserva((prev) => ({ ...prev, socioId: listaSocios[0].id }));
      }
      if (listaClases.length > 0 && !nuevaReserva.claseId) {
        setNuevaReserva((prev) => ({ ...prev, claseId: listaClases[0].id }));
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const handleCrearClase = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: '', texto: '' });
    try {
      const fechaIso = new Date(nuevaClase.fechaHora).toISOString();
      await api.createClase({
        nombre: nuevaClase.nombre,
        entrenador: nuevaClase.entrenador,
        horario: fechaIso,
        fechaHora: fechaIso,
        cupoMaximo: Number(nuevaClase.cupoMaximo),
      });
      setNuevaClase({
        nombre: '',
        entrenador: '',
        fechaHora: '2026-11-30T19:00',
        cupoMaximo: 15,
      });
      setMensaje({ tipo: 'ok', texto: 'Clase creada correctamente' });
      await cargarTodo();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const handleReservar = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: '', texto: '' });
    try {
      await api.reservarCupo({
        socioId: Number(nuevaReserva.socioId),
        claseId: Number(nuevaReserva.claseId),
      });
      setMensaje({ tipo: 'ok', texto: 'Cupo reservado con éxito (Transacción confirmada)' });
      await cargarTodo();
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    }
  };

  const formatearFecha = (valor) => {
    if (!valor) return '-';
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? valor : fecha.toLocaleString();
  };

  const obtenerNombreSocio = (reserva) => {
    if (reserva.socio_nombre) return reserva.socio_nombre;
    const idBuscado = Number(reserva.socio_id ?? reserva.socioId);
    const encontrado = socios.find((s) => Number(s.id) === idBuscado);
    return encontrado
      ? `${encontrado.nombres} ${encontrado.apellidos}`
      : `Socio #${idBuscado}`;
  };

  const obtenerNombreClase = (reserva) => {
    if (reserva.clase_nombre) return reserva.clase_nombre;
    const idBuscado = Number(reserva.clase_id ?? reserva.claseId);
    const encontrada = clases.find((c) => Number(c.id) === idBuscado);
    return encontrada ? encontrada.nombre : `Clase #${idBuscado}`;
  };

  return (
    <div className="module-grid">
      <div className="stack-col">
        <div className="card">
          <h2>Programar Clase Grupal</h2>
          <form onSubmit={handleCrearClase} className="form-grid">
            <label>
              Nombre de Clase
              <input
                type="text"
                placeholder="Ej. Futbol Personalizado"
                value={nuevaClase.nombre}
                onChange={(e) => setNuevaClase({ ...nuevaClase, nombre: e.target.value })}
                required
              />
            </label>
            <label>
              Entrenador
              <input
                type="text"
                placeholder="Ej. Giovani Galvez"
                value={nuevaClase.entrenador}
                onChange={(e) => setNuevaClase({ ...nuevaClase, entrenador: e.target.value })}
                required
              />
            </label>
            <label>
              Fecha y Hora
              <input
                type="datetime-local"
                value={nuevaClase.fechaHora}
                onChange={(e) => setNuevaClase({ ...nuevaClase, fechaHora: e.target.value })}
                required
              />
            </label>
            <label>
              Cupo Máximo
              <input
                type="number"
                min={1}
                max={100}
                value={nuevaClase.cupoMaximo}
                onChange={(e) => setNuevaClase({ ...nuevaClase, cupoMaximo: e.target.value })}
                required
              />
            </label>
            <button type="submit" className="btn-primary">Crear Clase</button>
          </form>
        </div>

        <div className="card">
          <h2>Reservar Cupo a Socio</h2>
          <form onSubmit={handleReservar} className="form-grid">
            <label>
              Seleccionar Socio
              <select
                value={nuevaReserva.socioId}
                onChange={(e) => setNuevaReserva({ ...nuevaReserva, socioId: e.target.value })}
                required
              >
                <option value="">-- Seleccione Socio --</option>
                {socios.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombres} {s.apellidos} ({s.dni}) — [{s.estado}]
                  </option>
                ))}
              </select>
            </label>
            <label>
              Seleccionar Clase
              <select
                value={nuevaReserva.claseId}
                onChange={(e) => setNuevaReserva({ ...nuevaReserva, claseId: e.target.value })}
                required
              >
                <option value="">-- Seleccione Clase --</option>
                {clases.map((c) => {
                  const disp = c.cupos_disponibles ?? c.cuposDisponibles ?? c.cupo_maximo;
                  const fechaTexto = formatearFecha(c.fecha_hora || c.fechaHora || c.horario);
                  return (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({fechaTexto}) — Cupos: {disp}
                    </option>
                  );
                })}
              </select>
            </label>
            <button type="submit" className="btn-primary">Confirmar Reserva</button>
          </form>

          {mensaje.texto && (
            <div className={mensaje.tipo === 'error' ? 'alert-error' : 'alert-ok'}>
              {mensaje.texto}
            </div>
          )}
        </div>
      </div>

      <div className="stack-col">
        <div className="card">
          <h2>Clases Disponibles ({clases.length})</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Clase</th>
                  <th>Entrenador</th>
                  <th>Fecha y Hora</th>
                  <th>Cupos</th>
                </tr>
              </thead>
              <tbody>
                {clases.map((c) => {
                  const max = c.cupo_maximo ?? c.cupoMaximo;
                  const disp = c.cupos_disponibles ?? c.cuposDisponibles ?? max;
                  const fechaTexto = formatearFecha(c.fecha_hora || c.fechaHora || c.horario);
                  return (
                    <tr key={c.id}>
                      <td><strong>{c.nombre}</strong></td>
                      <td>{c.entrenador || c.instructor}</td>
                      <td>{fechaTexto}</td>
                      <td>
                        <span className={disp > 0 ? 'badge-active' : 'badge-inactive'}>
                          {disp} / {max}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {clases.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty-cell">No hay clases registradas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2>Historial de Reservas ({reservas.length})</h2>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Socio</th>
                  <th>Clase</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {reservas.map((r) => (
                  <tr key={r.id}>
                    <td>#{r.id}</td>
                    <td><strong>{obtenerNombreSocio(r)}</strong></td>
                    <td>{obtenerNombreClase(r)}</td>
                    <td><span className="badge-active">{r.estado || 'CONFIRMADA'}</span></td>
                  </tr>
                ))}
                {reservas.length === 0 && (
                  <tr>
                    <td colSpan={4} className="empty-cell">Aún no hay reservas registradas.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}