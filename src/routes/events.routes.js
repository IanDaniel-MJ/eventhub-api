
/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-96 - Base del módulo de eventos
 * TAREA: EVH-99 - Rutas de creación de eventos
 * ============================================================
 *
 * OBJETIVO:
 * Definir las rutas HTTP del módulo de eventos.
 *
 * ENDPOINT:
 * POST /api/v1/events
 *
 * FUNCIONAMIENTO:
 * 1. Recibe una petición POST.
 * 2. Ejecuta validateCreateEvent para validar los datos.
 * 3. Si los datos son válidos, ejecuta el controlador.
 * 4. El controlador llama al servicio de eventos.
 * 5. Devuelve HTTP 201 cuando el evento se crea.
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

// Controlador encargado de procesar la creación de eventos.
const eventsController = require('../controllers/events.controller');

// Middleware de validación desarrollado en EVH-83.
// Comprueba campos obligatorios, tipo, fecha y capacidad.
const {
  validateCreateEvent,
  validatePatchEvent,
  validateEventStatus
} = require('../middlewares/validateEvent');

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

// EVH-104: Listar eventos con filtros y paginación
router.get('/', eventsController.getAllEvents);

// EVH-109: Consultar un evento detallado por ID
router.get('/:id', eventsController.getEventById);

// EVH-109: Eliminar un evento en estado borrador por ID
router.delete('/:id', eventsController.deleteEvent);

// EVH-119: Actualización parcial de un evento por ID
router.patch('/:id', validatePatchEvent, eventsController.updateEvent);

// EVH-114: Transiciones de estado de un evento por ID
router.patch('/:id/status', validateEventStatus, eventsController.updateEventStatus);

// ============================================================
// 4. EXPORTACIÓN DEL ENRUTADOR
// ============================================================

// Permite registrar las rutas desde src/app.js.
module.exports = router;
