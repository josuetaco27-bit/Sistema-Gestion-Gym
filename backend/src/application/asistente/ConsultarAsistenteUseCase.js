export class ConsultarAsistenteUseCase {
  constructor(socioRepository, reservaRepository, pagoRepository = null, llmAdapter = null) {
    this.socioRepository = socioRepository;
    this.reservaRepository = reservaRepository;
    this.pagoRepository = pagoRepository;
    this.llmAdapter = llmAdapter;
  }

  async execute({ pregunta, rol, historial = [] }) {
    if (!pregunta || !pregunta.trim()) {
      const err = new Error('La pregunta no puede estar vacía.');
      err.statusCode = 400;
      throw err;
    }

    // 1. Consultar el estado real desde PostgreSQL (Socios, Clases, Reservas y Pagos)
    const [socios, clases, reservas, pagos] = await Promise.all([
      this.socioRepository.listar
        ? this.socioRepository.listar()
        : this.socioRepository.findAll(),
      this.reservaRepository.listarClases
        ? this.reservaRepository.listarClases()
        : this.reservaRepository.findAllClases(),
      this.reservaRepository.listarReservas
        ? this.reservaRepository.listarReservas()
        : this.reservaRepository.findAllReservas(),
      this.pagoRepository ? this.pagoRepository.findAll().catch(() => []) : Promise.resolve([]),
    ]);

    const activos = socios.filter((s) => s.estado === 'ACTIVO').length;
    const inactivos = socios.length - activos;
    const clasesConCupo = clases.filter(
      (c) => (c.cupos_disponibles ?? c.cuposDisponibles ?? c.cupo_maximo ?? 0) > 0
    );

    const totalRecaudado = pagos.reduce((sum, p) => sum + Number(p.monto || 0), 0);
    const pagosTarjeta = pagos.filter((p) => p.metodoPago === 'TARJETA').length;
    const pagosYape = pagos.filter((p) => p.metodoPago === 'YAPE_PLIN').length;
    const pagosEfectivo = pagos.filter((p) => p.metodoPago === 'EFECTIVO').length;

    const contextoGimnasio = `
Datos actuales en vivo de GIOVA COACH (GymSystem):
- Socios: ${socios.length} registrados (${activos} ACTIVOS, ${inactivos} INACTIVOS/SUSPENDIDOS).
- Clases programadas: ${clases.length} (${clasesConCupo.length} con cupos libres).
- Detalle de clases disponibles: ${
      clasesConCupo
        .map(
          (c) =>
            `${c.nombre} (${c.cupos_disponibles ?? c.cuposDisponibles ?? c.cupo_maximo} cupos, horario ${c.horario || 'por definir'}, coach ${c.entrenador || 'asignado'})`
        )
        .join('; ') || 'Ninguna'
    }.
- Reservas confirmadas: ${reservas.length}.
- Facturación y Pasarela de Pagos: ${pagos.length} transacciones aprobadas por un total de S/ ${totalRecaudado.toFixed(2)} (Tarjeta: ${pagosTarjeta}, Yape/Plin: ${pagosYape}, Efectivo: ${pagosEfectivo}).
- Rol del usuario que consulta: ${rol || 'OPERADOR'}.
    `.trim();

    // 2. Delegar al Adapter LLM externo si está configurado (ADR-005)
    if (this.llmAdapter) {
      const respuestaLLM = await this.llmAdapter.generarRespuesta({
        pregunta,
        contextoGimnasio,
        historial,
      });
      if (respuestaLLM) {
        return { respuesta: respuestaLLM, motor: 'Gemini 2.5 Flash + PostgreSQL RAG' };
      }
    }

    // 3. Motor Analítico y Coach Local (Fallback 100% determinista sin fallos)
    const q = pregunta.toLowerCase();
    let respuesta = '';

    if (q.includes('ingreso') || q.includes('pago') || q.includes('recaud') || q.includes('dinero') || q.includes('factura')) {
      respuesta =
        `Reporte Financiero de Pasarela GiovaPay:\n` +
        `• Total recaudado: S/ ${totalRecaudado.toFixed(2)} en ${pagos.length} transacciones aprobadas.\n` +
        `• Desglose por canal: ${pagosTarjeta} con Tarjeta, ${pagosYape} vía Yape/Plin y ${pagosEfectivo} en Efectivo.\n` +
        `• Socios con membresía activa: ${activos} de ${socios.length}.`;
    } else if (q.includes('rutina') || q.includes('entrenamiento') || q.includes('hiit') || q.includes('ejercicio')) {
      respuesta =
        `Plan Express Sugerido — GIOVA COACH (45 min):\n` +
        `• Calentamiento (8 min): Movilidad articular + 3 rondas de jumping jacks y sentadilla aérea.\n` +
        `• Bloque Principal (25 min — 4 rondas): 12 Sentadillas con barra, 10 Press militar, 12 Remo con mancuerna y 30 seg Plancha abdominal.\n` +
        `• Finisher Metabólico (8 min): Tabata 20s trabajo / 10s descanso (Burpees + Mountain Climbers).\n` +
        `• Vuelta a la calma (4 min): Estiramiento de cadena posterior.`;
    } else if (q.includes('socio') || q.includes('activo') || q.includes('miembro')) {
      const tasaRetencion = socios.length ? Math.round((activos / socios.length) * 100) : 0;
      respuesta =
        `Estado de Cartera de Socios:\n` +
        `• Total registrados: ${socios.length} atletas.\n` +
        `• Membresías ACTIVAS: ${activos} (${tasaRetencion}% de tasa activa).\n` +
        `• Pendientes de renovación (INACTIVOS): ${inactivos}.`;
    } else if (q.includes('clase') || q.includes('cupo') || q.includes('entrenador')) {
      if (clasesConCupo.length === 0) {
        respuesta = 'Todas las clases programadas tienen el aforo completo en este momento.';
      } else {
        const detalle = clasesConCupo
          .map(
            (c) =>
              `• ${c.nombre} (${c.horario || 'Horario regular'}) — Coach ${c.entrenador || 'asignado'}: ${c.cupos_disponibles ?? c.cuposDisponibles ?? c.cupo_maximo} cupos libres`
          )
          .join('\n');
        respuesta = `Clases habilitadas con cupos disponibles (${clasesConCupo.length}):\n${detalle}`;
      }
    } else if (q.includes('reserva')) {
      respuesta = `Hay ${reservas.length} reservas confirmadas en PostgreSQL. Solo los socios con pago aprobado y estado ACTIVO pueden reservar cupo.`;
    } else {
      respuesta =
        `Resumen Ejecutivo GIOVA COACH:\n` +
        `• Socios activos: ${activos} de ${socios.length}\n` +
        `• Recaudación total: S/ ${totalRecaudado.toFixed(2)} (${pagos.length} pagos)\n` +
        `• Clases con cupos libres: ${clasesConCupo.length}\n` +
        `• Reservas confirmadas: ${reservas.length}\n\n` +
        `Puedes pedirme reportes de ingresos, cupos disponibles, estado de socios o una rutina de entrenamiento.`;
    }

    return { respuesta, motor: 'Motor Analítico Contextual + PostgreSQL' };
  }
}