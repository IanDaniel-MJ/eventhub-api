const data = require('../data');
const { generateId } = require('../utils/idGenerator');
const ApiError = require('../utils/ApiError');

// Devuelve la lista completa de asistentes en memoria
const getAllAttendees = () => {
  return data.getAllAttendees();
};

// Registra un nuevo asistente validando unicidad de matrícula y correo
const createAttendee = (attendeeData) => {
  const { nombre, email, matricula, carrera } = attendeeData;

  const normalizedMatricula = matricula.trim();
  const normalizedEmail = email.trim();

  // Validación 1: Matrícula única (409 DUPLICATE_MATRICULA)
  const existingByMatricula = data.getAttendeeByMatricula(normalizedMatricula);
  if (existingByMatricula) {
    throw new ApiError(
      409,
      'DUPLICATE_MATRICULA',
      'La matrícula ya está registrada.',
      { messageKey: 'errors.DUPLICATE_MATRICULA' }
    );
  }

  // Validación 2: Correo único (409 DUPLICATE_EMAIL)
  const existingByEmail = data.getAttendeeByEmail(normalizedEmail);
  if (existingByEmail) {
    throw new ApiError(
      409,
      'DUPLICATE_EMAIL',
      'El correo electrónico ya está registrado.',
      { messageKey: 'errors.DUPLICATE_EMAIL' }
    );
  }

  const newAttendee = {
    id: generateId(),
    nombre: nombre.trim(),
    email: normalizedEmail,
    matricula: normalizedMatricula,
    carrera: carrera.trim(),
  };

  return data.createAttendee(newAttendee);
};

// EVH-143: Consulta las inscripciones de un asistente enriquecidas con el resumen del evento
const getAttendeeRegistrations = (attendeeId) => {
  // 1. Verificar que el asistente exista (404 ATTENDEE_NOT_FOUND)
  const attendee = data.getAttendeeById(attendeeId);
  if (!attendee) {
    throw new ApiError(
      404,
      'ATTENDEE_NOT_FOUND',
      'Asistente no encontrado.',
      { messageKey: 'errors.ATTENDEE_NOT_FOUND' }
    );
  }

  // 2. Obtener todas sus inscripciones (activas o canceladas)
  const registrations = data.getRegistrationsByAttendeeId(attendeeId);

  // 3. Enriquecer cada inscripción con los datos resumidos del evento asociado
  return registrations.map((registration) => {
    const event = data.getEventById(registration.eventId);

    return {
      ...registration,
      event: event
        ? {
            id: event.id,
            titulo: event.titulo,
            tipo: event.tipo,
            fecha: event.fecha,
            sede: event.sede,
            estado: event.estado,
          }
        : null,
    };
  });
};

module.exports = {
  getAllAttendees,
  createAttendee,
  getAttendeeRegistrations,
};