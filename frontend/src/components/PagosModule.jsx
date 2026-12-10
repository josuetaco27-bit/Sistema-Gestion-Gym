import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function PagosModule({ onPagoExitoso }) {
  const [socios, setSocios] = useState([]);
  const [membresias, setMembresias] = useState([]);
  const [pagos, setPagos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState('');
  const [comprobante, setComprobante] = useState(null);

  // Estado del Checkout
  const [socioId, setSocioId] = useState('');
  const [membresiaId, setMembresiaId] = useState('');
  const [metodoPago, setMetodoPago] = useState('TARJETA');

  // Datos de Tarjeta
  const [numeroTarjeta, setNumeroTarjeta] = useState('');
  const [titular, setTitular] = useState('');
  const [expiracion, setExpiracion] = useState('');
  const [cvv, setCvv] = useState('');

  // Datos Yape/Plin
  const [codigoAprobacion, setCodigoAprobacion] = useState('');

  const cargarDatos = async () => {
    setLoading(true);
    try {
      const [sociosData, membresiasData, pagosData] = await Promise.all([
        api.getSocios(),
        api.getMembresias(),
        api.getPagos().catch(() => []),
      ]);
      setSocios(sociosData);
      setMembresias(membresiasData);
      setPagos(pagosData);
      if (sociosData.length && !socioId) setSocioId(String(sociosData[0].id));
      if (membresiasData.length && !membresiaId) setMembresiaId(String(membresiasData[0].id));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const planSeleccionado = membresias.find((m) => String(m.id) === String(membresiaId));
  const totalIngresos = pagos.reduce((acc, p) => acc + Number(p.monto || 0), 0);

  const formatearTarjeta = (valor) => {
    const soloDigitos = valor.replace(/\D/g, '').slice(0, 16);
    return soloDigitos.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const handlePagar = async (e) => {
    e.preventDefault();
    setError('');
    setComprobante(null);
    setProcesando(true);

    try {
      const datosPago =
        metodoPago === 'TARJETA'
          ? { numeroTarjeta, titular, expiracion, cvv }
          : metodoPago === 'YAPE_PLIN'
          ? { codigoAprobacion }
          : {};

      const res = await api.procesarPago({
        socioId: Number(socioId),
        membresiaId: Number(membresiaId),
        metodoPago,
        datosPago,
      });

      setComprobante(res);
      setNumeroTarjeta('');
      setTitular('');
      setExpiracion('');
      setCvv('');
      setCodigoAprobacion('');

      await cargarDatos();
      if (onPagoExitoso) onPagoExitoso();
    } catch (err) {
      setError(err.message);
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Encabezado del Módulo + Resumen de Recaudación */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '1rem',
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(148, 163, 184, 0.2)',
          borderRadius: '14px',
          padding: '1.25rem 1.5rem',
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>
            Pasarela de Pagos & Facturación <span style={{ color: '#22c55e', fontSize: '0.85rem' }}>● GiovaPay Adapter (ADR-004)</span>
          </h2>
          <p style={{ margin: '0.3rem 0 0', opacity: 0.75, fontSize: '0.9rem' }}>
            Cobro seguro de membresías con activación automática de estado ACTIVO en PostgreSQL.
          </p>
        </div>

        <div
          style={{
            background: 'rgba(34, 197, 94, 0.12)',
            border: '1px solid rgba(34, 197, 94, 0.35)',
            borderRadius: '10px',
            padding: '0.65rem 1.1rem',
            textAlign: 'right',
          }}
        >
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', opacity: 0.8 }}>Total Recaudado</div>
          <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#4ade80' }}>
            S/ {totalIngresos.toFixed(2)}
          </div>
        </div>
      </div>

      {/* Contenedor Principal: Checkout (Izquierda) + Historial (Derecha) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '1.5rem',
          alignItems: 'start',
        }}
      >
        {/* PANEL DE CHECKOUT */}
        <form
          onSubmit={handlePagar}
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            borderRadius: '14px',
            padding: '1.5rem',
            display: 'grid',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>Checkout de Membresía</h3>
            <span
              style={{
                fontSize: '0.75rem',
                background: 'rgba(59, 130, 246, 0.2)',
                color: '#93c5fd',
                padding: '0.25rem 0.6rem',
                borderRadius: '999px',
              }}
            >
              TLS / Sandbox
            </span>
          </div>

          {error && (
            <div
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.45)',
                color: '#fca5a5',
                padding: '0.75rem',
                borderRadius: '8px',
                fontSize: '0.88rem',
              }}
            >
              ⚠️ {error}
            </div>
          )}

          {comprobante && (
            <div
              style={{
                background: 'rgba(34, 197, 94, 0.14)',
                border: '1px solid rgba(34, 197, 94, 0.45)',
                color: '#bbf7d0',
                padding: '0.9rem',
                borderRadius: '10px',
                fontSize: '0.88rem',
                display: 'grid',
                gap: '0.3rem',
              }}
            >
              <strong>✅ Pago Aprobado — Membresía Activada</strong>
              <span>Ref. Pasarela: <code>{comprobante.referenciaPasarela}</code></span>
              <span>Socio: {comprobante.socioNombre} | Plan: {comprobante.membresiaNombre}</span>
              <span>Monto cobrado: <strong>S/ {Number(comprobante.monto).toFixed(2)}</strong> ({comprobante.metodoPago})</span>
            </div>
          )}

          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.88rem' }}>
            <span>Seleccionar Socio / Atleta</span>
            <select
              value={socioId}
              onChange={(e) => setSocioId(e.target.value)}
              required
              style={{
                padding: '0.65rem',
                borderRadius: '8px',
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid rgba(148, 163, 184, 0.35)',
              }}
            >
              {socios.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombres} {s.apellidos} (DNI: {s.dni}) — {s.estado}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'grid', gap: '0.35rem', fontSize: '0.88rem' }}>
            <span>Plan de Membresía a Pagar</span>
            <select
              value={membresiaId}
              onChange={(e) => setMembresiaId(e.target.value)}
              required
              style={{
                padding: '0.65rem',
                borderRadius: '8px',
                background: '#0f172a',
                color: '#f8fafc',
                border: '1px solid rgba(148, 163, 184, 0.35)',
              }}
            >
              {membresias.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre} — S/ {Number(m.precio).toFixed(2)} ({m.duracionDias} días)
                </option>
              ))}
            </select>
          </label>

          {/* Selector de Método de Pago */}
          <div style={{ display: 'grid', gap: '0.4rem', fontSize: '0.88rem' }}>
            <span>Método de Pago</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
              {[
                { id: 'TARJETA', label: '💳 Tarjeta' },
                { id: 'YAPE_PLIN', label: '📱 Yape / Plin' },
                { id: 'EFECTIVO', label: '💵 Efectivo' },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMetodoPago(m.id)}
                  style={{
                    padding: '0.6rem',
                    borderRadius: '8px',
                    border:
                      metodoPago === m.id
                        ? '1px solid #38bdf8'
                        : '1px solid rgba(148, 163, 184, 0.25)',
                    background:
                      metodoPago === m.id ? 'rgba(56, 189, 248, 0.18)' : 'rgba(15, 23, 42, 0.6)',
                    color: '#f8fafc',
                    fontWeight: metodoPago === m.id ? 600 : 400,
                    cursor: 'pointer',
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Campos dinámicos según método */}
          {metodoPago === 'TARJETA' && (
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {/* Vista previa de tarjeta virtual */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 60%, #1d4ed8 100%)',
                  borderRadius: '12px',
                  padding: '1rem 1.2rem',
                  border: '1px solid rgba(255,255,255,0.15)',
                  display: 'grid',
                  gap: '0.85rem',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', opacity: 0.85 }}>
                  <span>GIOVAPAY CORPORATE</span>
                  <span>VISA / MASTERCARD</span>
                </div>
                <div style={{ fontSize: '1.1rem', letterSpacing: '2px', fontFamily: 'monospace' }}>
                  {numeroTarjeta || '•••• •••• •••• ••••'}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', opacity: 0.9 }}>
                  <span>{(titular || 'NOMBRE DEL TITULAR').toUpperCase()}</span>
                  <span>{expiracion || 'MM/AA'}</span>
                </div>
              </div>

              <input
                type="text"
                placeholder="Número de tarjeta (16 dígitos — termina en 0000 simula rechazo)"
                value={numeroTarjeta}
                onChange={(e) => setNumeroTarjeta(formatearTarjeta(e.target.value))}
                required
                style={{
                  padding: '0.65rem',
                  borderRadius: '8px',
                  background: '#0f172a',
                  color: '#f8fafc',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                }}
              />
              <input
                type="text"
                placeholder="Titular de la tarjeta"
                value={titular}
                onChange={(e) => setTitular(e.target.value)}
                required
                style={{
                  padding: '0.65rem',
                  borderRadius: '8px',
                  background: '#0f172a',
                  color: '#f8fafc',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                <input
                  type="text"
                  placeholder="Exp (MM/AA)"
                  maxLength={5}
                  value={expiracion}
                  onChange={(e) => setExpiracion(e.target.value)}
                  required
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    background: '#0f172a',
                    color: '#f8fafc',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                  }}
                />
                <input
                  type="password"
                  placeholder="CVV"
                  maxLength={4}
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                  required
                  style={{
                    padding: '0.65rem',
                    borderRadius: '8px',
                    background: '#0f172a',
                    color: '#f8fafc',
                    border: '1px solid rgba(148, 163, 184, 0.35)',
                  }}
                />
              </div>
            </div>
          )}

          {metodoPago === 'YAPE_PLIN' && (
            <div
              style={{
                background: 'rgba(139, 92, 246, 0.12)',
                border: '1px solid rgba(139, 92, 246, 0.35)',
                borderRadius: '10px',
                padding: '0.9rem',
                display: 'grid',
                gap: '0.65rem',
              }}
            >
              <div style={{ fontSize: '0.85rem' }}>
                Escanea el QR oficial de <strong>GIOVA COACH (987 654 321)</strong> e ingresa el código de aprobación de 6 dígitos:
              </div>
              <input
                type="text"
                placeholder="Código de aprobación (6 dígitos, ej. 482910)"
                maxLength={6}
                value={codigoAprobacion}
                onChange={(e) => setCodigoAprobacion(e.target.value.replace(/\D/g, ''))}
                required
                style={{
                  padding: '0.65rem',
                  borderRadius: '8px',
                  background: '#0f172a',
                  color: '#f8fafc',
                  border: '1px solid rgba(148, 163, 184, 0.35)',
                }}
              />
            </div>
          )}

          {metodoPago === 'EFECTIVO' && (
            <div
              style={{
                background: 'rgba(148, 163, 184, 0.1)',
                borderRadius: '8px',
                padding: '0.75rem',
                fontSize: '0.85rem',
                opacity: 0.9,
              }}
            >
              Registro de cobro presencial en recepción con emisión inmediata de comprobante.
            </div>
          )}

          {/* Resumen de Total y Botón de Cobro */}
          <div
            style={{
              borderTop: '1px solid rgba(148, 163, 184, 0.2)',
              paddingTop: '0.85rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span>Total a Pagar:</span>
            <strong style={{ fontSize: '1.3rem', color: '#38bdf8' }}>
              S/ {planSeleccionado ? Number(planSeleccionado.precio).toFixed(2) : '0.00'}
            </strong>
          </div>

          <button
            type="submit"
            disabled={procesando || !socioId || !membresiaId}
            style={{
              padding: '0.8rem',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(90deg, #2563eb, #0ea5e9)',
              color: '#fff',
              fontWeight: 700,
              fontSize: '0.95rem',
              cursor: procesando ? 'wait' : 'pointer',
            }}
          >
            {procesando ? 'Procesando en Pasarela...' : 'Procesar Pago y Activar Membresía'}
          </button>
        </form>

        {/* HISTORIAL DE TRANSACCIONES */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(148, 163, 184, 0.22)',
            borderRadius: '14px',
            padding: '1.5rem',
            overflowX: 'auto',
          }}
        >
          <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem' }}>
            Historial de Transacciones ({pagos.length})
          </h3>

          {loading ? (
            <p style={{ opacity: 0.7 }}>Cargando transacciones...</p>
          ) : pagos.length === 0 ? (
            <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>
              Aún no hay cobros registrados. Realiza el primer pago desde el formulario de Checkout.
            </p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.25)', textAlign: 'left' }}>
                  <th style={{ padding: '0.6rem 0.4rem' }}>Referencia</th>
                  <th style={{ padding: '0.6rem 0.4rem' }}>Socio</th>
                  <th style={{ padding: '0.6rem 0.4rem' }}>Plan</th>
                  <th style={{ padding: '0.6rem 0.4rem' }}>Método</th>
                  <th style={{ padding: '0.6rem 0.4rem' }}>Monto</th>
                  <th style={{ padding: '0.6rem 0.4rem' }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {pagos.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.12)' }}>
                    <td style={{ padding: '0.65rem 0.4rem', fontFamily: 'monospace', fontSize: '0.78rem' }}>
                      {p.referenciaPasarela}
                    </td>
                    <td style={{ padding: '0.65rem 0.4rem' }}>{p.socioNombre}</td>
                    <td style={{ padding: '0.65rem 0.4rem' }}>{p.membresiaNombre}</td>
                    <td style={{ padding: '0.65rem 0.4rem' }}>
                      {p.metodoPago} {p.ultimosDigitos ? `(••${p.ultimosDigitos})` : ''}
                    </td>
                    <td style={{ padding: '0.65rem 0.4rem', fontWeight: 600 }}>
                      S/ {Number(p.monto).toFixed(2)}
                    </td>
                    <td style={{ padding: '0.65rem 0.4rem' }}>
                      <span
                        style={{
                          background: 'rgba(34, 197, 94, 0.18)',
                          color: '#4ade80',
                          padding: '0.2rem 0.55rem',
                          borderRadius: '999px',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                        }}
                      >
                        {p.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}