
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

  // ----------------------------------------------------------
  // PASO 1. EXTRAER LOS DATOS DEL EVENTO
  // ----------------------------------------------------------

  const {
    titulo,
    descripcion,
    tipo,
    fecha,
    sede,
    cupo,
    speakerId
  } = eventData;


  // ----------------------------------------------------------
  // PASO 2. VERIFICAR LA EXISTENCIA DEL PONENTE
  // ----------------------------------------------------------

  // Busca el ponente utilizando su identificador.
  const speaker = getSpeakerById(speakerId);

  // Si no existe, se detiene la creación del evento.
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


  // ----------------------------------------------------------
  // PASO 3. CONSTRUIR EL NUEVO EVENTO
  // ----------------------------------------------------------

  const nuevoEvento = {

    // Genera un identificador UUID v4.
    id: generateId(),

    // Datos proporcionados por el cliente y validados
    // previamente mediante validateCreateEvent.
    titulo,
    descripcion,
    tipo,
    fecha,
    sede,
    cupo,
    speakerId,

    // Todos los eventos nuevos comienzan como borrador.
    // No se permite que el cliente establezca otro estado.
    estado: 'borrador'

  };


  // ----------------------------------------------------------
  // PASO 4. GUARDAR EL EVENTO EN MEMORIA
  // ----------------------------------------------------------

  // Utiliza la función del módulo de datos para almacenar
  // el evento dentro del arreglo store.events.
  const eventoGuardado = guardarEvento(nuevoEvento);


  // ----------------------------------------------------------
  // PASO 5. DEVOLVER EL EVENTO CREADO
  // ----------------------------------------------------------

  // El controlador utilizará este objeto para construir
  // posteriormente la respuesta HTTP 201 Created.
  return eventoGuardado;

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

// ============================================================
// 3. EXPORTACIÓN DEL SERVICIO
// ============================================================

// Permite utilizar createEvent desde events.controller.js.
module.exports = {
  createEvent,
  getEventById,
  deleteEvent,
  updateEvent
};
