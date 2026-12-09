
/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-96 - Base del módulo de eventos
 * TAREA: EVH-99 - Rutas de creación de eventos
 *
 * STORY: EVH-147 - Consulta de inscripciones por evento
 * TAREA: EVH-150 - Registrar ruta GET de inscripciones
 * ============================================================
 *
 * OBJETIVO:
 * Definir las rutas HTTP del módulo de eventos,
 * incluyendo la consulta de inscripciones por evento.
 *
 * ENDPOINTS:
 * POST   /api/v1/events
 * GET    /api/v1/events
 * GET    /api/v1/events/:id/registrations
 * GET    /api/v1/events/:id
 * DELETE /api/v1/events/:id
 * PATCH  /api/v1/events/:id
 * PATCH  /api/v1/events/:id/status
 *
 * FUNCIONAMIENTO:
 * 1. Recibe las peticiones HTTP del módulo de eventos.
 * 2. Ejecuta los middlewares correspondientes.
 * 3. Llama al controlador asociado a cada ruta.
 * 4. Los controladores utilizan los servicios.
 * 5. Devuelve las respuestas HTTP correspondientes.
 *
 * SEGURIDAD:
 * La autenticación JWT se aplica desde src/app.js
 * mediante el middleware authenticate.
 *
 * ============================================================
 */


// ============================================================
// 1. IMPORTACIÓN DE DEPENDENCIAS
// ============================================================

// Framework utilizado para crear rutas HTTP.
const express = require('express');

// Controlador encargado de procesar las operaciones de eventos.
const eventsController = require('../controllers/events.controller');

// EVH-150:
// Controlador encargado de consultar las inscripciones
// activas correspondientes a un evento.
const registrationsController = require(
  '../controllers/registrations.controller'
);

// Middleware de validación desarrollado en EVH-83.
// Comprueba campos obligatorios, tipo, fecha y capacidad.
const {
  validateCreateEvent,
  validatePatchEvent,
  validateEventStatus
} = require('../middlewares/validateEvent');

const validateRegistration = require('../middlewares/validateRegistration');

// ============================================================
// 2. CREACIÓN DEL ENRUTADOR
// ============================================================

// Crea un enrutador independiente para el módulo de eventos.
const router = express.Router();


// ============================================================
// 3. EVH-99 - REGISTRAR UN NUEVO EVENTO
// ============================================================

/**
 * POST /
 *
 * Ruta completa:
 * POST /api/v1/events
 *
 * ORDEN DE EJECUCIÓN:
 *
 * 1. authenticate
 *    Se ejecuta desde app.js antes de llegar a este router.
 *
 * 2. validateCreateEvent
 *    Comprueba que los datos enviados sean válidos.
 *
 * 3. eventsController.createEvent
 *    Llama al servicio, crea el evento y devuelve HTTP 201.
 *
 * POSIBLES RESPUESTAS:
 *
 * 201 CREATED
 * El evento se creó correctamente.
 *
 * 400 VALIDATION_ERROR
 * Los datos enviados no cumplen las validaciones.
 *
 * 401 UNAUTHORIZED
 * La autenticación no es válida o falta el token.
 * El código exacto depende del middleware authenticate.
 *
 * 404 SPEAKER_NOT_FOUND
 * El ponente indicado no existe.
 */
router.post(
  '/',
  validateCreateEvent,
  eventsController.createEvent
);


// ============================================================
// 4. EVH-104 - LISTAR EVENTOS
// ============================================================

/**
 * GET /
 *
 * Ruta completa:
 * GET /api/v1/events
 *
 * Permite consultar los eventos disponibles
 * mediante los filtros y la paginación implementados
 * en el controlador de eventos.
 */
router.get(
  '/',
  eventsController.getAllEvents
);


// ============================================================
// 5. EVH-150 - CONSULTAR INSCRIPCIONES DE UN EVENTO
// ============================================================

/**
 * GET /:id/registrations
 *
 * Ruta completa:
 * GET /api/v1/events/:id/registrations
 *
 * OBJETIVO:
 * Consultar las inscripciones activas de un evento
 * y conocer la cantidad de lugares disponibles.
 *
 * ORDEN DE EJECUCIÓN:
 *
 * 1. authenticate
 *    Se ejecuta desde src/app.js.
 *
 * 2. registrationsController.getEventRegistrations
 *    Obtiene el ID del evento desde req.params.id.
 *
 * 3. registrationsService.getEventRegistrations
 *    Comprueba que el evento exista.
 *
 * 4. Consulta las inscripciones activas y recupera
 *    los datos de los asistentes registrados.
 *
 * 5. Calcula el total de inscritos activos
 *    y el cupo disponible.
 *
 * POSIBLES RESPUESTAS:
 *
 * 200 OK
 * Devuelve:
 * - eventId
 * - cupo
 * - inscritosActivos
 * - cupoDisponible
 * - data
 *
 * 401 UNAUTHORIZED
 * La autenticación no es válida o falta el token.
 *
 * 404 EVENT_NOT_FOUND
 * El evento solicitado no existe.
 *
 * NOTA:
 * Esta ruta se registra antes de GET /:id
 * para mantener agrupadas las rutas específicas.
 */
router.get(
  '/:id/registrations',
  registrationsController.getEventRegistrations
);


// ============================================================
// 6. EVH-109 - CONSULTAR UN EVENTO POR ID
// ============================================================

/**
 * GET /:id
 *
 * Ruta completa:
 * GET /api/v1/events/:id
 *
 * Permite consultar la información detallada
 * de un evento mediante su identificador.
 */
router.get(
  '/:id',
  eventsController.getEventById
);


// ============================================================
// 7. EVH-109 - ELIMINAR UN EVENTO EN BORRADOR
// ============================================================

/**
 * DELETE /:id
 *
 * Ruta completa:
 * DELETE /api/v1/events/:id
 *
 * Permite eliminar un evento en estado borrador.
 */
router.delete(
  '/:id',
  eventsController.deleteEvent
);


// ============================================================
// 8. EVH-119 - ACTUALIZAR PARCIALMENTE UN EVENTO
// ============================================================

/**
 * PATCH /:id
 *
 * Ruta completa:
 * PATCH /api/v1/events/:id
 *
 * Permite actualizar parcialmente la información
 * de un evento después de validar sus campos.
 */
router.patch(
  '/:id',
  validatePatchEvent,
  eventsController.updateEvent
);


// ============================================================
// 9. EVH-114 - ACTUALIZAR EL ESTADO DE UN EVENTO
// ============================================================

/**
 * PATCH /:id/status
 *
 * Ruta completa:
 * PATCH /api/v1/events/:id/status
 *
 * Permite realizar transiciones de estado
 * después de ejecutar la validación correspondiente.
 */
router.patch(
  '/:id/status',
  validateEventStatus,
  eventsController.updateEventStatus
);

// EVH-155: Inscribir un asistente a un evento
router.post(
  '/:id/registrations',
  validateRegistration,
  registrationsController.createRegistration
);

// ============================================================
// 10. EXPORTACIÓN DEL ENRUTADOR
// ============================================================

// Permite registrar las rutas desde src/app.js.
module.exports = router;
