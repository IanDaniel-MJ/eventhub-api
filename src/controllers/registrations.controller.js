
/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-147
 * TAREA: EVH-149
 *
 * CONTROLADOR DE CONSULTA DE INSCRIPCIONES
 * ============================================================
 *
 * OBJETIVO:
 * Recibir la peticion HTTP GET de inscripciones,
 * llamar al servicio y devolver una respuesta 200 OK.
 *
 * En caso de error, se utiliza next(error) para
 * delegarlo al middleware global errorHandler.
 * ============================================================
 */

// ============================================================
// 1. IMPORTACION DEL SERVICIO
// ============================================================

const registrationsService = require(
  '../services/registrations.service'
);


// ============================================================
// 2. EVH-149 - CONSULTAR INSCRITOS DE UN EVENTO
// ============================================================

const getEventRegistrations = (req, res, next) => {

  try {

    // Obtiene el identificador del evento desde la URL.
    // Ejemplo: /api/v1/events/123/registrations
    const eventId = req.params.id;

    // Llama al servicio para consultar las inscripciones.
    const result = registrationsService.getEventRegistrations(
      eventId
    );

    // Devuelve HTTP 200 con la informacion obtenida.
    return res.status(200).json(result);

  } catch (error) {

    // Delega los errores al manejador global de la API.
    return next(error);

  }

};

// ============================================================
// EVH-159 - CANCELAR UNA INSCRIPCION
// ============================================================

const cancelRegistration = (req, res, next) => {
  try {
    const { id } = req.params;
    registrationsService.cancelRegistration(id);
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// EVH-154 - CREAR UNA INSCRIPCION (201 CREATED + LOCATION)
// ============================================================

const createRegistration = (req, res, next) => {
  try {
    const eventId = req.params.id;
    const { attendeeId } = req.body;

    const newRegistration = registrationsService.createRegistration(
      eventId,
      attendeeId
    );

    res.set('Location', `/api/v1/registrations/${newRegistration.id}`);
    return res.status(201).json(newRegistration);
  } catch (error) {
    return next(error);
  }
};

// ============================================================
// 3. EXPORTACION DEL CONTROLADOR
// ============================================================

module.exports = {
  getEventRegistrations,
  createRegistration,
  cancelRegistration
};