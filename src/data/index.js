
const fs = require('fs');
const path = require('path');

// ============================================================
// CARGA DE DATOS INICIALES
// ============================================================

// Ruta del archivo que contiene los datos iniciales.
const seedPath = path.join(__dirname, 'seed.json');

// Lee los datos iniciales desde seed.json.
const loadSeedData = () => {
  const rawData = fs.readFileSync(seedPath, 'utf-8');
  return JSON.parse(rawData);
};

// Copia limpia en memoria al iniciar el servidor.
const initialData = loadSeedData();

// Almacenamiento en memoria de las colecciones del sistema.
// Los cambios se pierden cuando se reinicia el servidor.
const store = {
  speakers: [...initialData.speakers],
  events: [...initialData.events],
  attendees: [...initialData.attendees],
  registrations: [...initialData.registrations],
};

// ============================================================
// FUNCIONES CRUD PARA SPEAKERS
// ============================================================

// Obtiene una copia de la lista de ponentes.
const getAllSpeakers = () => {
  return [...store.speakers];
};

// Busca un ponente mediante su identificador.
// Devuelve null cuando no existe.
const getSpeakerById = (id) => {
  return store.speakers.find((speaker) => speaker.id === id) || null;
};

// Busca un ponente mediante su correo electrónico.
// La comparación no distingue mayúsculas y minúsculas.
const getSpeakerByEmail = (email) => {
  return (
    store.speakers.find(
      (speaker) => speaker.email.toLowerCase() === email.toLowerCase()
    ) || null
  );
};

// Agrega un nuevo ponente al almacenamiento en memoria.
const createSpeaker = (speaker) => {
  store.speakers.push(speaker);
  return speaker;
};

// Actualiza los datos de un ponente existente.
// Conserva su identificador original.
const updateSpeaker = (id, updatedData) => {
  const index = store.speakers.findIndex((speaker) => speaker.id === id);

  // Si no existe el ponente, devuelve null.
  if (index === -1) return null;

  // Combina los datos originales con los nuevos.
  store.speakers[index] = {
    ...store.speakers[index],
    ...updatedData,
    id,
  };

  return store.speakers[index];
};

// Elimina un ponente por su identificador.
// Devuelve true si se eliminó o false si no existe.
const deleteSpeaker = (id) => {
  const index = store.speakers.findIndex((speaker) => speaker.id === id);

  if (index === -1) return false;

  store.speakers.splice(index, 1);
  return true;
};

// ============================================================
// FUNCIONES PARA EVENTS
// ============================================================

// Obtiene los eventos relacionados con un ponente.
// Esta función también permite comprobar si un ponente
// tiene eventos asociados antes de eliminarlo.
const getEventsBySpeakerId = (speakerId) => {
  return store.events.filter((event) => event.speakerId === speakerId);
};

// ============================================================
// EVH-97 - ALMACENAMIENTO DE EVENTOS
// ============================================================

/**
 * createEvent()
 *
 * Agrega un evento nuevo al almacenamiento en memoria.
 *
 * El servicio events.service.js se encarga previamente de:
 * - Comprobar que exista el ponente (speakerId).
 * - Generar un identificador UUID.
 * - Asignar automáticamente el estado "borrador".
 *
 * Esta función solo almacena el objeto y lo devuelve.
 *
 * @param {Object} event - Evento que se desea almacenar.
 * @returns {Object} Evento almacenado.
 */
const createEvent = (event) => {
  store.events.push(event);
  return event;
};

// ============================================================
// EXPORTACIÓN DE FUNCIONES
// ============================================================

module.exports = {
  // Funciones de ponentes.
  getAllSpeakers,
  getSpeakerById,
  getSpeakerByEmail,
  createSpeaker,
  updateSpeaker,
  deleteSpeaker,

  // Funciones de eventos.
  getEventsBySpeakerId,
  createEvent,
};
