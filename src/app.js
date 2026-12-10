
/**
 * ============================================================
 * EVENTHUB API
 * CONFIGURACIÓN PRINCIPAL DE EXPRESS
 * ============================================================
 *
 * STORY: EVH-96
 * TAREA: EVH-99
 *
 * MODIFICACIÓN:
 * Se registra el módulo de eventos bajo /api/v1/events.
 *
 * La ruta está protegida mediante authenticate,
 * de igual manera que el módulo de ponentes.
 *
 * Se conservan los middlewares y las rutas existentes.
 * ============================================================
 */


// ============================================================
// 1. IMPORTACIÓN DE DEPENDENCIAS
// ============================================================

// Framework principal de la API.
const express = require('express');

// Middleware para registrar las solicitudes.
const logger = require('./middlewares/logger');

// Middleware de internacionalización ES/EN.
const i18n = require('./middlewares/i18n');

// Middleware para manejar rutas inexistentes.
const notFound = require('./middlewares/notFound');

// Middleware global para el manejo de errores.
const errorHandler = require('./middlewares/errorHandler');

// Limitador global de peticiones.
const { globalLimiter } = require('./middlewares/rateLimiter');

// Middleware de autenticación mediante JWT.
const authenticate = require('./middlewares/authenticate');


// ============================================================
// 2. IMPORTACIÓN DE RUTAS
// ============================================================

// Ruta para verificar el estado de la API.
const healthRoutes = require('./routes/health.routes');

// Rutas para administrar ponentes.
const speakersRoutes = require('./routes/speakers.routes');

// Rutas para registro y autenticación.
const authRoutes = require('./routes/auth.routes');

// EVH-99: Rutas para administrar eventos.
const eventsRoutes = require('./routes/events.routes');

const attendeesRoutes = require('./routes/attendees.routes');

// EVH-160: Rutas para administrar inscripciones.
const registrationsRoutes = require('./routes/registrations.routes');

// EVH-165: Rutas para estadísticas generales.
const statsRoutes = require('./routes/stats.routes');

// ============================================================
// 3. CREACIÓN DE LA APLICACIÓN
// ============================================================

const app = express();


// ============================================================
// 4. MIDDLEWARES GLOBALES
// ============================================================

// Registra cada petición entrante con su método,
// ruta, estado y duración.
app.use(logger);

// Resuelve el idioma de cada solicitud.
// Permite utilizar español o inglés.
app.use(i18n);

// Aplica el límite global de peticiones
// a las rutas de la API.
app.use('/api/v1', globalLimiter);

// Convierte el cuerpo JSON de las peticiones
// en un objeto accesible mediante req.body.
app.use(express.json());


// ============================================================
// 5. REGISTRO DE RUTAS
// ============================================================

// ------------------------------------------------------------
// HEALTH - ESTADO DEL SERVIDOR
// ------------------------------------------------------------

// Permite verificar que la API esté funcionando.
app.use('/api/v1/health', healthRoutes);


// ------------------------------------------------------------
// SPEAKERS - GESTIÓN DE PONENTES
// ------------------------------------------------------------

// Protege las rutas de ponentes mediante JWT.
app.use( '/api/v1/speakers', authenticate, speakersRoutes);

app.use('/api/v1/attendees', authenticate, attendeesRoutes);

// ------------------------------------------------------------
// AUTH - REGISTRO Y AUTENTICACIÓN
// ------------------------------------------------------------

// Permite registrar usuarios y realizar la autenticación.
app.use('/api/v1/auth', authRoutes);


// ------------------------------------------------------------
// EVH-99 - RUTAS DE EVENTOS
// ------------------------------------------------------------

/**
 * Registra el módulo de eventos.
 *
 * Ruta principal:
 * POST /api/v1/events
 *
 * authenticate:
 * Comprueba que el usuario proporcione un JWT válido.
 *
 * eventsRoutes:
 * Ejecuta la validación y el controlador del evento.
 */
app.use(
  '/api/v1/events',
  authenticate,
  eventsRoutes
);

// ------------------------------------------------------------
// EVH-160 - RUTAS DE INSCRIPCIONES
// ------------------------------------------------------------

app.use(
  '/api/v1/registrations',
  authenticate,
  registrationsRoutes
);

// ------------------------------------------------------------
// EVH-165 - RUTAS DE ESTADÍSTICAS
// ------------------------------------------------------------

app.use('/api/v1/stats', authenticate, statsRoutes);

// ============================================================
// 6. MANEJO DE RUTAS NO ENCONTRADAS
// ============================================================

// Captura las solicitudes a rutas inexistentes.
app.use(notFound);


// ============================================================
// 7. MANEJO GLOBAL DE ERRORES
// ============================================================

// Centraliza las respuestas de error en formato JSON.
// Incluye soporte para mensajes en español e inglés.
app.use(errorHandler);


// ============================================================
// 8. EXPORTACIÓN DE LA APLICACIÓN
// ============================================================

// Permite iniciar el servidor desde src/server.js
// y utilizar app en futuras pruebas automatizadas.
module.exports = app;
