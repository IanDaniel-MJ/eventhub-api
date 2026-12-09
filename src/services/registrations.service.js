
/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-147
 * TAREA: EVH-148
 *
 * SERVICIO DE CONSULTA DE INSCRIPCIONES
 * ============================================================
 *
 * OBJETIVO:
 * Consultar los asistentes inscritos en un evento.
 *
 * FUNCIONAMIENTO:
 * 1. Comprueba que el evento exista.
 * 2. Obtiene sus inscripciones activas.
 * 3. Recupera los datos de cada asistente.
 * 4. Calcula los inscritos activos.
 * 5. Calcula el cupo disponible.
 * 6. Devuelve la informacion solicitada.
 * ============================================================
 */

// ============================================================
// 1. IMPORTACION DE DEPENDENCIAS
// ============================================================

// Clase utilizada para generar errores de la API.
const ApiError = require('../utils/ApiError');

// Funciones de consulta del almacenamiento en memoria.
const {
  getEventById,
  getActiveRegistrationsByEventId,
  getAttendeeById,
  getRegistrationById,
  cancelRegistrationById
} = require('../data');


// ============================================================
// 2. EVH-148 - CONSULTAR INSCRIPCIONES POR EVENTO
// ============================================================

const getEventRegistrations = (eventId) => {

  // ----------------------------------------------------------
  // PASO 1. COMPROBAR QUE EL EVENTO EXISTA
  // ----------------------------------------------------------

  const event = getEventById(eventId);

  if (!event) {

    throw new ApiError(
      404,
      'EVENT_NOT_FOUND',
      'El evento especificado no existe.',
      {
        messageKey: 'errors.EVENT_NOT_FOUND'
      }
    );

  }

  // ----------------------------------------------------------
  // PASO 2. OBTENER LAS INSCRIPCIONES ACTIVAS
  // ----------------------------------------------------------

  const registrations = getActiveRegistrationsByEventId(
    eventId
  );

  // ----------------------------------------------------------
  // PASO 3. RECUPERAR DATOS DE LOS ASISTENTES
  // ----------------------------------------------------------

  const data = registrations.map((registration) => {

    // Busca los datos del asistente de esta inscripcion.
    const attendee = getAttendeeById(
      registration.attendeeId
    );

    // Conserva la inscripcion y agrega el objeto attendee.
    return {

      ...registration,

      attendee: attendee
        ? {
            id: attendee.id,
            nombre: attendee.nombre,
            email: attendee.email,
            matricula: attendee.matricula,
            carrera: attendee.carrera
          }
        : null

    };

  });

  // ----------------------------------------------------------
  // PASO 4. CALCULAR LOS INSCRITOS ACTIVOS
  // ----------------------------------------------------------

  const inscritosActivos = registrations.length;

  // ----------------------------------------------------------
  // PASO 5. CALCULAR EL CUPO DISPONIBLE
  // ----------------------------------------------------------

  // Evita que el cupo disponible sea negativo.
  const cupoDisponible = Math.max(
    0,
    event.cupo - inscritosActivos
  );

  // ----------------------------------------------------------
  // PASO 6. DEVOLVER EL RESULTADO
  // ----------------------------------------------------------

  return {

    eventId: event.id,

    cupo: event.cupo,

    inscritosActivos,

    cupoDisponible,

    data

  };

};

// ============================================================
// EVH-158 - CANCELAR INSCRIPCION Y LIBERAR CUPO
// ============================================================

const cancelRegistration = (id) => {
  // 1. Comprobar que la inscripcion exista
  const registration = getRegistrationById(id);

  if (!registration) {
    throw new ApiError(
      404,
      'REGISTRATION_NOT_FOUND',
      'Inscripción no encontrada.',
      {
        messageKey: 'errors.REGISTRATION_NOT_FOUND'
      }
    );
  }

  // 2. Comprobar que no se encuentre ya cancelada
  if (String(registration.estado || '').trim().toLowerCase() === 'cancelada') {
    throw new ApiError(
      409,
      'REGISTRATION_ALREADY_CANCELLED',
      'La inscripción ya se encuentra cancelada.',
      {
        messageKey: 'errors.REGISTRATION_ALREADY_CANCELLED'
      }
    );
  }

  // 3. Marcar la inscripcion como cancelada para liberar el cupo
  return cancelRegistrationById(id);
};

// ============================================================
// 3. EXPORTACION DEL SERVICIO
// ============================================================

// Permite que registrations.controller.js utilice
// la funcion de consulta.
module.exports = {
  getEventRegistrations,
  cancelRegistration
};
