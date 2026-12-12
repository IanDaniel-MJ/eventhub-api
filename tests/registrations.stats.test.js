/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-167
 * SUBTAREAS: EVH-168, EVH-169, EVH-170
 *
 * SUITE DE PRUEBAS AUTOMATIZADAS DE DOMINIO
 * (REGISTRATIONS, CANCELACION EN CASCADA Y STATS)
 * ============================================================
 */

const test = require('node:test');
const assert = require('node:assert/strict');

const eventsService = require('../src/services/events.service');
const registrationsService = require('../src/services/registrations.service');
const statsService = require('../src/services/stats.service');

const {
  getAllEvents,
  getRegistrationById,
  getActiveRegistrationsByEventId
} = require('../src/data');

// ============================================================
// CONSTANTES DE DATOS SEMILLA (src/data/seed.json)
// ============================================================

const SPEAKER_1 = 'a1b2c3d4-1111-4000-8000-000000000001';

const EVENT_PUBLICADO_1 = 'b1b2c3d4-2222-4000-8000-000000000001'; // taller, cupo 30, 2 activas
const EVENT_PUBLICADO_2 = 'b1b2c3d4-2222-4000-8000-000000000002'; // conferencia, cupo 100, 1 activa
const EVENT_BORRADOR = 'b1b2c3d4-2222-4000-8000-000000000003';    // seminario, cupo 40, borrador
const EVENT_CERRADO = 'b1b2c3d4-2222-4000-8000-000000000004';     // seminario, cupo 50, cerrado
const EVENT_CANCELADO = 'b1b2c3d4-2222-4000-8000-000000000005';   // conferencia, cupo 80, cancelado

const ATTENDEE_1 = 'c1b2c3d4-3333-4000-8000-000000000001';
const ATTENDEE_2 = 'c1b2c3d4-3333-4000-8000-000000000002';
const ATTENDEE_3 = 'c1b2c3d4-3333-4000-8000-000000000003';
const ATTENDEE_4 = 'c1b2c3d4-3333-4000-8000-000000000004';

const ID_INEXISTENTE = '00000000-0000-0000-8000-000000000000';

const fechaFutura = () =>
  new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

function esperarErrorApi(fn, expectedStatus, expectedCode) {
  assert.throws(fn, (error) => {
    assert.equal(error.status, expectedStatus);
    assert.equal(error.code, expectedCode);
    return true;
  });
}

// Variables compartidas entre pruebas secuenciales
let inscripcionCreadaId;
let eventoCupoUnoId;

// ============================================================
// 1. EVH-170 - ESTADISTICAS BASE SOBRE SEED INICIAL
// ============================================================

test('EVH-170: stats.service.js calcula totales generales y eventosPorTipo sobre datos semilla', () => {
  const stats = statsService.getStats();

  assert.equal(stats.totalEventos, 5);
  assert.equal(stats.totalPonentes, 5);
  assert.equal(stats.totalAsistentes, 5);
  assert.equal(stats.totalInscripcionesActivas, 3);

  assert.deepEqual(stats.eventosPorTipo, {
    conferencia: 2,
    taller: 1,
    seminario: 2
  });

  assert.deepEqual(stats.eventosPorEstado, {
    borrador: 1,
    publicado: 2,
    cerrado: 1,
    cancelado: 1
  });
});

test('EVH-170: stats.service.js calcula ocupacionPromedio y orden de topEventos con exactitud', () => {
  const stats = statsService.getStats();

  // ((2/30)*100 + (1/100)*100 + 0 + 0 + 0) / 5 = 1.5333... -> 1.53
  assert.equal(stats.ocupacionPromedio, 1.53);

  assert.equal(stats.topEventos.length, 3);
  assert.equal(stats.topEventos[0].id, EVENT_PUBLICADO_1);
  assert.equal(stats.topEventos[0].inscritosActivos, 2);
  assert.equal(stats.topEventos[0].porcentajeOcupacion, 6.67);

  assert.equal(stats.topEventos[1].id, EVENT_PUBLICADO_2);
  assert.equal(stats.topEventos[1].inscritosActivos, 1);
  assert.equal(stats.topEventos[1].porcentajeOcupacion, 1);

  assert.equal(stats.topEventos[2].inscritosActivos, 0);
  assert.ok(
    stats.topEventos[0].inscritosActivos >= stats.topEventos[1].inscritosActivos &&
    stats.topEventos[1].inscritosActivos >= stats.topEventos[2].inscritosActivos
  );
});

// ============================================================
// 2. EVH-168 - REGLAS DE NEGOCIO DE CREATE Y CANCEL REGISTRATION
// ============================================================

test('EVH-168: createRegistration inscribe exitosamente y descuenta cupoDisponible', () => {
  const antes = registrationsService.getEventRegistrations(EVENT_PUBLICADO_1);

  const nuevaInscripcion = registrationsService.createRegistration(
    EVENT_PUBLICADO_1,
    ATTENDEE_4
  );

  inscripcionCreadaId = nuevaInscripcion.id;

  assert.ok(nuevaInscripcion.id);
  assert.equal(nuevaInscripcion.eventId, EVENT_PUBLICADO_1);
  assert.equal(nuevaInscripcion.attendeeId, ATTENDEE_4);
  assert.equal(nuevaInscripcion.estado, 'activa');
  assert.ok(!Number.isNaN(Date.parse(nuevaInscripcion.fechaRegistro)));

  const despues = registrationsService.getEventRegistrations(EVENT_PUBLICADO_1);

  assert.equal(despues.inscritosActivos, antes.inscritosActivos + 1);
  assert.equal(despues.cupoDisponible, antes.cupoDisponible - 1);
});

test('EVH-168: createRegistration rechaza evento inexistente con 404 EVENT_NOT_FOUND', () => {
  esperarErrorApi(
    () => registrationsService.createRegistration(ID_INEXISTENTE, ATTENDEE_4),
    404,
    'EVENT_NOT_FOUND'
  );
});

test('EVH-168: createRegistration rechaza asistente inexistente con 404 ATTENDEE_NOT_FOUND', () => {
  esperarErrorApi(
    () => registrationsService.createRegistration(EVENT_PUBLICADO_1, ID_INEXISTENTE),
    404,
    'ATTENDEE_NOT_FOUND'
  );
});

test('EVH-168: createRegistration rechaza eventos no publicados con 409 EVENT_NOT_OPEN', () => {
  for (const eventId of [EVENT_BORRADOR, EVENT_CERRADO, EVENT_CANCELADO]) {
    esperarErrorApi(
      () => registrationsService.createRegistration(eventId, ATTENDEE_4),
      409,
      'EVENT_NOT_OPEN'
    );
  }
});

test('EVH-168: createRegistration rechaza inscripcion duplicada activa con 409 ALREADY_REGISTERED', () => {
  esperarErrorApi(
    () => registrationsService.createRegistration(EVENT_PUBLICADO_1, ATTENDEE_4),
    409,
    'ALREADY_REGISTERED'
  );
});

test('EVH-168: createRegistration rechaza inscripcion en evento lleno con 409 EVENT_FULL', () => {
  const eventoCupoUno = eventsService.createEvent({
    titulo: 'Taller Express Cupo Limitado',
    descripcion: 'Prueba unitaria de limite de cupo',
    tipo: 'taller',
    fecha: fechaFutura(),
    sede: 'Aula de Pruebas 1',
    cupo: 1,
    speakerId: SPEAKER_1
  });

  eventoCupoUnoId = eventoCupoUno.id;
  eventsService.updateEventStatus(eventoCupoUnoId, 'publicado');

  registrationsService.createRegistration(eventoCupoUnoId, ATTENDEE_1);

  const estadoCupo = registrationsService.getEventRegistrations(eventoCupoUnoId);
  assert.equal(estadoCupo.inscritosActivos, 1);
  assert.equal(estadoCupo.cupoDisponible, 0);

  esperarErrorApi(
    () => registrationsService.createRegistration(eventoCupoUnoId, ATTENDEE_2),
    409,
    'EVENT_FULL'
  );
});

test('EVH-168: cancelRegistration libera cupoDisponible y permite re-inscripcion del mismo asistente', () => {
  const antes = registrationsService.getEventRegistrations(EVENT_PUBLICADO_1);

  const cancelada = registrationsService.cancelRegistration(inscripcionCreadaId);
  assert.equal(cancelada.estado, 'cancelada');

  const despues = registrationsService.getEventRegistrations(EVENT_PUBLICADO_1);
  assert.equal(despues.inscritosActivos, antes.inscritosActivos - 1);
  assert.equal(despues.cupoDisponible, antes.cupoDisponible + 1);

  // El mismo asistente puede volver a inscribirse tras cancelar
  const reinscripcion = registrationsService.createRegistration(
    EVENT_PUBLICADO_1,
    ATTENDEE_4
  );
  assert.equal(reinscripcion.estado, 'activa');

  // Se cancela esta reinscripcion de prueba para mantener limpio el evento semilla
  registrationsService.cancelRegistration(reinscripcion.id);
});

test('EVH-168: cancelRegistration rechaza inscripcion ya cancelada (409) e inexistente (404)', () => {
  esperarErrorApi(
    () => registrationsService.cancelRegistration(inscripcionCreadaId),
    409,
    'REGISTRATION_ALREADY_CANCELLED'
  );

  esperarErrorApi(
    () => registrationsService.cancelRegistration(ID_INEXISTENTE),
    404,
    'REGISTRATION_NOT_FOUND'
  );
});

// ============================================================
// 3. EVH-169 - INTEGRACION: CANCELACION EN CASCADA DE EVENTO
// ============================================================

test('EVH-169: cancelar un evento con updateEventStatus cancela automaticamente sus inscripciones activas', () => {
  const eventoCascada = eventsService.createEvent({
    titulo: 'Seminario de Prueba en Cascada',
    descripcion: 'Verifica cancelacion automatica de inscripciones al cancelar evento',
    tipo: 'seminario',
    fecha: fechaFutura(),
    sede: 'Auditorio de Integracion',
    cupo: 5,
    speakerId: SPEAKER_1
  });

  eventsService.updateEventStatus(eventoCascada.id, 'publicado');

  const regA = registrationsService.createRegistration(eventoCascada.id, ATTENDEE_1);
  const regB = registrationsService.createRegistration(eventoCascada.id, ATTENDEE_2);

  const antesDeCancelar = registrationsService.getEventRegistrations(eventoCascada.id);
  assert.equal(antesDeCancelar.inscritosActivos, 2);
  assert.equal(antesDeCancelar.cupoDisponible, 3);

  const statsAntes = statsService.getStats();

  // Accion equivalente a PATCH /api/v1/events/:id/status con { estado: "cancelado" }
  const eventoCancelado = eventsService.updateEventStatus(eventoCascada.id, 'cancelado');
  assert.equal(eventoCancelado.estado, 'cancelado');

  // Todas las inscripciones activas pasan a "cancelada"
  assert.equal(getRegistrationById(regA.id).estado, 'cancelada');
  assert.equal(getRegistrationById(regB.id).estado, 'cancelada');

  const despuesDeCancelar = registrationsService.getEventRegistrations(eventoCascada.id);
  assert.equal(despuesDeCancelar.inscritosActivos, 0);
  assert.equal(despuesDeCancelar.cupoDisponible, 5);
  assert.equal(despuesDeCancelar.data.length, 0);

  // Las estadisticas descuentan las 2 inscripciones canceladas en cascada
  const statsDespues = statsService.getStats();
  assert.equal(
    statsDespues.totalInscripcionesActivas,
    statsAntes.totalInscripcionesActivas - 2
  );

  // Ya no permite volver a cancelar una de esas inscripciones ni inscribir nuevos asistentes
  esperarErrorApi(
    () => registrationsService.cancelRegistration(regA.id),
    409,
    'REGISTRATION_ALREADY_CANCELLED'
  );
  esperarErrorApi(
    () => registrationsService.createRegistration(eventoCascada.id, ATTENDEE_3),
    409,
    'EVENT_NOT_OPEN'
  );
});

// ============================================================
// 4. EVH-170 - RECALCULO DINAMICO DE ESTADISTICAS Y TOP 3
// ============================================================

test('EVH-170: stats.service.js recalcula dinamicamente eventosPorTipo, ocupacionPromedio y orden de topEventos', () => {
  const eventoTop = eventsService.createEvent({
    titulo: 'Conferencia Estelar de Pruebas',
    descripcion: 'Evento con mayor numero de inscritos para validar ranking Top 3',
    tipo: 'conferencia',
    fecha: fechaFutura(),
    sede: 'Auditorio Magno',
    cupo: 4,
    speakerId: SPEAKER_1
  });

  eventsService.updateEventStatus(eventoTop.id, 'publicado');

  registrationsService.createRegistration(eventoTop.id, ATTENDEE_1);
  registrationsService.createRegistration(eventoTop.id, ATTENDEE_2);
  registrationsService.createRegistration(eventoTop.id, ATTENDEE_3);

  const stats = statsService.getStats();

  // Conteo exacto por tipo (5 semilla + 1 taller + 1 seminario + 1 conferencia)
  assert.deepEqual(stats.eventosPorTipo, {
    conferencia: 3,
    taller: 2,
    seminario: 3
  });

  // Ranking Top 3 ordenado por inscritosActivos desc y desempate por porcentajeOcupacion desc:
  // #1 eventoTop (3 inscritos, 75%)
  // #2 EVENT_PUBLICADO_1 (2 inscritos, 6.67%)
  // #3 eventoCupoUno (1 inscrito, 100% — vence a EVENT_PUBLICADO_2 que tiene 1 inscrito, 1%)
  assert.equal(stats.topEventos.length, 3);
  assert.equal(stats.topEventos[0].id, eventoTop.id);
  assert.equal(stats.topEventos[0].inscritosActivos, 3);
  assert.equal(stats.topEventos[0].porcentajeOcupacion, 75);

  assert.equal(stats.topEventos[1].id, EVENT_PUBLICADO_1);
  assert.equal(stats.topEventos[1].inscritosActivos, 2);

  assert.equal(stats.topEventos[2].id, eventoCupoUnoId);
  assert.equal(stats.topEventos[2].inscritosActivos, 1);
  assert.equal(stats.topEventos[2].porcentajeOcupacion, 100);

  // Verificacion matematica exacta de ocupacionPromedio sobre todos los eventos con cupo > 0
  const eventosConCupo = getAllEvents().filter((ev) => ev.cupo > 0);
  const sumaOcupacion = eventosConCupo.reduce((acc, ev) => {
    const activos = getActiveRegistrationsByEventId(ev.id).length;
    return acc + (activos / ev.cupo) * 100;
  }, 0);
  const promedioEsperado = Number((sumaOcupacion / eventosConCupo.length).toFixed(2));

  assert.equal(stats.ocupacionPromedio, promedioEsperado);
  assert.equal(stats.ocupacionPromedio, 22.83);
});