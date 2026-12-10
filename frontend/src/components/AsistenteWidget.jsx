import { useState, useRef, useEffect } from 'react';
import { api } from '../services/api';

const MENSAJE_INICIAL = {
  autor: 'ia',
  texto:
    'Hola, soy el Asistente IA de GIOVA COACH. Puedo darte reportes de recaudación, cupos de clases, socios activos o diseñar una rutina.',
  motor: 'PostgreSQL Context Ready',
};

export default function AsistenteWidget() {
  const [abierto, setAbierto] = useState(false);
  const [pregunta, setPregunta] = useState('');
  const [mensajes, setMensajes] = useState([MENSAJE_INICIAL]);
  const [cargando, setCargando] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (abierto) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [mensajes, cargando, abierto]);

  const enviarConsulta = async (textoConsulta) => {
    const q = (textoConsulta ?? pregunta).trim();
    if (!q || cargando) return;

    const nuevoHistorial = [...mensajes, { autor: 'user', texto: q }];
    setMensajes(nuevoHistorial);
    setPregunta('');
    setCargando(true);

    try {
      const data = await api.consultarAsistente(q, nuevoHistorial);
      setMensajes((prev) => [
        ...prev,
        { autor: 'ia', texto: data.respuesta, motor: data.motor },
      ]);
    } catch (err) {
      setMensajes((prev) => [
        ...prev,
        { autor: 'ia', texto: `Error al consultar: ${err.message}` },
      ]);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={{ position: 'fixed', bottom: '20px', right: '20px', zIndex: 1000 }}>
      {abierto && (
        <div
          style={{
            width: '380px',
            maxWidth: 'calc(100vw - 32px)',
            background: '#0f172a',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            borderRadius: '16px',
            boxShadow: '0 24px 38px -8px rgba(0, 0, 0, 0.65)',
            marginBottom: '12px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              background: 'linear-gradient(90deg, #1d4ed8, #0284c7)',
              padding: '0.85rem 1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              color: 'white',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>🤖 GIOVA COACH AI</div>
              <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>
                Conectado a PostgreSQL en vivo
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                title="Limpiar conversación"
                onClick={() => setMensajes([MENSAJE_INICIAL])}
                style={{
                  background: 'rgba(255,255,255,0.18)',
                  border: 'none',
                  color: 'white',
                  borderRadius: '6px',
                  padding: '0.25rem 0.5rem',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  cursor: 'pointer',
                  fontSize: '1rem',
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <div
            style={{
              height: '285px',
              overflowY: 'auto',
              padding: '0.95rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.7rem',
            }}
          >
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.autor === 'user' ? 'flex-end' : 'flex-start',
                  background:
                    m.autor === 'user'
                      ? 'linear-gradient(135deg, #2563eb, #3b82f6)'
                      : '#1e293b',
                  border:
                    m.autor === 'user'
                      ? 'none'
                      : '1px solid rgba(148, 163, 184, 0.2)',
                  color: '#f8fafc',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '12px',
                  fontSize: '0.84rem',
                  lineHeight: 1.45,
                  maxWidth: '88%',
                  whiteSpace: 'pre-line',
                }}
              >
                <div>{m.texto}</div>
                {m.autor === 'ia' && m.motor && (
                  <div
                    style={{
                      marginTop: '0.4rem',
                      paddingTop: '0.3rem',
                      borderTop: '1px solid rgba(148, 163, 184, 0.15)',
                      fontSize: '0.68rem',
                      color: '#38bdf8',
                    }}
                  >
                    ⚡ {m.motor}
                  </div>
                )}
              </div>
            ))}
            {cargando && (
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>
                Consultando métricas en PostgreSQL...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          <div
            style={{
              padding: '0 0.9rem 0.6rem',
              display: 'flex',
              gap: '0.4rem',
              flexWrap: 'wrap',
            }}
          >
            {[
              { label: '💰 Ingresos hoy', q: '¿Cuánto hemos recaudado en pagos?' },
              { label: '📅 Cupos libres', q: '¿Qué clases tienen cupos disponibles?' },
              { label: '👥 Socios activos', q: '¿Cuántos socios activos hay?' },
              { label: '🏋️ Rutina HIIT', q: 'Dame una rutina HIIT de 45 minutos' },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                className="btn-sm"
                onClick={() => enviarConsulta(chip.q)}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarConsulta();
            }}
            style={{
              display: 'flex',
              gap: '0.45rem',
              padding: '0.75rem',
              borderTop: '1px solid rgba(148, 163, 184, 0.2)',
              background: '#0b1120',
            }}
          >
            <input
              type="text"
              placeholder="Pregunta sobre ingresos, socios o rutinas..."
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              style={{ flex: 1, fontSize: '0.84rem' }}
            />
            <button
              type="submit"
              className="btn-primary"
              style={{ flex: 'none', padding: '0.5rem 0.95rem' }}
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setAbierto(!abierto)}
        style={{
          background: 'linear-gradient(90deg, #2563eb, #0ea5e9)',
          color: 'white',
          border: 'none',
          borderRadius: '999px',
          padding: '0.8rem 1.25rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 10px 20px -3px rgba(2, 132, 199, 0.5)',
        }}
      >
        {abierto ? '✕ Cerrar Asistente' : '🤖 Asistente IA'}
      </button>
    </div>
  );
}