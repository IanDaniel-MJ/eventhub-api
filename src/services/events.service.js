
/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-96 - Base del módulo de eventos
 * TAREA: EVH-97 - Servicio de creación de eventos
 * ============================================================
 *
 * OBJETIVO:
 * Implementar la lógica de negocio para crear eventos.
 *
 * FUNCIONALIDADES:
 * 1. Comprobar que el ponente exista en memoria.
 * 2. Generar un identificador único UUID v4.
 * 3. Asignar automáticamente el estado "borrador".
 * 4. Guardar el evento en memoria.
 * 5. Generar un error 404 si el ponente no existe.
 *
 * NOTA:
 * La validación de los campos obligatorios, los tipos
 * de evento, las fechas y el cupo corresponde al
 * middleware validateCreateEvent desarrollado en EVH-81.
 *
 * ============================================================
 */


// ============================================================
// 1. IMPORTACIÓN DE DEPENDENCIAS
// ============================================================

// Clase utilizada para generar errores controlados de la API.
const ApiError = require('../utils/ApiError');

// Función que genera identificadores UUID v4.
const { generateId } = require('../utils/idGenerator');

// Funciones de acceso al almacenamiento en memoria.
const {
  getSpeakerById,
  getAllEvents: obtenerTodosLosEventos,
  getEventById: obtenerEventoPorId,
  createEvent: guardarEvento,
  updateEvent: actualizarEvento,
  deleteEvent: eliminarEvento,
  getActiveRegistrationsByEventId
} = require('../data');

// ============================================================
// 2. SERVICIO DE CREACIÓN DE EVENTOS
// ============================================================

/**
 * createEvent()
 *
 * OBJETIVO:
 * Crear y almacenar un evento asociado a un ponente existente.
 *
 * PARÁMETRO:
 * eventData: objeto con los datos del nuevo evento.
 *
 * CAMPOS ESPERADOS:
 * - titulo
 * - descripcion
 * - tipo
 * - fecha
 * - sede
 * - cupo
 * - speakerId
 *
 * FUNCIONAMIENTO:
 *
 * 1. Extrae los campos del evento.
 *
 * 2. Consulta el almacenamiento en memoria para comprobar
 *    que el speakerId corresponda a un ponente existente.
 *
 * 3. Si el ponente no existe, genera un ApiError:
 *    HTTP 404 - SPEAKER_NOT_FOUND.
 *
 * 4. Si existe, construye un nuevo evento con un UUID.
 *
 * 5. Asigna siempre estado: "borrador".
 *
 * 6. Guarda el evento en memoria.
 *
 * 7. Devuelve el evento recién creado.
 *
 * NOTA:
 * Este servicio no envía respuestas HTTP directamente.
 * Esa responsabilidad corresponde al controlador EVH-98.
 */
const createEvent = (eventData) => {

// ============================================================
// 1. IMPORTACIÓN DE DEPENDENCIAS
// ============================================================

const ApiError = require('../utils/ApiError');
const { generateId } = require('../utils/idGenerator');

const {
  getSpeakerById,
  getAllEvents: obtenerTodosLosEventos,
  getEventById: obtenerEventoPorId,
  createEvent: guardarEvento,
  updateEvent: actualizarEvento,
  deleteEvent: eliminarEvento,
  getActiveRegistrationsByEventId
} = require('../data');

const VALID_EVENT_TYPES = ['conferencia', 'taller', 'seminario'];
const VALID_EVENT_STATUSES = ['borrador', 'publicado', 'cerrado', 'cancelado'];

const parsePositiveInt = (value) => {
  if (typeof value === 'string' && value.trim() === '') return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return null;
  return parsed;
};

const parseValidDate = (value, isEndOfDay = false) => {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const trimmed = value.trim();
  const isoValue =
    isEndOfDay && /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
      ? `${trimmed}T23:59:59.999Z`
      : trimmed;
  const date = new Date(isoValue);
  if (Number.isNaN(date.getTime())) return null;
  return date;
};

// ============================================================
// 2. SERVICIOS DEL MÓDULO DE EVENTOS
// ============================================================

// EVH-97: Servicio de creación de eventos
const createEvent = (eventData) => {
  const {
    titulo,
    descripcion,
    tipo,
    fecha,
    sede,
    cupo,
    speakerId
  } = eventData;

  const speaker = getSpeakerById(speakerId);

  if (!speaker) {
    throw new ApiError(
      404,
      'SPEAKER_NOT_FOUND',
      'El ponente especificado no existe.',
      {
        messageKey: 'errors.SPEAKER_NOT_FOUND'
      }
    );
  }

  const nuevoEvento = {
    id: generateId(),
    titulo,
    descripcion,
    tipo,
    fecha,
    sede,
    cupo,
    speakerId,
    estado: 'borrador'
  };

  return guardarEvento(nuevoEvento);
};

// EVH-102: Servicio para listar eventos con filtros combinables y paginación
const getAllEvents = (queryParams = {}) => {
  const { tipo, estado, desde, hasta, page, limit } = queryParams;

  // 1. Validar tipo si se envía
  if (tipo !== undefined && tipo !== '') {
    if (!VALID_EVENT_TYPES.includes(tipo)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'El campo tipo debe ser uno de: conferencia, taller o seminario.',
        { messageKey: 'validation.event.invalidType' }
      );
    }
  }

  // 2. Validar estado si se envía
  if (estado !== undefined && estado !== '') {
    if (!VALID_EVENT_STATUSES.includes(estado)) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'El campo estado debe ser uno de: borrador, publicado, cerrado o cancelado.',
        { messageKey: 'validation.event.invalidStatus' }
      );
    }
  }

  // 3. Validar fechas desde / hasta si se envían
  let desdeDate = null;
  let hastaDate = null;

  if (desde !== undefined && desde !== '') {
    desdeDate = parseValidDate(desde, false);
    if (!desdeDate) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'El campo fecha debe ser una fecha válida en formato ISO 8601.',
        { messageKey: 'validation.event.invalidDate' }
      );
    }
  }

  if (hasta !== undefined && hasta !== '') {
    hastaDate = parseValidDate(hasta, true);
    if (!hastaDate) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'El campo fecha debe ser una fecha válida en formato ISO 8601.',
        { messageKey: 'validation.event.invalidDate' }
      );
    }
  }

  if (desdeDate && hastaDate && desdeDate > hastaDate) {
    throw new ApiError(
      400,
      'VALIDATION_ERROR',
      "El parámetro 'desde' no puede ser posterior a 'hasta'.",
      { messageKey: 'validation.event.invalidDateRange' }
    );
  }

  // 4. Validar paginación (page por defecto 1, limit por defecto 10)
  let pageNumber = 1;
  if (page !== undefined && page !== '') {
    pageNumber = parsePositiveInt(page);
    if (!pageNumber) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Los parámetros page y limit deben ser números enteros positivos.',
        { messageKey: 'validation.event.invalidPagination' }
      );
    }
  }

  let limitNumber = 10;
  if (limit !== undefined && limit !== '') {
    limitNumber = parsePositiveInt(limit);
    if (!limitNumber) {
      throw new ApiError(
        400,
        'VALIDATION_ERROR',
        'Los parámetros page y limit deben ser números enteros positivos.',
        { messageKey: 'validation.event.invalidPagination' }
      );
    }
  }

  // 5. Filtrar eventos en memoria
  let events = obtenerTodosLosEventos();

  if (tipo !== undefined && tipo !== '') {
    events = events.filter((event) => event.tipo === tipo);
  }

  if (estado !== undefined && estado !== '') {
    events = events.filter((event) => event.estado === estado);
  }

  if (desdeDate) {
    events = events.filter((event) => new Date(event.fecha) >= desdeDate);
  }

  if (hastaDate) {
    events = events.filter((event) => new Date(event.fecha) <= hastaDate);
  }

  // 6. Aplicar paginación
  const total = events.length;
  const totalPages = Math.ceil(total / limitNumber);
  const startIndex = (pageNumber - 1) * limitNumber;
  const data = events.slice(startIndex, startIndex + limitNumber);

  return {
    data,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages
    }
  };
};

// EVH-107: Servicio para consultar un evento por ID con ponente y cupo disponible
const getEventById = (id) => {
  const event = obtenerEventoPorId(id);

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

  const speaker = getSpeakerById(event.speakerId);
  const inscripcionesActivas = getActiveRegistrationsByEventId(event.id).length;
  const cupoDisponible = Math.max(0, event.cupo - inscripcionesActivas);

  return {
    ...event,
    speaker,
    cupoDisponible
  };
};

// EVH-117: Servicio para actualizar parcialmente un evento existente
const updateEvent = (id, partialData) => {
  const event = obtenerEventoPorId(id);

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

  if (event.estado === 'cerrado' || event.estado === 'cancelado') {
    throw new ApiError(
      409,
      'EVENT_NOT_EDITABLE',
      'No se pueden modificar eventos en estado cerrado o cancelado.',
      {
        messageKey: 'errors.EVENT_NOT_EDITABLE'
      }
    );
  }

  if (Object.prototype.hasOwnProperty.call(partialData, 'speakerId')) {
    const speaker = getSpeakerById(partialData.speakerId);

    if (!speaker) {
      throw new ApiError(
        404,
        'SPEAKER_NOT_FOUND',
        'El ponente especificado no existe.',
        {
          messageKey: 'errors.SPEAKER_NOT_FOUND'
        }
      );
    }
  }

  const camposPermitidos = [
    'titulo',
    'descripcion',
    'tipo',
    'fecha',
    'sede',
    'cupo',
    'speakerId'
  ];

  const datosActualizar = {};
  for (const campo of camposPermitidos) {
    if (Object.prototype.hasOwnProperty.call(partialData, campo)) {
      datosActualizar[campo] = partialData[campo];
    }
  }

  return actualizarEvento(id, datosActualizar);
};

// EVH-108: Servicio para eliminar un evento solo si está en estado borrador
const deleteEvent = (id) => {
  const event = obtenerEventoPorId(id);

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

  if (event.estado !== 'borrador') {
    throw new ApiError(
      409,
      'EVENT_NOT_DELETABLE',
      'Solo se pueden eliminar eventos en estado borrador.',
      {
        messageKey: 'errors.EVENT_NOT_DELETABLE'
      }
    );
  }

  eliminarEvento(id);
};

// ============================================================
// 3. EXPORTACIÓN DEL SERVICIO
// ============================================================

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent
};