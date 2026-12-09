const fs = require('fs');
const path = require('path');

const seedPath = path.join(__dirname, 'seed.json');

const loadSeedData = () => {
  const rawData = fs.readFileSync(seedPath, 'utf-8');
  return JSON.parse(rawData);
};

// Copia limpia en memoria al iniciar el servidor
const initialData = loadSeedData();

const store = {
  speakers: [...initialData.speakers],
  events: [...initialData.events],
  attendees: [...initialData.attendees],
  registrations: [...initialData.registrations],
};

// --- Funciones CRUD para Speakers (intactas) ---

const getAllSpeakers = () => {
  return [...store.speakers];
};

const getSpeakerById = (id) => {
  return store.speakers.find((speaker) => speaker.id === id) || null;
};

const getSpeakerByEmail = (email) => {
  return (
    store.speakers.find(
      (speaker) => speaker.email.toLowerCase() === email.toLowerCase()
    ) || null
  );
};

const createSpeaker = (speaker) => {
  store.speakers.push(speaker);
  return speaker;
};

const updateSpeaker = (id, updatedData) => {
  const index = store.speakers.findIndex((speaker) => speaker.id === id);
  if (index === -1) return null;

  store.speakers[index] = {
    ...store.speakers[index],
    ...updatedData,
    id,
  };
  return store.speakers[index];
};

const deleteSpeaker = (id) => {
  const index = store.speakers.findIndex((speaker) => speaker.id === id);
  if (index === -1) return false;

  store.speakers.splice(index, 1);
  return true;
};

// --- Consultas y CRUD para Events (EVH-77) ---

const getEventsBySpeakerId = (speakerId) => {
  return store.events.filter((event) => event.speakerId === speakerId);
};

const getAllEvents = () => {
  return [...store.events];
};

const getEventById = (id) => {
  return store.events.find((event) => event.id === id) || null;
};

const createEvent = (event) => {
  store.events.push(event);
  return event;
};

const updateEvent = (id, updatedData) => {
  const index = store.events.findIndex((event) => event.id === id);
  if (index === -1) return null;

  store.events[index] = {
    ...store.events[index],
    ...updatedData,
    id,
  };
  return store.events[index];
};

const deleteEvent = (id) => {
  const index = store.events.findIndex((event) => event.id === id);
  if (index === -1) return false;

  store.events.splice(index, 1);
  return true;
};

// --- Funciones para Attendees (EVH-78) ---

const getAllAttendees = () => {
  return [...store.attendees];
};

const getAttendeeById = (id) => {
  return store.attendees.find((attendee) => attendee.id === id) || null;
};

const getAttendeeByMatricula = (matricula) => {
  const normalized = String(matricula || '').trim().toLowerCase();
  return (
    store.attendees.find(
      (attendee) => attendee.matricula.trim().toLowerCase() === normalized
    ) || null
  );
};

const getAttendeeByEmail = (email) => {
  const normalized = String(email || '').trim().toLowerCase();
  return (
    store.attendees.find(
      (attendee) => attendee.email.trim().toLowerCase() === normalized
    ) || null
  );
};

const createAttendee = (attendee) => {
  store.attendees.push(attendee);
  return attendee;
};

// --- Operaciones y Helpers para Registrations (EVH-79 / EVH-127) ---

const getAllRegistrations = () => {
  return [...store.registrations];
};

const getRegistrationById = (id) => {
  return store.registrations.find((reg) => reg.id === id) || null;
};

const getRegistrationsByEventId = (eventId) => {
  return store.registrations.filter((reg) => reg.eventId === eventId);
};

const getRegistrationsByAttendeeId = (attendeeId) => {
  return store.registrations.filter((reg) => reg.attendeeId === attendeeId);
};

const getActiveRegistration = (eventId, attendeeId) => {
  return (
    store.registrations.find(
      (reg) =>
        reg.eventId === eventId &&
        reg.attendeeId === attendeeId &&
        String(reg.estado || '').trim().toLowerCase() === 'activa'
    ) || null
  );
};

const getActiveRegistrationsByEventId = (eventId) => {
  return store.registrations.filter(
    (reg) =>
      reg.eventId === eventId &&
      String(reg.estado || '').trim().toLowerCase() !== 'cancelada'
  );
};

const createRegistration = (registration) => {
  store.registrations.push(registration);
  return registration;
};

const cancelRegistrationById = (id) => {
  const registration = store.registrations.find((reg) => reg.id === id);
  if (!registration) return null;

  registration.estado = 'cancelada';
  return registration;
};

const cancelRegistrationsByEventId = (eventId) => {
  let cancelledCount = 0;

  store.registrations.forEach((reg) => {
    if (
      reg.eventId === eventId &&
      String(reg.estado || '').trim().toLowerCase() !== 'cancelada'
    ) {
      reg.estado = 'cancelada';
      cancelledCount += 1;
    }
  });

  return cancelledCount;
};

// --- Exportación completa (EVH-80 / EVH-131) ---

module.exports = {
  // Speakers
  getAllSpeakers,
  getSpeakerById,
  getSpeakerByEmail,
  createSpeaker,
  updateSpeaker,
  deleteSpeaker,
  getEventsBySpeakerId,
  // Events
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  // Attendees
  getAllAttendees,
  getAttendeeById,
  getAttendeeByMatricula,
  getAttendeeByEmail,
  createAttendee,
  // Registrations
  getAllRegistrations,
  getRegistrationById,
  getRegistrationsByEventId,
  getRegistrationsByAttendeeId,
  getActiveRegistration,
  getActiveRegistrationsByEventId,
  createRegistration,
  cancelRegistrationById,
  cancelRegistrationsByEventId,
};