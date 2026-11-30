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

module.exports = {
  getAllAttendees,
  createAttendee,
};