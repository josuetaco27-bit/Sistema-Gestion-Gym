/**
 * Patrón Adapter (ADR-005):
 * Desacopla el caso de uso del asistente frente a proveedores LLM externos (Gemini / OpenAI).
 */
export class AsistenteLLMAdapter {
  constructor(apiKey = process.env.GEMINI_API_KEY) {
    this.apiKey = apiKey;
  }

  async generarRespuesta({ pregunta, contextoGimnasio, historial = [] }) {
    if (!this.apiKey) return null;

    const historialTexto = historial
      .slice(-4)
      .map((m) => `${m.autor === 'user' ? 'Usuario' : 'Asistente'}: ${m.texto}`)
      .join('\n');

    const promptSistema = `Eres el Asistente IA Ejecutivo y Coach Deportivo de GIOVA COACH (GymSystem).
Responde de forma clara, estructurada con viñetas breves y profesional en español.
Usa exclusivamente los datos reales del gimnasio cuando te pregunten por métricas, socios, clases, reservas o ingresos:

${contextoGimnasio}

${historialTexto ? `Contexto reciente de la conversación:\n${historialTexto}\n` : ''}Consulta actual: ${pregunta}`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: promptSistema }] }],
          }),
        }
      );

      if (!response.ok) return null;
      const data = await response.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (_) {
      return null;
    }
  }
}