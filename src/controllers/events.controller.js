
/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-96 - Base del módulo de eventos
 * TAREA: EVH-98 - Controlador de creación de eventos
 * ============================================================
 *
 * OBJETIVO:
 * Implementar el controlador que procesa las solicitudes
 * para crear eventos mediante la API.
 *
 * ENDPOINT:
 * POST /api/v1/events
 *
 * RESPONSABILIDADES:
 * 1. Obtener los datos del evento desde req.body.
 * 2. Llamar al servicio createEvent() de EVH-97.
 * 3. Construir la cabecera HTTP Location.
 * 4. Responder con HTTP 201 Created.
 * 5. Devolver el evento creado en formato JSON.
 * 6. Enviar los errores al middleware global errorHandler.
 *
 * NOTA:
 * Las validaciones de datos corresponden al middleware
 * validateCreateEvent, desarrollado en EVH-83.
 *
 * La verificación del ponente, la generación del UUID
 * y el almacenamiento corresponden a events.service.js.
 * ============================================================
 */


// ============================================================
// 1. IMPORTACIÓN DEL SERVICIO DE EVENTOS
// ============================================================

// Contiene la lógica de negocio para crear eventos.
const eventsService = require('../services/events.service');


// ============================================================
// 2. CONTROLADOR PARA CREAR EVENTOS
// ============================================================

/**
 * createEvent()
 *
 * STORY: EVH-96
 * SUBTAREA: EVH-98
 *
 * Procesa una solicitud HTTP para registrar un nuevo evento.
 *
 * @param {Object} req - Solicitud HTTP de Express.
 * @param {Object} res - Respuesta HTTP de Express.
 * @param {Function} next - Función para continuar o enviar errores.
 *
 * RESULTADO EXITOSO:
 * - HTTP 201 Created.
 * - Cabecera Location: /api/v1/events/:id.
 * - Cuerpo JSON con los datos del evento creado.
 *
 * RESULTADO CON ERROR:
 * - Se envía el error mediante next(error).
 * - El middleware global errorHandler genera la respuesta.
 */
const createEvent = (req, res, next) => {

  try {

    // --------------------------------------------------------
    // PASO 1. OBTENER LOS DATOS DE LA PETICIÓN
    // --------------------------------------------------------

    // Obtiene el objeto JSON enviado por el cliente.
    const eventData = req.body;


    // --------------------------------------------------------
    // PASO 2. LLAMAR AL SERVICIO DE EVENTOS
    // --------------------------------------------------------

    // El servicio verifica que el ponente exista,
    // genera un UUID, asigna el estado "borrador"
    // y almacena el nuevo evento en memoria.
    const newEvent = eventsService.createEvent(eventData);


    // --------------------------------------------------------
    // PASO 3. CONSTRUIR LA CABECERA LOCATION
    // --------------------------------------------------------

    // Indica la ubicación del recurso recién creado.
    const location = `/api/v1/events/${newEvent.id}`;


    // --------------------------------------------------------
    // PASO 4. AGREGAR LA CABECERA HTTP
    // --------------------------------------------------------

    res.set('Location', location);


    // --------------------------------------------------------
    // PASO 5. DEVOLVER HTTP 201 CREATED
    // --------------------------------------------------------

    // Devuelve el evento recién creado en formato JSON.
    return res.status(201).json(newEvent);

  } catch (error) {

    // --------------------------------------------------------
    // PASO 6. MANEJO DE ERRORES
    // --------------------------------------------------------

    // Envía los errores al middleware global errorHandler.
    //
    // Ejemplo:
    // 404 SPEAKER_NOT_FOUND cuando el ponente no existe.
    return next(error);

  }

};

// EVH-109: Controlador para consultar un evento detallado por ID
const getEventById = (req, res, next) => {
  try {
    const { id } = req.params;
    const event = eventsService.getEventById(id);
    return res.status(200).json(event);
  } catch (error) {
    return next(error);
  }
};

// EVH-109: Controlador para eliminar un evento en estado borrador
const deleteEvent = (req, res, next) => {
  try {
    const { id } = req.params;
    eventsService.deleteEvent(id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

// EVH-103: Controlador para listar eventos con filtros y paginación
const getAllEvents = (req, res, next) => {
  try {
    const result = eventsService.getAllEvents(req.query);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

// EVH-118: Controlador para actualización parcial de un evento
const updateEvent = (req, res, next) => {
  try {
    const { id } = req.params;
    const partialData = req.body;
    const updatedEvent = eventsService.updateEvent(id, partialData);
    return res.status(200).json(updatedEvent);
  } catch (error) {
    return next(error);
  }
};

// EVH-113: Controlador para transiciones de estado de un evento
const updateEventStatus = (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    const updatedEvent = eventsService.updateEventStatus(id, estado);

    return res.status(200).json({
      message: req.t('events.statusUpdated', { estado: updatedEvent.estado }),
      data: updatedEvent
    });
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// 3. EXPORTACIÓN DEL CONTROLADOR
// ============================================================

// Permite utilizar el controlador desde events.routes.js
// cuando implementemos la subtarea EVH-99.
module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  deleteEvent,
  updateEvent,
  updateEventStatus
};