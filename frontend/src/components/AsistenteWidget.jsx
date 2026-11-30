import { useState } from 'react';
import { api } from '../services/api';

export default function AsistenteWidget() {
  const [abierto, setAbierto] = useState(false);
  const [pregunta, setPregunta] = useState('');
  const [mensajes, setMensajes] = useState([
    {
      autor: 'ia',
      texto: 'Hola, soy el Asistente IA de GymSystem. Pregúntame por cupos de clases, socios activos o estado de reservas.',
    },
  ]);
  const [cargando, setCargando] = useState(false);

  const enviarConsulta = async (textoConsulta) => {
    const q = (textoConsulta ?? pregunta).trim();
    if (!q || cargando) return;

    setMensajes((prev) => [...prev, { autor: 'user', texto: q }]);
    setPregunta('');
    setCargando(true);

    try {
      const data = await api.consultarAsistente(q);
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
            width: '350px',
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '12px',
            boxShadow: '0 20px 25px -5px rgba(0,0,0,0.5)',
            marginBottom: '12px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              background: '#2563eb',
              padding: '0.8rem 1rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontWeight: 600,
              color: 'white',
            }}
          >
            <span>🤖 Asistente IA GymSystem</span>
            <button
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

          <div
            style={{
              height: '260px',
              overflowY: 'auto',
              padding: '0.9rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            {mensajes.map((m, idx) => (
              <div
                key={idx}
                style={{
                  alignSelf: m.autor === 'user' ? 'flex-end' : 'flex-start',
                  background: m.autor === 'user' ? '#3b82f6' : '#0f172a',
                  color: '#f8fafc',
                  padding: '0.6rem 0.8rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  maxWidth: '88%',
                  whiteSpace: 'pre-line',
                }}
              >
                {m.texto}
              </div>
            ))}
            {cargando && (
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                Analizando datos del gimnasio...
              </div>
            )}
          </div>

          <div
            style={{
              padding: '0 0.9rem 0.5rem',
              display: 'flex',
              gap: '0.4rem',
              flexWrap: 'wrap',
            }}
          >
            <button
              type="button"
              className="btn-sm"
              onClick={() => enviarConsulta('¿Qué clases tienen cupos?')}
            >
              Cupos libres
            </button>
            <button
              type="button"
              className="btn-sm"
              onClick={() => enviarConsulta('¿Cuántos socios activos hay?')}
            >
              Socios activos
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              enviarConsulta();
            }}
            style={{
              display: 'flex',
              gap: '0.4rem',
              padding: '0.75rem',
              borderTop: '1px solid #334155',
            }}
          >
            <input
              type="text"
              placeholder="Escribe tu consulta..."
              value={pregunta}
              onChange={(e) => setPregunta(e.target.value)}
              style={{ flex: 1, fontSize: '0.85rem' }}
            />
            <button
              type="submit"
              className="btn-primary"
              style={{ flex: 'none', padding: '0.5rem 0.9rem' }}
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        onClick={() => setAbierto(!abierto)}
        style={{
          background: '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: '999px',
          padding: '0.8rem 1.2rem',
          fontWeight: 600,
          cursor: 'pointer',
          boxShadow: '0 10px 15px -3px rgba(0,0,0,0.4)',
        }}
      >
        {abierto ? 'Cerrar Asistente' : '🤖 Asistente IA'}
      </button>
    </div>
  );
}