/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-147 / EVH-152 / EVH-158
 *
 * SERVICIO DE INSCRIPCIONES
 * ============================================================
 */

// ============================================================
// 1. IMPORTACION DE DEPENDENCIAS
// ============================================================

const ApiError = require('../utils/ApiError');
const { generateId } = require('../utils/idGenerator');

const {
  getEventById,
  getActiveRegistrationsByEventId,
  getAttendeeById,
  getRegistrationById,
  getActiveRegistration,
  createRegistration: guardarInscripcion,
  cancelRegistrationById
} = require('../data');

// ============================================================
// 2. EVH-148 - CONSULTAR INSCRIPCIONES POR EVENTO
// ============================================================

const getEventRegistrations = (eventId) => {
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

  const registrations = getActiveRegistrationsByEventId(eventId);

  const data = registrations.map((registration) => {
    const attendee = getAttendeeById(registration.attendeeId);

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

  const inscritosActivos = registrations.length;
  const cupoDisponible = Math.max(0, event.cupo - inscritosActivos);

  return {
    eventId: event.id,
    cupo: event.cupo,
    inscritosActivos,
    cupoDisponible,
    data
  };
};

// ============================================================
// 3. EVH-153 - CREAR INSCRIPCION CON REGLAS DE NEGOCIO Y CUPO
// ============================================================

const createRegistration = (eventId, attendeeId) => {
  const normalizedAttendeeId =
    typeof attendeeId === 'string' ? attendeeId.trim() : attendeeId;

  // 1. El evento debe existir (404 EVENT_NOT_FOUND)
  const event = getEventById(eventId);

  if (!event) {
    throw new ApiError(
      404,
      'EVENT_NOT_FOUND',
      'Evento no encontrado.',
      {
        messageKey: 'errors.EVENT_NOT_FOUND'
      }
    );
  }

  // 2. El asistente debe existir (404 ATTENDEE_NOT_FOUND)
  const attendee = getAttendeeById(normalizedAttendeeId);

  if (!attendee) {
    throw new ApiError(
      404,
      'ATTENDEE_NOT_FOUND',
      'Asistente no encontrado.',
      {
        messageKey: 'errors.ATTENDEE_NOT_FOUND'
      }
    );
  }

  // 3. El evento debe estar en estado "publicado" (409 EVENT_NOT_OPEN)
  if (event.estado !== 'publicado') {
    throw new ApiError(
      409,
      'EVENT_NOT_OPEN',
      'Solo es posible inscribirse a eventos en estado publicado.',
      {
        messageKey: 'errors.EVENT_NOT_OPEN'
      }
    );
  }

  // 4. El asistente no debe tener una inscripción activa previa en ese evento (409 ALREADY_REGISTERED)
  const existingRegistration = getActiveRegistration(
    eventId,
    normalizedAttendeeId
  );

  if (existingRegistration) {
    throw new ApiError(
      409,
      'ALREADY_REGISTERED',
      'El asistente ya cuenta con una inscripción activa en este evento.',
      {
        messageKey: 'errors.ALREADY_REGISTERED'
      }
    );
  }

  // 5. Las inscripciones activas deben ser menores a event.cupo (409 EVENT_FULL)
  const activeRegistrations = getActiveRegistrationsByEventId(eventId);

  if (activeRegistrations.length >= event.cupo) {
    throw new ApiError(
      409,
      'EVENT_FULL',
      'El evento ha alcanzado su cupo máximo.',
      {
        messageKey: 'errors.EVENT_FULL'
      }
    );
  }

  const newRegistration = {
    id: generateId(),
    eventId,
    attendeeId: normalizedAttendeeId,
    fechaRegistro: new Date().toISOString(),
    estado: 'activa'
  };

  return guardarInscripcion(newRegistration);
};

// ============================================================
// 4. EVH-158 - CANCELAR INSCRIPCION Y LIBERAR CUPO
// ============================================================

const cancelRegistration = (id) => {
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

  return cancelRegistrationById(id);
};

// ============================================================
// 5. EXPORTACION DEL SERVICIO
// ============================================================

module.exports = {
  getEventRegistrations,
  createRegistration,
  cancelRegistration
};