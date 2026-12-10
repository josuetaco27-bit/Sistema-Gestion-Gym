import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';

// Infrastructure
import { PostgresSocioRepository } from './infrastructure/repositories/PostgresSocioRepository.js';
import { PostgresReservaRepository } from './infrastructure/repositories/PostgresReservaRepository.js';
import { PostgresPagoRepository } from './infrastructure/repositories/PostgresPagoRepository.js';
import { PasarelaPagoAdapter } from './infrastructure/adapters/PasarelaPagoAdapter.js';
import { AsistenteLLMAdapter } from './infrastructure/adapters/AsistenteLLMAdapter.js';

// Application Use Cases
import { ListarSociosUseCase } from './application/socios/ListarSociosUseCase.js';
import { ObtenerSocioUseCase } from './application/socios/ObtenerSocioUseCase.js';
import { RegistrarSocioUseCase } from './application/socios/RegistrarSocioUseCase.js';
import { ActualizarSocioUseCase } from './application/socios/ActualizarSocioUseCase.js';
import { EliminarSocioUseCase } from './application/socios/EliminarSocioUseCase.js';
import { ListarClasesUseCase } from './application/reservas/ListarClasesUseCase.js';
import { CrearClaseUseCase } from './application/reservas/CrearClaseUseCase.js';
import { ListarReservasUseCase } from './application/reservas/ListarReservasUseCase.js';
import { ReservarCupoUseCase } from './application/reservas/ReservarCupoUseCase.js';
import { ConsultarAsistenteUseCase } from './application/asistente/ConsultarAsistenteUseCase.js';
import { ProcesarPagoUseCase } from './application/pagos/ProcesarPagoUseCase.js';

// Interfaces
import { SocioController } from './interfaces/controllers/SocioController.js';
import { ReservaController } from './interfaces/controllers/ReservaController.js';
import { PagoController } from './interfaces/controllers/PagoController.js';
import { createSocioRouter } from './interfaces/routes/socio.routes.js';
import { createReservaRouter } from './interfaces/routes/reserva.routes.js';
import { createAuthRouter } from './interfaces/routes/auth.routes.js';
import { createAsistenteRouter } from './interfaces/routes/asistente.routes.js';
import { createPagoRouter } from './interfaces/routes/pago.routes.js';
import { cacheMiddleware } from './interfaces/middlewares/cache.middleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Cargar contrato OpenAPI (SDD)
const swaggerDocument = YAML.load(path.join(__dirname, '../docs/openapi.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Inyección de dependencias (Clean Architecture)
const socioRepository = new PostgresSocioRepository();
const reservaRepository = new PostgresReservaRepository();
const pagoRepository = new PostgresPagoRepository();
const pasarelaAdapter = new PasarelaPagoAdapter('GiovaPay-Sandbox');

const socioController = new SocioController({
  listarSociosUseCase: new ListarSociosUseCase(socioRepository),
  obtenerSocioUseCase: new ObtenerSocioUseCase(socioRepository),
  registrarSocioUseCase: new RegistrarSocioUseCase(socioRepository),
  actualizarSocioUseCase: new ActualizarSocioUseCase(socioRepository),
  eliminarSocioUseCase: new EliminarSocioUseCase(socioRepository),
  socioRepository,
});

const reservaController = new ReservaController({
  listarClasesUseCase: new ListarClasesUseCase(reservaRepository),
  crearClaseUseCase: new CrearClaseUseCase(reservaRepository),
  listarReservasUseCase: new ListarReservasUseCase(reservaRepository),
  reservarCupoUseCase: new ReservarCupoUseCase(reservaRepository, socioRepository),
});


const pagoController = new PagoController({
  procesarPagoUseCase: new ProcesarPagoUseCase(pagoRepository, socioRepository, pasarelaAdapter),
  pagoRepository,
});

const asistenteLLMAdapter = new AsistenteLLMAdapter();
const consultarAsistenteUseCase = new ConsultarAsistenteUseCase(
  socioRepository,
  reservaRepository,
  pagoRepository,
  asistenteLLMAdapter
);

// Rutas de Autenticación y Caché de Rendimiento (AC-01 / AC-04)
app.use('/api', createAuthRouter());
app.use('/api/clases', cacheMiddleware(30));
app.use('/api/membresias', cacheMiddleware(60));

// Rutas de la API
app.use('/api', createSocioRouter(socioController));
app.use('/api', createReservaRouter(reservaController));
app.use('/api', createAsistenteRouter(consultarAsistenteUseCase));
app.use('/api', createPagoRouter(pagoController));

// Middleware global de manejo de errores
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ 
    message: err.message || 'Error interno del servidor',
  });
});

export default app;