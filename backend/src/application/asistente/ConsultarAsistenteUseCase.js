export class ConsultarAsistenteUseCase {
  constructor(socioRepository, reservaRepository) {
    this.socioRepository = socioRepository;
    this.reservaRepository = reservaRepository;
  }

  async execute({ pregunta, rol }) {
    if (!pregunta || !pregunta.trim()) {
      const err = new Error('La pregunta no puede estar vacía.');
      err.statusCode = 400;
      throw err;
    }

    // 1. Consultar el estado real desde PostgreSQL
    const socios = this.socioRepository.listar
      ? await this.socioRepository.listar()
      : await this.socioRepository.findAll();

    const clases = this.reservaRepository.listarClases
      ? await this.reservaRepository.listarClases()
      : await this.reservaRepository.findAllClases();

    const reservas = this.reservaRepository.listarReservas
      ? await this.reservaRepository.listarReservas()
      : await this.reservaRepository.findAllReservas();

    const activos = socios.filter((s) => s.estado === 'ACTIVO').length;
    const inactivos = socios.length - activos;
    const clasesConCupo = clases.filter(
      (c) => (c.cupos_disponibles ?? c.cuposDisponibles ?? c.cupo_maximo ?? 0) > 0
    );

    const contextoGimnasio = `
      Datos actuales de GymSystem:
      - Total de socios: ${socios.length} (Activos: ${activos}, Inactivos: ${inactivos}).
      - Total de clases programadas: ${clases.length}.
      - Clases con cupos disponibles: ${
        clasesConCupo
          .map(
            (c) =>
              `${c.nombre} (${c.cupos_disponibles ?? c.cupo_maximo} cupos, entrenador ${c.entrenador || 'asignado'})`
          )
          .join('; ') || 'Ninguna'
      }.
      - Total de reservas registradas: ${reservas.length}.
      - Rol del usuario que consulta: ${rol}.
    `.trim();

    // 2. Modo LLM Real (si defines GEMINI_API_KEY en tu entorno)
    if (process.env.GEMINI_API_KEY) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `Eres el Asistente IA oficial de GymSystem. Responde de forma breve, clara y profesional usando exclusivamente estos datos:\n${contextoGimnasio}\n\nPregunta del usuario: ${pregunta}`,
                    },
                  ],
                },
              ],
            }),
          }
        );
        const data = await response.json();
        const textoIA = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textoIA) {
          return { respuesta: textoIA, motor: 'Gemini LLM + Contexto PostgreSQL' };
        }
      } catch (_) {
        // Fallback automático al motor local si no hay API Key o conexión
      }
    }

    // 3. Motor Inteligente Local Contextual (100% confiable para demos y pruebas)
    const q = pregunta.toLowerCase();
    let respuesta = '';

    if (q.includes('socio') || q.includes('activo') || q.includes('miembro')) {
      respuesta = `Actualmente GymSystem registra ${socios.length} socios en total: ${activos} con membresía ACTIVA y ${inactivos} en estado INACTIVO.`;
    } else if (q.includes('clase') || q.includes('cupo') || q.includes('entrenador')) {
      if (clasesConCupo.length === 0) {
        respuesta = 'No hay clases con cupos disponibles en este momento.';
      } else {
        const detalle = clasesConCupo
          .map(
            (c) =>
              `• ${c.nombre} con ${c.entrenador || 'instructor'} (${c.cupos_disponibles ?? c.cupo_maximo} cupos libres)`
          )
          .join('\n');
        respuesta = `Tenemos ${clasesConCupo.length} clases con cupos disponibles:\n${detalle}`;
      }
    } else if (q.includes('reserva')) {
      respuesta = `Se han procesado ${reservas.length} reservas confirmadas en el sistema. Recuerda que solo los socios en estado ACTIVO pueden reservar cupos.`;
    } else {
      respuesta = `Resumen operativo de GymSystem:\n• Socios activos: ${activos} de ${socios.length}\n• Clases con cupos libres: ${clasesConCupo.length}\n• Reservas confirmadas: ${reservas.length}\n\nPuedes preguntarme por disponibilidad de clases, estado de socios o historial de reservas.`;
    }

    return { respuesta, motor: 'Motor Contextual GymSystem AI' };
  }
}